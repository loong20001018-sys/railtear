// Live BFS supply solver: computes which towns, vaults, nodes, and edges are linked to Ironworks Depot.
import { RELAY_VAULTS, SUPPLY_TOWNS } from '../data/frontierData.js';

export const DEPOT_NODE_ID = 'ironworks_depot';

export function solveConnectivity(graph, vaultBreakers = {}) {
  const linkedNodes = new Set();
  const queue = [];

  if (graph.nodes.has(DEPOT_NODE_ID)) {
    linkedNodes.add(DEPOT_NODE_ID);
    queue.push(DEPOT_NODE_ID);
  }

  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head];
    for (const { nodeId } of graph.neighborsOf(cur)) {
      if (!linkedNodes.has(nodeId)) {
        linkedNodes.add(nodeId);
        queue.push(nodeId);
      }
    }
  }

  const linkedEdges = new Set();
  const severedEdges = new Set();
  for (const edge of graph.edges.values()) {
    if (linkedNodes.has(edge.a) && linkedNodes.has(edge.b)) {
      linkedEdges.add(edge.id);
    } else {
      severedEdges.add(edge.id);
    }
  }

  const linkedTowns = new Set();
  const maroonedTowns = new Set();
  for (const town of SUPPLY_TOWNS) {
    if (linkedNodes.has(town.id)) linkedTowns.add(town.id);
    else maroonedTowns.add(town.id);
  }

  // Track-connected vaults vs fully online (track-connected AND brass breaker flipped on foot)
  const trackLinkedVaults = new Set();
  const onlineVaults = new Set();
  for (const vault of RELAY_VAULTS) {
    if (linkedNodes.has(vault.id)) {
      trackLinkedVaults.add(vault.id);
      if (vaultBreakers[vault.id]) onlineVaults.add(vault.id);
    }
  }

  return {
    linkedNodes,
    linkedEdges,
    severedEdges,
    linkedTowns,
    maroonedTowns,
    trackLinkedVaults,
    onlineVaults,
  };
}
