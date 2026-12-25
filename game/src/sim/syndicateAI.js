// Two red Syndicate chase trains: rail graph patrol/chase pathing, gap derailment, and reroute arrows.
import { SYNDICATE } from '../core/config.js';
import { dist } from '../world/railGraph.js';

const SPAWN_CONFIGS = [
  { id: 'syn_1', name: 'Syndicate Enforcer #1', edgePair: ['soot_tipple', 'j_soot_south'] },
  { id: 'syn_2', name: 'Syndicate Enforcer #2', edgePair: ['coppergate', 'j_copper_mid'] },
];

export function createSyndicateTrains(graph) {
  return SPAWN_CONFIGS.map((cfg, idx) => {
    const edge = graph.findEdgeBetween(cfg.edgePair[0], cfg.edgePair[1]) ?? [...graph.edges.values()][idx % graph.edges.size];
    const train = {
      id: cfg.id, name: cfg.name, edgeId: edge.id, t: 0.5, dir: 1, x: 0, y: 0, heading: 0,
      speed: SYNDICATE.speed, state: 'chase', derailTimer: 0, derailAngle: 0, derailCarAngle: 0,
      plannedNextNode: null, plannedPath: [], reroutePath: [], catchCooldown: 0, wheelPhase: 0,
    };
    syncTrain(train, graph);
    return train;
  });
}

function syncTrain(train, graph) {
  const edge = graph.edges.get(train.edgeId);
  if (!edge) return;
  const pt = graph.edgePoint(edge, train.t);
  train.x = pt.x; train.y = pt.y;
  train.heading = train.dir >= 0 ? pt.angle : pt.angle + Math.PI;
}

export function triggerDerail(train, graph, gap, events) {
  if (train.state === 'derailed') return false;
  train.state = 'derailed';
  train.derailTimer = SYNDICATE.derailDuration;
  train.speed = 0;
  if (gap) {
    const dx = gap.midX - train.x, dy = gap.midY - train.y, d = Math.hypot(dx, dy);
    if (d > 4) { const push = Math.min(44, d * 0.55); train.x += (dx / d) * push; train.y += (dy / d) * push; }
  }
  train.derailAngle = train.heading + 0.34;
  train.derailCarAngle = train.heading - 0.28;
  train.plannedNextNode = null;
  train.plannedPath = [];
  if (events) events.onSyndicateDerail(train);
  return true;
}

function findGapTouching(graph, nodeId, prefId) {
  for (const g of graph.tornGaps) {
    if (prefId && ((g.a === nodeId && g.b === prefId) || (g.b === nodeId && g.a === prefId))) return g;
  }
  return graph.tornGaps.find((g) => g.a === nodeId || g.b === nodeId) ?? null;
}

function respawnTrain(train, graph, loco) {
  let bestEdge = null, bestD = -1;
  for (const edge of graph.edges.values()) {
    const pt = graph.edgePoint(edge, 0.5), d = dist(pt.x, pt.y, loco.x, loco.y);
    if (d > bestD) { bestD = d; bestEdge = edge; }
  }
  if (!bestEdge) return;
  train.edgeId = bestEdge.id; train.t = 0.5; train.dir = 1;
  train.state = 'chase'; train.derailTimer = 0; train.plannedNextNode = null; train.plannedPath = [];
  syncTrain(train, graph);
}

export function stepSyndicateTrains(trains, graph, loco, dt, events) {
  const locoEdge = graph.edges.get(loco.edgeId);
  const playerNode = locoEdge ? (loco.t > 0.5 ? locoEdge.b : locoEdge.a) : 'ironworks_depot';

  for (const train of trains) {
    if (train.catchCooldown > 0) train.catchCooldown = Math.max(0, train.catchCooldown - dt);
    if (train.state === 'derailed') {
      train.derailTimer -= dt;
      if (train.derailTimer <= 0) respawnTrain(train, graph, loco);
      continue;
    }

    const edge = graph.edges.get(train.edgeId);
    if (!edge) { triggerDerail(train, graph, graph.tornGaps[graph.tornGaps.length - 1] ?? null, events); continue; }

    const aheadId = train.dir >= 0 ? edge.b : edge.a;
    if (!train.plannedNextNode) {
      const path = graph.shortestPath(aheadId, playerNode);
      if (path && path.length >= 2) {
        train.plannedPath = path; train.plannedNextNode = path[1]; train.reroutePath = path; train.state = 'chase';
      } else train.state = 'patrol';
    } else {
      train.reroutePath = graph.shortestPath(aheadId, playerNode) ?? [];
    }

    const speed = train.state === 'chase' ? SYNDICATE.chaseSpeed : SYNDICATE.speed;
    train.speed = speed;
    train.wheelPhase += speed * dt * 0.06;
    const nextT = train.t + (speed * dt * train.dir) / Math.max(1, edge.length);

    if (nextT >= 1 || nextT <= 0) {
      const nodeId = nextT >= 1 ? edge.b : edge.a;
      const committed = train.plannedNextNode;
      if (committed && !graph.findEdgeBetween(nodeId, committed)) {
        const gap = findGapTouching(graph, nodeId, committed);
        if (gap) { train.t = nextT >= 1 ? 1 : 0; syncTrain(train, graph); triggerDerail(train, graph, gap, events); continue; }
      }

      const outgoing = graph.edgesAt(nodeId).filter((e) => e.id !== edge.id);
      if (outgoing.length === 0) {
        const gap = findGapTouching(graph, nodeId, null);
        train.t = nextT >= 1 ? 1 : 0;
        if (gap) { syncTrain(train, graph); triggerDerail(train, graph, gap, events); continue; }
        train.dir *= -1; train.plannedNextNode = null; syncTrain(train, graph); continue;
      }

      let nextNodeId = null;
      const path = graph.shortestPath(nodeId, playerNode);
      if (path && path.length >= 2) {
        nextNodeId = path[1]; train.plannedPath = path; train.plannedNextNode = path[2] ?? null;
        train.reroutePath = path; train.state = 'chase';
      } else {
        nextNodeId = graph.otherEnd(outgoing[0], nodeId);
        train.plannedNextNode = null; train.plannedPath = [nodeId, nextNodeId]; train.reroutePath = []; train.state = 'patrol';
      }

      const nextEdge = graph.findEdgeBetween(nodeId, nextNodeId) ?? outgoing[0];
      train.edgeId = nextEdge.id;
      const enterA = nextEdge.a === nodeId;
      train.dir = enterA ? 1 : -1;
      train.t = enterA ? 0.02 : 0.98;
    } else {
      train.t = nextT;
    }

    syncTrain(train, graph);
    if (train.catchCooldown <= 0 && dist(train.x, train.y, loco.x, loco.y) <= SYNDICATE.catchRange) {
      train.catchCooldown = 4.5; train.dir *= -1; train.plannedNextNode = null;
      if (events) events.onSyndicateCatch(train);
    }
  }
}
