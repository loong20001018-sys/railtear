// Player crane-locomotive physics on the rail graph, junction branching, and crane animations.
import { LOCO } from '../core/config.js';

function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function createLocomotive(graph) {
  const startEdge = graph.findEdgeBetween('ironworks_depot', 'j_central_east') ?? [...graph.edges.values()][0];
  const loco = {
    edgeId: startEdge.id, t: 0.45, dir: 1, speed: 0, x: 0, y: 0, heading: 0, wheelPhase: 0,
    iron: LOCO.startIron, aimAngle: 0,
    crane: { mode: 'idle', timer: 0, swingAngle: -0.35, carryingRail: false, targetX: 0, targetY: 0 },
  };
  syncLocoTransform(loco, graph);
  return loco;
}

export function syncLocoTransform(loco, graph) {
  const edge = graph.edges.get(loco.edgeId);
  if (!edge) return;
  const pt = graph.edgePoint(edge, loco.t);
  loco.x = pt.x; loco.y = pt.y;
  loco.heading = loco.dir >= 0 ? pt.angle : pt.angle + Math.PI;
  while (loco.heading > Math.PI) loco.heading -= Math.PI * 2;
  while (loco.heading < -Math.PI) loco.heading += Math.PI * 2;
}

function chooseNextEdge(graph, nodeId, currentEdgeId, travelAngle, steerBias) {
  const candidates = graph.edgesAt(nodeId).filter((e) => e.id !== currentEdgeId);
  if (candidates.length === 0) return null;
  const desired = travelAngle + steerBias * 0.9;
  let best = null, bestScore = Infinity;
  for (const edge of candidates) {
    const fromN = graph.nodes.get(nodeId), toN = graph.nodes.get(graph.otherEnd(edge, nodeId));
    const diff = Math.abs(angleDiff(Math.atan2(toN.y - fromN.y, toN.x - fromN.x), desired));
    const score = diff + (diff > 2.65 ? 4 : 0);
    if (score < bestScore) { bestScore = score; best = { edge, enterAtA: edge.a === nodeId }; }
  }
  return best;
}

export function stepLocomotive(loco, graph, dt, input, activeVehicle, events) {
  if (loco.crane.timer > 0) {
    loco.crane.timer = Math.max(0, loco.crane.timer - dt);
    if (loco.crane.timer === 0) { loco.crane.mode = 'idle'; loco.crane.carryingRail = false; }
  }

  let edge = graph.edges.get(loco.edgeId);
  if (!edge) {
    const near = graph.nearestEdge(loco.x, loco.y);
    if (!near) return;
    loco.edgeId = near.edge.id; loco.t = near.t; edge = near.edge;
  }

  if (activeVehicle) {
    if (input.throttle > 0) loco.speed += LOCO.accel * dt;
    else if (input.throttle < 0) {
      loco.speed = loco.speed > 12 ? Math.max(0, loco.speed - LOCO.brake * dt) : loco.speed - LOCO.accel * 0.78 * dt;
    } else {
      loco.speed = Math.abs(loco.speed) <= LOCO.drag * dt ? 0 : loco.speed - Math.sign(loco.speed) * LOCO.drag * dt;
    }
  } else {
    loco.speed = Math.abs(loco.speed) <= LOCO.brake * dt ? 0 : loco.speed - Math.sign(loco.speed) * LOCO.brake * dt;
  }

  loco.speed = Math.max(-LOCO.maxSpeed * 0.65, Math.min(LOCO.maxSpeed, loco.speed));
  const moveDist = loco.speed * dt;
  loco.wheelPhase += moveDist * 0.065;

  if (Math.abs(moveDist) > 1e-4) {
    const nextT = loco.t + (moveDist * loco.dir) / Math.max(1, edge.length);
    const fwd = moveDist >= 0;
    if (nextT >= 1 || nextT <= 0) {
      const hitB = nextT >= 1;
      const overshoot = hitB ? (nextT - 1) * edge.length : -nextT * edge.length;
      const nodeId = hitB ? edge.b : edge.a;
      const next = chooseNextEdge(graph, nodeId, edge.id, fwd ? loco.heading : loco.heading + Math.PI, activeVehicle ? input.steer : 0);
      if (next) {
        loco.edgeId = next.edge.id;
        loco.dir = fwd ? (next.enterAtA ? 1 : -1) : (next.enterAtA ? -1 : 1);
        const frac = overshoot / Math.max(1, next.edge.length);
        loco.t = next.enterAtA ? Math.min(0.99, frac) : Math.max(0.01, 1 - frac);
      } else {
        loco.t = hitB ? 1 : 0; loco.speed = 0;
      }
      const node = graph.nodes.get(nodeId);
      if (node?.landmarkId && events) events.visitedLandmark(node.landmarkId);
    } else {
      loco.t = nextT;
    }
  }

  syncLocoTransform(loco, graph);

  if (activeVehicle && !input.usePointerAim) {
    if (Math.abs(input.steer) > 0.1) loco.aimAngle += input.steer * 1.9 * dt;
    else loco.aimAngle += angleDiff(loco.heading, loco.aimAngle) * Math.min(1, dt * 4);
  }
}

export function triggerCraneAction(loco, mode, targetX, targetY) {
  loco.crane = {
    mode, timer: LOCO.craneDuration,
    carryingRail: mode === 'rip' || mode === 'lay' || mode === 'carry',
    targetX, targetY, swingAngle: mode === 'rip' ? -0.85 : 0.45,
  };
}
