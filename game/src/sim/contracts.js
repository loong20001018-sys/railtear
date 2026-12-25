// Contract tracker for all 12 frontier contracts, progress display, rewards, and win/loss evaluation.
import { CONTRACTS, LANDMARK_BY_ID } from '../data/frontierData.js';
import { LOCO, SYNDICATE } from '../core/config.js';
import { dist } from '../world/railGraph.js';

export function createContractsState() {
  return {
    items: CONTRACTS.map((c) => ({ ...c, done: false })),
    activeIndex: 0,
    completedCount: 0,
    lastCompletedTitle: '',
    bannerTimer: 0,
  };
}

export function getActiveContract(contracts) {
  return contracts.items[contracts.activeIndex] ?? contracts.items[0];
}

export function selectContractById(contracts, id) {
  const idx = contracts.items.findIndex((c) => c.id === id);
  if (idx >= 0) contracts.activeIndex = idx;
}

export function evaluateContracts(state) {
  const { contracts, connectivity, stats, loco } = state;
  let newlyDone = 0;

  for (const c of contracts.items) {
    if (c.done) continue;
    let passed = false;
    switch (c.type) {
      case 'rip_count':
        passed = stats.ripped >= c.target;
        break;
      case 'vault_online':
        passed = connectivity.onlineVaults.has(c.vaultId);
        break;
      case 'derail_count':
        passed = stats.derails >= c.target;
        break;
      case 'visit_landmark':
        passed = stats.visitedLandmarks.has(c.landmarkId);
        break;
      case 'town_linked_iron':
        passed = connectivity.linkedTowns.has(c.townId) && loco.iron >= c.iron;
        break;
      case 'deliver_iron': {
        const lm = LANDMARK_BY_ID[c.townId];
        passed = Boolean(lm) && connectivity.linkedTowns.has(c.townId) && loco.iron >= c.iron && dist(loco.x, loco.y, lm.x, lm.y) < 130;
        break;
      }
      case 'relink_town':
        passed = stats.relinkedTowns >= c.target;
        break;
    }

    if (passed) {
      c.done = true;
      contracts.completedCount += 1;
      contracts.lastCompletedTitle = c.title;
      contracts.bannerTimer = 3.2;
      state.score += c.rewardScore;
      loco.iron = Math.min(LOCO.maxIron, loco.iron + c.rewardIron);
      newlyDone += 1;
    }
  }

  // Advance active contract automatically if current one is done
  if (newlyDone > 0 && contracts.items[contracts.activeIndex]?.done) {
    const nextIdx = contracts.items.findIndex((c) => !c.done);
    if (nextIdx >= 0) contracts.activeIndex = nextIdx;
  }

  return newlyDone;
}

export function contractProgressText(c, state) {
  if (c.done) return 'COMPLETE';
  switch (c.type) {
    case 'rip_count':
      return `${Math.min(state.stats.ripped, c.target)} / ${c.target} RAILS RIPPED`;
    case 'vault_online': {
      const trackOn = state.connectivity.trackLinkedVaults.has(c.vaultId);
      return trackOn ? 'TRACK LINKED · FLIP BREAKER ON FOOT' : 'NO TRACK · LAY RAIL TO VAULT';
    }
    case 'derail_count':
      return `${Math.min(state.stats.derails, c.target)} / ${c.target} DERAILED`;
    case 'visit_landmark':
      return 'LAY & CROSS SALT VIADUCT';
    case 'town_linked_iron':
      return `${state.loco.iron}/${c.iron} IRON · ${state.connectivity.linkedTowns.has(c.townId) ? 'TOWN LIVE' : 'SEVERED'}`;
    case 'deliver_iron':
      return `CARRY ${state.loco.iron}/${c.iron} IRON TO COPPERGATE`;
    case 'relink_town':
      return `${state.stats.relinkedTowns}/${c.target} RESTORED`;
    default:
      return 'ACTIVE';
  }
}

export function checkEndCondition(state) {
  if (state.bounty >= SYNDICATE.maxBounty) {
    return { over: true, victory: false, reason: 'Syndicate Bounty & Town Unrest Overwhelmed the Frontier' };
  }
  // Win when all 5 Relay Vaults are online (or 4+ vaults and 8+ contracts complete)
  const vaults = state.connectivity.onlineVaults.size;
  if (vaults >= 5 || (vaults >= 4 && state.contracts.completedCount >= 9)) {
    return { over: true, victory: true, reason: 'Frontier Relay Grid Linked — Syndicate Blockade Broken' };
  }
  return { over: false, victory: false, reason: '' };
}
