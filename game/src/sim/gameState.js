// Unified game state: rail graph, BFS connectivity, loco, engineer, syndicate AI, contracts, particles.
import { LOCO, SCORE, SCREEN, SYNDICATE } from '../core/config.js';
import { createRng } from '../core/rng.js';
import { LANDMARK_BY_ID, SUPPLY_TOWNS } from '../data/frontierData.js';
import { createRailGraph, dist } from '../world/railGraph.js';
import { solveConnectivity } from '../world/connectivity.js';
import { buildTerrainDetails, clampCamera, regionAt, screenToWorld } from '../world/frontierMap.js';
import { createLocomotive, stepLocomotive, syncLocoTransform, triggerCraneAction } from './locomotive.js';
import { createEngineer, stepEngineer, toggleDismount, tryFlipVaultBreaker } from './engineer.js';
import { createSyndicateTrains, stepSyndicateTrains } from './syndicateAI.js';
import { checkEndCondition, createContractsState, evaluateContracts, getActiveContract } from './contracts.js';

export function createGameState(seed = 1, audio = null) {
  const terrain = buildTerrainDetails();
  const state = {
    seed, rng: createRng(seed), time: 0, screen: SCREEN.TITLE, mapOpen: false, muted: false,
    score: 0, best: 0, bounty: 12, victory: false, endReason: '', notice: '', noticeTimer: 0, screenShake: 0,
    graph: null, terrain, vaultBreakers: {}, everMarooned: new Set(), connectivity: null,
    loco: null, engineer: null, syndicate: [], contracts: null, particles: [],
    layPreview: null, ripCandidate: null, routePreview: [],
    cam: { x: 1850, y: 1280 }, currentRegion: regionAt(1850, 1280), stats: null, audio,
  };

  const pushNotice = (msg, duration = 2.6) => { state.notice = msg; state.noticeTimer = duration; };
  const spawnParticle = (p) => { if (state.particles.length > 340) state.particles.shift(); state.particles.push(p); };

  function burstSparks(wx, wy, count = 24, intensity = 1) {
    for (let i = 0; i < count; i++) {
      const ang = state.rng.range(-Math.PI * 0.95, -Math.PI * 0.05), spd = state.rng.range(60, 220) * intensity;
      spawnParticle({
        kind: 'spark', x: wx + state.rng.range(-12, 12), y: wy + state.rng.range(-6, 6),
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 45 * intensity,
        life: state.rng.range(0.35, 0.95), maxLife: 0.95, size: state.rng.range(2.5, 5.5) * intensity,
      });
    }
  }

  function burstDebris(wx, wy, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = state.rng.range(-Math.PI * 0.9, -Math.PI * 0.1), spd = state.rng.range(50, 150);
      spawnParticle({
        kind: 'debris', x: wx + state.rng.range(-18, 18), y: wy + state.rng.range(-8, 8),
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 35,
        rot: state.rng.range(0, Math.PI), vrot: state.rng.range(-6, 6),
        life: state.rng.range(0.8, 1.5), maxLife: 1.5, size: state.rng.range(6, 13),
      });
    }
  }

  function recomputeConnectivity(announce = true) {
    const prev = state.connectivity ? state.connectivity.maroonedTowns : new Set();
    const next = solveConnectivity(state.graph, state.vaultBreakers);
    state.connectivity = next;

    for (const tid of next.maroonedTowns) {
      state.everMarooned.add(tid);
      if (announce && !prev.has(tid)) {
        pushNotice(`${LANDMARK_BY_ID[tid].name.toUpperCase()} MAROONED — POWER SEVERED!`, 3.2);
        audio?.playFlare();
      }
    }
    for (const tid of prev) {
      if (!next.maroonedTowns.has(tid) && state.everMarooned.has(tid)) {
        state.stats.relinkedTowns += 1;
        state.score += SCORE.townReconnected;
        if (announce) pushNotice(`${LANDMARK_BY_ID[tid].name} RECONNECTED (+${SCORE.townReconnected})`, 2.8);
      }
    }
  }

  function reset(newSeed = state.seed) {
    state.seed = newSeed; state.rng = createRng(newSeed); state.time = 0; state.mapOpen = false;
    state.score = 0; state.bounty = 10; state.victory = false; state.endReason = '';
    state.notice = ''; state.noticeTimer = 0; state.screenShake = 0; state.particles = [];
    state.vaultBreakers = {}; state.everMarooned = new Set();
    state.stats = { ripped: 0, laid: 0, derails: 0, relinkedTowns: 0, visitedLandmarks: new Set(['ironworks_depot']) };

    state.graph = createRailGraph();
    state.loco = createLocomotive(state.graph);
    state.engineer = createEngineer();
    state.syndicate = createSyndicateTrains(state.graph);
    state.contracts = createContractsState();
    state.connectivity = null;
    recomputeConnectivity(false);

    state.cam.x = state.loco.x; state.cam.y = state.loco.y;
    clampCamera(state.cam);
    state.currentRegion = regionAt(state.cam.x, state.cam.y);
    updateRouteAndPreviews();
  }

  function updateRouteAndPreviews() {
    state.ripCandidate = state.graph.findRipCandidate(state.loco);
    state.layPreview = state.graph.planLaySegment(state.loco, state.loco.aimAngle);

    const active = getActiveContract(state.contracts);
    const targetLm = active?.targetLandmark ? LANDMARK_BY_ID[active.targetLandmark] : null;
    if (targetLm) {
      const fx = state.layPreview ? state.layPreview.fromX : state.loco.x;
      const fy = state.layPreview ? state.layPreview.fromY : state.loco.y;
      state.routePreview = [{ x: fx, y: fy }, { x: targetLm.x, y: targetLm.y }];
    } else if (state.layPreview) {
      state.routePreview = [{ x: state.layPreview.fromX, y: state.layPreview.fromY }, { x: state.layPreview.toX, y: state.layPreview.toY }];
    } else {
      state.routePreview = [];
    }
  }

  function ripRearRail() {
    if (state.engineer.onFoot) return false;
    if (state.loco.iron >= LOCO.maxIron) { pushNotice('IRON STACK FULL — LAY TRACK AHEAD [E]'); return false; }
    const cand = state.graph.findRipCandidate(state.loco);
    if (!cand) { pushNotice('NO REAR RAIL SEGMENT IN CRANE REACH'); return false; }
    if (!state.graph.removeEdge(cand.edge.id)) return false;

    state.loco.iron = Math.min(LOCO.maxIron, state.loco.iron + 1);
    state.stats.ripped += 1;
    state.bounty = Math.min(SYNDICATE.maxBounty, state.bounty + SYNDICATE.bountyOnRip);
    triggerCraneAction(state.loco, 'rip', cand.midX, cand.midY);
    burstSparks(cand.midX, cand.midY, 22, 0.9);
    burstDebris(cand.midX, cand.midY, 6);
    state.screenShake = Math.max(state.screenShake, 5);
    audio?.playRip();
    recomputeConnectivity(true);
    evaluateContracts(state);
    updateRouteAndPreviews();
    return true;
  }

  function layAheadRail() {
    if (state.engineer.onFoot) return false;
    if (state.loco.iron < 1) { pushNotice('OUT OF IRON — RIP REAR RAIL [Q]'); return false; }
    const plan = state.graph.planLaySegment(state.loco, state.loco.aimAngle);
    if (!plan) { pushNotice('AIM CLEAR FRONTIER TO LAY TRACK [E]'); return false; }
    const result = state.graph.commitLaySegment(plan);
    if (!result) return false;

    state.loco.iron -= 1;
    state.stats.laid += 1;
    triggerCraneAction(state.loco, 'lay', (plan.fromX + plan.toX) * 0.5, (plan.fromY + plan.toY) * 0.5);
    burstSparks(plan.toX, plan.toY, 16, 0.75);
    audio?.playLay();
    recomputeConnectivity(true);
    if (result.toNode?.kind === 'vault' && state.connectivity.trackLinkedVaults.has(result.toNode.id)) {
      pushNotice(`${LANDMARK_BY_ID[result.toNode.id].name} LINKED — DISMOUNT [F] & FLIP BREAKER [E]!`, 3.6);
    }
    evaluateContracts(state);
    updateRouteAndPreviews();
    return true;
  }

  function flipBreaker() {
    const res = tryFlipVaultBreaker(state.engineer, state.connectivity, state.vaultBreakers);
    if (res.ok) {
      state.score += SCORE.vaultLinked;
      recomputeConnectivity(false);
      const lm = LANDMARK_BY_ID[res.vaultId];
      burstSparks(lm.x, lm.y - 20, 28, 1.1);
      audio?.playVaultOnline();
      pushNotice(`${res.vaultName.toUpperCase()} ONLINE! (+${SCORE.vaultLinked})`, 3.4);
      evaluateContracts(state);
      return true;
    }
    if (res.reason === 'no_track') pushNotice(`LAY LIVE DEPOT RAIL TO ${res.vaultName.toUpperCase()} FIRST!`);
    return false;
  }

  const events = {
    visitedLandmark(id) { state.stats.visitedLandmarks.add(id); },
    onSyndicateDerail(train) {
      state.stats.derails += 1;
      state.score += SCORE.syndicateDerail;
      state.bounty = Math.max(0, state.bounty + SYNDICATE.bountyOnDerailRelief);
      burstSparks(train.x, train.y, 44, 1.35);
      burstDebris(train.x, train.y, 14);
      state.screenShake = Math.max(state.screenShake, 11);
      audio?.playDerail();
      pushNotice(`${train.name.toUpperCase()} DERAILED IN GAP! (+${SCORE.syndicateDerail})`, 3.2);
    },
    onSyndicateCatch(train) {
      state.bounty = Math.min(SYNDICATE.maxBounty, state.bounty + SYNDICATE.bountyOnCatch);
      // 0-iron soft-lock guard: never strip last iron if no rippable rear rail is reachable
      if (state.loco.iron > 1 || (state.loco.iron === 1 && state.graph.findRipCandidate(state.loco))) {
        state.loco.iron -= 1;
      }
      state.screenShake = Math.max(state.screenShake, 9);
      burstSparks(state.loco.x, state.loco.y, 26, 1.0);
      audio?.playDerail();
      pushNotice(`${train.name.toUpperCase()} RAMMED LOCO! BOUNTY +${SYNDICATE.bountyOnCatch}`, 3.0);
    },
  };

  function emitAmbientParticles(dt) {
    if (state.rng.next() < (Math.abs(state.loco.speed) > 15 ? 10 : 3) * dt) {
      spawnParticle({
        kind: 'steam', x: state.loco.x + Math.cos(state.loco.heading) * 32, y: state.loco.y - 34,
        vx: -Math.cos(state.loco.heading) * 26 + state.rng.range(-12, 12), vy: state.rng.range(-34, -18),
        life: state.rng.range(0.8, 1.4), maxLife: 1.4, size: state.rng.range(8, 18),
      });
    }
    for (const town of SUPPLY_TOWNS) {
      const marooned = state.connectivity.maroonedTowns.has(town.id);
      if (marooned && state.rng.next() < 5.5 * dt) {
        spawnParticle({
          kind: 'flare', x: town.x + state.rng.range(-8, 8), y: town.y - 44,
          vx: state.rng.range(-9, 9), vy: state.rng.range(-85, -55),
          life: state.rng.range(1.1, 1.8), maxLife: 1.8, size: state.rng.range(4, 9),
        });
      } else if (!marooned && state.rng.next() < 2.5 * dt) {
        spawnParticle({
          kind: 'smoke', x: town.x + 12, y: town.y - 54,
          vx: state.rng.range(6, 18), vy: state.rng.range(-26, -14),
          life: state.rng.range(1.4, 2.3), maxLife: 2.3, size: state.rng.range(7, 15),
        });
      }
    }
    for (const tr of state.syndicate) {
      if (tr.state === 'derailed' && state.rng.next() < 18 * dt) {
        spawnParticle({
          kind: 'spark', x: tr.x + state.rng.range(-22, 22), y: tr.y - 10,
          vx: state.rng.range(-75, 75), vy: state.rng.range(-135, -45),
          life: state.rng.range(0.35, 0.8), maxLife: 0.8, size: state.rng.range(2.5, 5),
        });
      }
    }
  }

  function stepParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) { state.particles.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind === 'spark' || p.kind === 'debris') p.vy += 260 * dt;
      if (p.rot !== undefined) p.rot += p.vrot * dt;
    }
  }

  function step(dt, input, attractMode = false) {
    state.time += dt;
    if (state.noticeTimer > 0) state.noticeTimer = Math.max(0, state.noticeTimer - dt);
    if (state.contracts.bannerTimer > 0) state.contracts.bannerTimer = Math.max(0, state.contracts.bannerTimer - dt);
    if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - dt * 24);

    if (attractMode) {
      stepLocomotive(state.loco, state.graph, dt, { throttle: 0.25, steer: 0, moveX: 0, moveY: 0, usePointerAim: false }, true, events);
      if (Math.abs(state.loco.speed) < 5) state.loco.dir *= -1;
      state.cam.x += (state.loco.x - state.cam.x) * Math.min(1, dt * 4);
      state.cam.y += (state.loco.y - state.cam.y) * Math.min(1, dt * 4);
      clampCamera(state.cam);
      state.currentRegion = regionAt(state.cam.x, state.cam.y);
      emitAmbientParticles(dt); stepParticles(dt); updateRouteAndPreviews();
      return;
    }

    if (!state.engineer.onFoot && input.pointerMoved && !state.mapOpen) {
      const wpt = screenToWorld(input.pointerX, input.pointerY, state.cam);
      if (dist(wpt.x, wpt.y, state.loco.x, state.loco.y) > 25) {
        state.loco.aimAngle = Math.atan2(wpt.y - state.loco.y, wpt.x - state.loco.x);
      }
    }

    if (input.dismount) {
      const res = toggleDismount(state.engineer, state.loco);
      if (res === 'dismount') pushNotice('ON FOOT — WASD WALK · [E] FLIP VAULT BREAKER · [F] BOARD');
      else if (res === 'board') pushNotice('ENGINEER BOARDED LOCOMOTIVE');
      else pushNotice('WALK CLOSER TO LOCOMOTIVE TO BOARD [F]');
    }

    if (state.engineer.onFoot) {
      if (input.lay || input.interact) flipBreaker();
    } else {
      if (input.rip) ripRearRail();
      if (input.lay) layAheadRail();
    }

    stepLocomotive(state.loco, state.graph, dt, { ...input, usePointerAim: Boolean(input.pointerMoved) }, !state.engineer.onFoot, events);
    stepEngineer(state.engineer, state.loco, dt, input);
    stepSyndicateTrains(state.syndicate, state.graph, state.loco, dt, events);

    if (audio && Math.abs(state.loco.speed) > 18 && !state.engineer.onFoot) {
      audio.tickChug(dt, Math.abs(state.loco.speed) / LOCO.maxSpeed);
    }

    const marooned = state.connectivity.maroonedTowns.size;
    if (marooned > 0) state.bounty = Math.min(SYNDICATE.maxBounty, state.bounty + marooned * SYNDICATE.bountyPerMaroonedPerSec * dt);

    const fx = state.engineer.onFoot ? state.engineer.x : state.loco.x;
    const fy = state.engineer.onFoot ? state.engineer.y : state.loco.y;
    for (const lm of Object.values(LANDMARK_BY_ID)) {
      if (dist(fx, fy, lm.x, lm.y) < 115) state.stats.visitedLandmarks.add(lm.id);
    }

    evaluateContracts(state);
    updateRouteAndPreviews();

    const tx = state.engineer.onFoot ? state.engineer.x : state.loco.x + Math.cos(state.loco.heading) * 65;
    const ty = state.engineer.onFoot ? state.engineer.y : state.loco.y;
    state.cam.x += (tx - state.cam.x) * Math.min(1, dt * 5.5);
    state.cam.y += (ty - state.cam.y) * Math.min(1, dt * 5.5);
    clampCamera(state.cam);
    state.currentRegion = regionAt(state.cam.x, state.cam.y);

    emitAmbientParticles(dt);
    stepParticles(dt);

    const end = checkEndCondition(state);
    if (end.over) {
      state.screen = SCREEN.OVER;
      state.victory = end.victory;
      state.endReason = end.reason;
      state.score += state.connectivity.linkedTowns.size * SCORE.townSparedBonus + state.loco.iron * SCORE.ironBonus;
      if (state.score > state.best) state.best = state.score;
    }
  }

  reset(seed);

  return {
    state, reset, step, ripRearRail, layAheadRail, flipBreaker, recomputeConnectivity,
    updateRouteAndPreviews, burstSparks, burstDebris, spawnParticle,
    syncLocoTransform: () => syncLocoTransform(state.loco, state.graph),
  };
}
