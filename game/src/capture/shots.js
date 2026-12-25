// Deterministic screenshot staging presets (?shot=cover|crossing|vault|map).
import { SCREEN } from '../core/config.js';
import { LANDMARK_BY_ID } from '../data/frontierData.js';
import { regionAt } from '../world/frontierMap.js';
import { selectContractById } from '../sim/contracts.js';

function ripEdge(graph, a, b) {
  const e = graph.findEdgeBetween(a, b);
  if (e) graph.removeEdge(e.id);
}

function addFrozenSparks(game, wx, wy, count, sx = 36, sy = 58) {
  const { rng } = game.state;
  for (let i = 0; i < count; i++) {
    const ang = rng.range(-Math.PI * 0.92, -Math.PI * 0.08), spd = rng.range(85, 240);
    game.spawnParticle({
      kind: 'spark', x: wx + rng.range(-sx, sx), y: wy - rng.range(2, sy),
      vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
      life: rng.range(0.45, 0.9), maxLife: 0.95, size: rng.range(3.2, 6.2),
    });
  }
}

function addFrozenDebris(game, wx, wy, count) {
  const { rng } = game.state;
  for (let i = 0; i < count; i++) {
    game.spawnParticle({
      kind: 'debris', x: wx + rng.range(-55, 55), y: wy - rng.range(10, 52),
      vx: rng.range(-40, 40), vy: rng.range(-40, -10),
      rot: rng.range(0, Math.PI), vrot: 0, life: 1.0, maxLife: 1.2, size: rng.range(7, 13),
    });
  }
}

function addFrozenSteam(game, wx, wy, count) {
  const { rng } = game.state;
  for (let i = 0; i < count; i++) {
    game.spawnParticle({
      kind: 'steam', x: wx - i * 16 + rng.range(-4, 4), y: wy - 44 - i * 11,
      vx: -18, vy: -20, life: 1.1 - i * 0.14, maxLife: 1.4, size: 11 + i * 3.5,
    });
  }
}

function addFrozenFlares(game, townId) {
  const town = LANDMARK_BY_ID[townId];
  if (!town) return;
  for (let i = 0; i < 6; i++) {
    game.spawnParticle({
      kind: 'flare', x: town.x - 10 + (i % 2 === 0 ? -3 : 3), y: town.y - 68 - i * 24,
      vx: 0, vy: -60, life: 1.4 - i * 0.15, maxLife: 1.8, size: 6 + (5 - i) * 0.8,
    });
  }
}

export function stageShot(name, game) {
  game.reset(1);
  const s = game.state, g = s.graph;
  s.screen = SCREEN.PLAY;
  s.mapOpen = false;
  s.noticeTimer = 0;
  s.time = 4.2;

  if (name === 'cover') {
    ripEdge(g, 'j_central_east', 'cinder_crossing');
    ripEdge(g, 'cinder_crossing', 'j_east_spur');

    g.addNode('cover_spur', 2985, 1260, { kind: 'junction' });
    const spurEdge = g.addEdge('j_east_spur', 'cover_spur', { playerLaid: true });

    s.loco.edgeId = spurEdge.id;
    s.loco.t = 0.62;
    s.loco.dir = 1;
    s.loco.iron = 7;
    s.loco.aimAngle = 0;
    s.loco.crane = { mode: 'carry', timer: 0.5, carryingRail: true, swingAngle: 0.22, targetX: 3040, targetY: 1260 };
    game.syncLocoTransform();
    s.engineer.onFoot = false;

    const syn = s.syndicate[0];
    syn.state = 'derailed';
    syn.x = 2665; syn.y = 1262; syn.heading = 0;
    syn.derailTimer = 14; syn.derailAngle = 0.36; syn.derailCarAngle = -0.26;
    s.syndicate[1].x = 2260; s.syndicate[1].y = 500;

    s.contracts.items[0].done = true;
    s.contracts.items[2].done = true;
    s.contracts.completedCount = 2;
    selectContractById(s.contracts, 'c09');

    s.score = 1150; s.bounty = 36; s.stats.ripped = 4; s.stats.laid = 2; s.stats.derails = 1;
    game.recomputeConnectivity(false);
    game.updateRouteAndPreviews();
    s.routePreview = [{ x: 2985, y: 1260 }, { x: LANDMARK_BY_ID.vault_4.x, y: LANDMARK_BY_ID.vault_4.y }];

    s.cam.x = 2795; s.cam.y = 1274;
    s.currentRegion = regionAt(2500, 1260);

    addFrozenSparks(game, 2685, 1260, 42, 46, 72);
    addFrozenDebris(game, 2675, 1260, 10);
    addFrozenSteam(game, s.loco.x + 64, s.loco.y, 5);
    addFrozenFlares(game, 'cinder_crossing');
    return 'cover';
  }

  if (name === 'crossing') {
    ripEdge(g, 'brinewell', 'j_viaduct_west');
    ripEdge(g, 'salt_viaduct', 'j_viaduct_east');
    const viaEdge = g.findEdgeBetween('salt_viaduct', 'j_viaduct_west');
    if (viaEdge) viaEdge.playerLaid = true;

    // Edge runs salt_viaduct (1340) -> j_viaduct_west (1140), so dir=-1 & t=0.22 faces EAST onto the viaduct!
    s.loco.edgeId = viaEdge.id;
    s.loco.dir = viaEdge.a === 'salt_viaduct' ? -1 : 1;
    s.loco.t = viaEdge.a === 'salt_viaduct' ? 0.22 : 0.78;
    s.loco.iron = 6;
    s.loco.aimAngle = -0.08;
    s.loco.crane = { mode: 'lay', timer: 0.45, carryingRail: true, swingAngle: 0.3, targetX: 1410, targetY: 1335 };
    game.syncLocoTransform();
    s.engineer.onFoot = false;

    s.contracts.items[0].done = true;
    s.contracts.completedCount = 1;
    selectContractById(s.contracts, 'c04');
    s.score = 650; s.bounty = 22; s.stats.ripped = 3; s.stats.laid = 3;

    game.recomputeConnectivity(false);
    game.updateRouteAndPreviews();
    s.routePreview = [{ x: 1340, y: 1340 }, { x: 1560, y: 1315 }];

    s.cam.x = 1295; s.cam.y = 1340;
    s.currentRegion = regionAt(1260, 1340);

    addFrozenSparks(game, 1416, 1334, 22, 22, 34);
    addFrozenSteam(game, s.loco.x + 58, s.loco.y, 5);
    addFrozenFlares(game, 'brinewell');
    return 'crossing';
  }

  if (name === 'vault') {
    ripEdge(g, 'j_central_east', 'cinder_crossing');
    ripEdge(g, 'cinder_crossing', 'j_east_spur');

    g.addNode('v4_approach', 3010, 1260, { kind: 'junction' });
    const e1 = g.addEdge('j_east_spur', 'v4_approach', { playerLaid: true });
    g.addEdge('v4_approach', 'vault_4', { playerLaid: true });

    s.loco.edgeId = e1.id;
    s.loco.t = 0.32;
    s.loco.dir = 1;
    s.loco.iron = 4;
    s.loco.crane = { mode: 'idle', timer: 0, carryingRail: false, swingAngle: -0.45, targetX: 0, targetY: 0 };
    game.syncLocoTransform();

    // 1.35x on-foot engineer clearly framed at brass breaker; sparks offset to upper-right of switchgear
    s.engineer.onFoot = true;
    s.engineer.x = 3132;
    s.engineer.y = 1272;
    s.engineer.facing = 1;
    s.engineer.actionTimer = 0.55;
    s.engineer.actionLabel = 'BREAKER THROWN';
    s.engineer.nearVaultId = 'vault_4';

    s.vaultBreakers.vault_4 = true;
    game.recomputeConnectivity(false);

    s.contracts.items[0].done = true;
    s.contracts.items[2].done = true;
    s.contracts.items[8].done = true;
    s.contracts.completedCount = 3;
    selectContractById(s.contracts, 'c09');

    s.score = 1850; s.bounty = 28; s.stats.ripped = 5; s.stats.laid = 4; s.stats.derails = 1;
    s.routePreview = [];

    s.cam.x = 2860; s.cam.y = 1264;
    s.currentRegion = regionAt(3180, 1260);

    addFrozenSparks(game, 3205, 1236, 18, 16, 30);
    addFrozenSteam(game, s.loco.x + 56, s.loco.y, 4);
    addFrozenFlares(game, 'cinder_crossing');
    return 'vault';
  }

  // 'map': Expanded schematic map with 3 red marooned towns, 2 green online vaults, Syndicate reroute arrows
  ripEdge(g, 'j_central_east', 'cinder_crossing');
  ripEdge(g, 'cinder_crossing', 'j_east_spur');
  ripEdge(g, 'j_soot_south', 'soot_tipple');
  ripEdge(g, 'soot_tipple', 'j_ash_east');
  ripEdge(g, 'j_copper_mid', 'coppergate');
  ripEdge(g, 'j_copper_sw', 'coppergate');

  g.addNode('v1_mid', 700, 1060, { kind: 'junction' });
  g.addEdge('j_salt_west', 'v1_mid', { playerLaid: true });
  g.addEdge('v1_mid', 'vault_1', { playerLaid: true });
  s.vaultBreakers.vault_1 = true;

  g.addNode('v2_mid', 2320, 1945, { kind: 'junction' });
  g.addEdge('j_mesa_se', 'v2_mid', { playerLaid: true });
  g.addEdge('v2_mid', 'vault_2', { playerLaid: true });
  s.vaultBreakers.vault_2 = true;

  const eCentral = g.findEdgeBetween('ironworks_depot', 'j_central_east');
  if (eCentral) {
    s.loco.edgeId = eCentral.id; s.loco.t = 0.85; s.loco.dir = 1; s.loco.iron = 8;
    game.syncLocoTransform();
  }

  s.syndicate[0].x = 2060; s.syndicate[0].y = 960; s.syndicate[0].state = 'chase';
  s.syndicate[0].reroutePath = ['rust_trestle', 'j_trestle_south', 'ironworks_depot', 'j_central_east'];

  s.syndicate[1].x = 2980; s.syndicate[1].y = 1825; s.syndicate[1].state = 'chase';
  s.syndicate[1].reroutePath = ['j_copper_sw', 'j_mesa_se', 'kiln_bend', 'j_kiln_north', 'ironworks_depot'];

  for (const id of ['c01', 'c02', 'c03', 'c04', 'c05']) {
    const c = s.contracts.items.find((x) => x.id === id);
    if (c) c.done = true;
  }
  s.contracts.completedCount = 5;
  selectContractById(s.contracts, 'c09');

  s.score = 2650; s.bounty = 54; s.stats.ripped = 8; s.stats.laid = 6; s.stats.derails = 2;
  game.recomputeConnectivity(false);
  game.updateRouteAndPreviews();
  s.routePreview = [{ x: s.loco.x, y: s.loco.y }, { x: LANDMARK_BY_ID.vault_4.x, y: LANDMARK_BY_ID.vault_4.y }];

  s.cam.x = 2120; s.cam.y = 1280;
  s.currentRegion = regionAt(s.cam.x, s.cam.y);
  s.mapOpen = true;
  return 'map';
}
