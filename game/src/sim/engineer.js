// On-foot engineer state: dismounting, walking the steppe, flipping vault brass breakers, re-boarding.
import { ENGINEER, WORLD } from '../core/config.js';
import { LANDMARK_BY_ID, RELAY_VAULTS } from '../data/frontierData.js';
import { dist } from '../world/railGraph.js';

export function createEngineer() {
  return {
    onFoot: false,
    x: 0,
    y: 0,
    facing: 1,
    walkPhase: 0,
    actionTimer: 0,
    actionLabel: '',
    nearVaultId: null,
    canBoard: true,
  };
}

export function toggleDismount(engineer, loco) {
  if (!engineer.onFoot) {
    engineer.onFoot = true;
    engineer.x = loco.x + Math.cos(loco.heading + Math.PI * 0.5) * 28;
    engineer.y = loco.y + 42;
    engineer.facing = Math.cos(loco.heading) >= 0 ? 1 : -1;
    engineer.walkPhase = 0;
    engineer.canBoard = true;
    return 'dismount';
  }
  const d = dist(engineer.x, engineer.y, loco.x, loco.y);
  if (d <= ENGINEER.boardRange) {
    engineer.onFoot = false;
    engineer.actionTimer = 0;
    return 'board';
  }
  return 'too_far';
}

export function stepEngineer(engineer, loco, dt, input) {
  if (!engineer.onFoot) {
    engineer.x = loco.x;
    engineer.y = loco.y;
    engineer.facing = Math.cos(loco.heading) >= 0 ? 1 : -1;
    engineer.canBoard = true;
    engineer.nearVaultId = findNearbyVault(loco.x, loco.y, ENGINEER.interactRange * 1.15);
    return;
  }

  if (engineer.actionTimer > 0) {
    engineer.actionTimer = Math.max(0, engineer.actionTimer - dt);
  }

  const mx = input.moveX;
  const my = input.moveY;
  const mag = Math.hypot(mx, my);
  if (mag > 0.01) {
    const nx = mx / mag;
    const ny = my / mag;
    engineer.x = Math.max(WORLD.marginX, Math.min(WORLD.width - WORLD.marginX, engineer.x + nx * ENGINEER.speed * dt));
    engineer.y = Math.max(WORLD.marginY, Math.min(WORLD.height - WORLD.marginY, engineer.y + ny * ENGINEER.speed * dt));
    if (Math.abs(nx) > 0.1) engineer.facing = nx > 0 ? 1 : -1;
    engineer.walkPhase += dt * 11;
  }

  engineer.canBoard = dist(engineer.x, engineer.y, loco.x, loco.y) <= ENGINEER.boardRange;
  engineer.nearVaultId = findNearbyVault(engineer.x, engineer.y, ENGINEER.interactRange);
}

export function findNearbyVault(x, y, maxRange) {
  let best = null;
  let bestD = maxRange;
  for (const v of RELAY_VAULTS) {
    const d = dist(x, y, v.x, v.y);
    if (d < bestD) {
      bestD = d;
      best = v.id;
    }
  }
  return best;
}

export function tryFlipVaultBreaker(engineer, connectivity, vaultBreakers) {
  if (!engineer.onFoot || !engineer.nearVaultId) return { ok: false, reason: 'none' };
  const vid = engineer.nearVaultId;
  if (vaultBreakers[vid]) return { ok: false, reason: 'already_on', vaultId: vid };
  if (!connectivity.trackLinkedVaults.has(vid)) {
    return { ok: false, reason: 'no_track', vaultId: vid, vaultName: LANDMARK_BY_ID[vid].name };
  }
  vaultBreakers[vid] = true;
  engineer.actionTimer = 0.7;
  engineer.actionLabel = 'BREAKER THROWN';
  return { ok: true, vaultId: vid, vaultName: LANDMARK_BY_ID[vid].name };
}
