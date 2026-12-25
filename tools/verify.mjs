// Headless verification suite for RAILTEAR (Node 22, no browser).
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  CONTRACTS,
  LANDMARKS,
  REGIONS,
  RELAY_VAULTS,
  SUPPLY_TOWNS,
  VIADUCTS,
} from '../game/src/data/frontierData.js';
import { createRailGraph } from '../game/src/world/railGraph.js';
import { solveConnectivity } from '../game/src/world/connectivity.js';
import { regionAt } from '../game/src/world/frontierMap.js';
import { createGameState } from '../game/src/sim/gameState.js';
import { stepSyndicateTrains } from '../game/src/sim/syndicateAI.js';
import { evaluateContracts } from '../game/src/sim/contracts.js';
import { stageShot } from '../game/src/capture/shots.js';

const results = [];
function test(name, fn) {
  fn();
  results.push(`PASS: ${name}`);
}

function sumBytes(dir) {
  let total = 0;
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, ent.name);
    if (ent.isDirectory()) total += sumBytes(p);
    else if (ent.isFile()) total += statSync(p).size;
  }
  return total;
}

// 1. Exact title counts (4/14/12/6/5)
test('Title content counts match data tables (4/14/12/6/5)', () => {
  assert.equal(REGIONS.length, 4);
  assert.equal(LANDMARKS.length, 14);
  assert.equal(CONTRACTS.length, 12);
  assert.equal(SUPPLY_TOWNS.length, 6);
  assert.equal(RELAY_VAULTS.length, 5);
  assert.equal(VIADUCTS.length, 3);
  assert.equal(SUPPLY_TOWNS.length + RELAY_VAULTS.length + VIADUCTS.length, LANDMARKS.length);
});

// 2. Region bounds non-overlapping & every landmark lies strictly inside its declared region
test('All 4 regions partition cleanly and all 14 landmarks match their declared region', () => {
  for (let i = 0; i < REGIONS.length; i++) {
    for (let j = i + 1; j < REGIONS.length; j++) {
      const a = REGIONS[i].bounds, b = REGIONS[j].bounds;
      const overlap = a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
      assert.equal(overlap, false, `Regions ${REGIONS[i].id} and ${REGIONS[j].id} overlap`);
    }
  }
  for (const lm of LANDMARKS) {
    const actual = regionAt(lm.x, lm.y).id;
    assert.equal(actual, lm.region, `Landmark ${lm.id} at (${lm.x},${lm.y}) is in ${actual}, declared ${lm.region}`);
  }
});

// 3. Initial BFS connectivity
test('Initial BFS connectivity: 6/6 supply towns linked, 0/5 vaults linked', () => {
  const graph = createRailGraph();
  const conn = solveConnectivity(graph, {});
  assert.equal(conn.linkedTowns.size, 6);
  assert.equal(conn.maroonedTowns.size, 0);
  assert.equal(conn.trackLinkedVaults.size, 0);
  assert.equal(conn.onlineVaults.size, 0);
});

// 4. Rip edges until a town maroons & assert BFS detects it
test('Ripping edges severs Cinder Crossing & BFS marks it MAROONED', () => {
  const graph = createRailGraph();
  const e1 = graph.findEdgeBetween('j_central_east', 'cinder_crossing');
  const e2 = graph.findEdgeBetween('cinder_crossing', 'j_east_spur');
  assert.ok(e1 && e2);
  graph.removeEdge(e1.id);
  let conn = solveConnectivity(graph, {});
  assert.equal(conn.maroonedTowns.has('cinder_crossing'), false);
  graph.removeEdge(e2.id);
  conn = solveConnectivity(graph, {});
  assert.equal(conn.maroonedTowns.has('cinder_crossing'), true);
  assert.equal(conn.linkedTowns.size, 5);
  assert.equal(graph.tornGaps.length, 2);
});

// 5. Lay path to Relay Vault #4 + flip brass breaker on foot
test('Laying frontier path to Relay Vault #4 & flipping breaker links vault & completes c09', () => {
  const game = createGameState(1);
  const { state } = game;
  const g = state.graph;

  g.addNode('v4_mid', 3010, 1260, { kind: 'junction' });
  g.addEdge('j_east_spur', 'v4_mid', { playerLaid: true });
  g.addEdge('v4_mid', 'vault_4', { playerLaid: true });
  game.recomputeConnectivity(false);

  assert.equal(state.connectivity.trackLinkedVaults.has('vault_4'), true);
  assert.equal(state.connectivity.onlineVaults.has('vault_4'), false);

  state.engineer.onFoot = true;
  state.engineer.x = 3190;
  state.engineer.y = 1260;
  state.engineer.nearVaultId = 'vault_4';
  assert.equal(game.flipBreaker(), true);
  assert.equal(state.connectivity.onlineVaults.has('vault_4'), true);

  evaluateContracts(state);
  assert.equal(state.contracts.items.find((c) => c.id === 'c09').done, true);
});

// 6. Syndicate chase train hits torn gap -> derailed
test('Syndicate chase train hitting torn rail gap enters derailed state', () => {
  const game = createGameState(1);
  const { state } = game;
  const g = state.graph;

  const edge = g.findEdgeBetween('ironworks_depot', 'j_central_east');
  const targetEdge = g.findEdgeBetween('j_central_east', 'cinder_crossing');
  const syn = state.syndicate[0];
  syn.edgeId = edge.id;
  syn.dir = edge.b === 'j_central_east' ? 1 : -1;
  syn.t = syn.dir === 1 ? 0.92 : 0.08;
  syn.state = 'chase';
  syn.plannedNextNode = 'cinder_crossing';
  g.removeEdge(targetEdge.id);

  let derailedFired = false;
  const events = {
    onSyndicateDerail(tr) { derailedFired = true; state.stats.derails += 1; assert.equal(tr.id, syn.id); },
    onSyndicateCatch() {},
  };

  for (let i = 0; i < 45; i++) {
    stepSyndicateTrains([syn], g, state.loco, 1 / 30, events);
    if (syn.state === 'derailed') break;
  }

  assert.equal(syn.state, 'derailed');
  assert.equal(derailedFired, true);
  evaluateContracts(state);
  assert.equal(state.contracts.items.find((c) => c.id === 'c03').done, true);
});

// 7. Gameplay rip + lay + contract progression
test('Gameplay ripRearRail / layAheadRail / contracts work end-to-end', () => {
  const game = createGameState(1);
  const { state } = game;
  const e = state.graph.findEdgeBetween('j_central_east', 'cinder_crossing');
  state.loco.edgeId = e.id;
  state.loco.t = 0.25;
  state.loco.dir = 1;
  game.syncLocoTransform();

  const ironBefore = state.loco.iron;
  assert.equal(game.ripRearRail(), true);
  assert.equal(state.stats.ripped, 1);
  const c06 = state.contracts.items.find((c) => c.id === 'c06');
  assert.equal(c06.done, true);
  assert.equal(state.loco.iron, ironBefore + 1 + c06.rewardIron);

  const ironBeforeLay = state.loco.iron;
  state.loco.aimAngle = -0.3;
  assert.equal(game.layAheadRail(), true);
  assert.equal(state.stats.laid, 1);
  assert.equal(state.loco.iron, ironBeforeLay - 1);
});

// 8. Shot presets deterministic causal checks (including crossing facing east!)
test('Shot presets (cover, crossing, vault, map) stage expected causal states', () => {
  const game = createGameState(1);

  stageShot('cover', game);
  assert.equal(game.state.connectivity.maroonedTowns.has('cinder_crossing'), true);
  assert.equal(game.state.syndicate[0].state, 'derailed');
  assert.equal(game.state.loco.crane.carryingRail, true);
  assert.equal(game.state.contracts.items[game.state.contracts.activeIndex].title, 'Link Relay Vault #4');

  stageShot('crossing', game);
  assert.equal(game.state.graph.tornGaps.length >= 1, true);
  assert.equal(game.state.loco.crane.carryingRail, true);
  assert.ok(Math.cos(game.state.loco.heading) > 0.8, 'Crossing shot loco must face EAST');
  assert.equal(game.state.contracts.items[game.state.contracts.activeIndex].title, 'Bridge Salt Viaduct');

  stageShot('vault', game);
  assert.equal(game.state.engineer.onFoot, true);
  assert.equal(game.state.connectivity.onlineVaults.has('vault_4'), true);
  assert.equal(game.state.contracts.items[game.state.contracts.activeIndex].done, true);

  stageShot('map', game);
  assert.equal(game.state.mapOpen, true);
  assert.equal(game.state.connectivity.maroonedTowns.size, 3);
  assert.equal(game.state.connectivity.onlineVaults.size, 2);
  assert.ok(game.state.syndicate[0].reroutePath.length >= 2);
});

// 9. Dossier byte budget check under game/
test('game/ directory total size <= 155000 bytes for whole-dossier headroom', () => {
  const bytes = sumBytes(new URL('../game', import.meta.url).pathname);
  assert.ok(bytes <= 155000, `game/ total is ${bytes} bytes (must be <= 155000)`);
  results.push(`INFO: game/ total = ${bytes} bytes`);
});

for (const line of results) console.log(line);
console.log(`ALL ${results.filter((r) => r.startsWith('PASS:')).length} VERIFICATION SUITES PASSED.`);
