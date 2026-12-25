// Mutable rail graph: nodes, edges, torn gaps, rip/lay mutations, and Dijkstra pathing.
import { INITIAL_EDGES, JUNCTION_NODES, LANDMARKS } from '../data/frontierData.js';
import { LOCO, WORLD } from '../core/config.js';

export const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);

export function pointSegDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
  if (len2 < 1e-6) return { dist: Math.hypot(px - ax, py - ay), t: 0, x: ax, y: ay };
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
  const x = ax + dx * t, y = ay + dy * t;
  return { dist: Math.hypot(px - x, py - y), t, x, y };
}

export function createRailGraph() {
  const nodes = new Map(), edges = new Map(), tornGaps = [];
  let nextNodeSeq = 1, nextEdgeSeq = 1;

  function addNode(id, x, y, meta = {}) {
    const node = {
      id,
      x: Math.max(WORLD.marginX, Math.min(WORLD.width - WORLD.marginX, x)),
      y: Math.max(WORLD.marginY, Math.min(WORLD.height - WORLD.marginY, y)),
      kind: meta.kind ?? 'junction',
      landmarkId: meta.landmarkId ?? null,
      isDepot: Boolean(meta.isDepot),
    };
    nodes.set(id, node);
    return node;
  }

  function findEdgeBetween(a, b) {
    for (const e of edges.values()) if ((e.a === a && e.b === b) || (e.a === b && e.b === a)) return e;
    return null;
  }

  function addEdge(a, b, opts = {}) {
    if (a === b || !nodes.has(a) || !nodes.has(b)) return null;
    const existing = findEdgeBetween(a, b);
    if (existing) return existing;
    const na = nodes.get(a), nb = nodes.get(b), id = opts.id ?? `e_${nextEdgeSeq++}`;
    const edge = {
      id, a, b, length: dist(na.x, na.y, nb.x, nb.y),
      playerLaid: Boolean(opts.playerLaid),
      isViaduct: na.kind === 'viaduct' || nb.kind === 'viaduct',
    };
    edges.set(id, edge);
    for (let i = tornGaps.length - 1; i >= 0; i--) {
      const g = tornGaps[i];
      if ((g.a === a && g.b === b) || (g.a === b && g.b === a)) tornGaps.splice(i, 1);
    }
    return edge;
  }

  function removeEdge(edgeId) {
    const edge = edges.get(edgeId);
    if (!edge) return null;
    edges.delete(edgeId);
    const na = nodes.get(edge.a), nb = nodes.get(edge.b);
    const gap = {
      id: `gap_${edge.id}`, a: edge.a, b: edge.b,
      ax: na.x, ay: na.y, bx: nb.x, by: nb.y,
      midX: (na.x + nb.x) * 0.5, midY: (na.y + nb.y) * 0.5,
    };
    tornGaps.push(gap);
    if (tornGaps.length > 36) tornGaps.shift();
    return { edge, gap };
  }

  function reset() {
    nodes.clear(); edges.clear(); tornGaps.length = 0; nextNodeSeq = 1; nextEdgeSeq = 1;
    for (const lm of LANDMARKS) addNode(lm.id, lm.x, lm.y, { kind: lm.kind, landmarkId: lm.id, isDepot: Boolean(lm.isDepot) });
    for (const jn of JUNCTION_NODES) addNode(jn.id, jn.x, jn.y, { kind: 'junction' });
    for (const [a, b] of INITIAL_EDGES) addEdge(a, b, { playerLaid: false });
  }

  function edgesAt(nodeId) {
    const out = [];
    for (const e of edges.values()) if (e.a === nodeId || e.b === nodeId) out.push(e);
    return out;
  }

  function neighborsOf(nodeId) {
    const out = [];
    for (const edge of edges.values()) {
      if (edge.a === nodeId) out.push({ nodeId: edge.b, edge });
      else if (edge.b === nodeId) out.push({ nodeId: edge.a, edge });
    }
    return out;
  }

  const otherEnd = (edge, nodeId) => (edge.a === nodeId ? edge.b : edge.a);

  function edgePoint(edge, t) {
    const na = nodes.get(edge.a), nb = nodes.get(edge.b);
    return { x: na.x + (nb.x - na.x) * t, y: na.y + (nb.y - na.y) * t, angle: Math.atan2(nb.y - na.y, nb.x - na.x) };
  }

  function nearestNode(x, y, maxDist = Infinity, excludeId = null) {
    let best = null, bestD = maxDist;
    for (const node of nodes.values()) {
      if (node.id === excludeId) continue;
      const d = dist(x, y, node.x, node.y);
      if (d < bestD) { bestD = d; best = node; }
    }
    return best ? { node: best, dist: bestD } : null;
  }

  function nearestEdge(x, y, excludeEdgeId = null) {
    let best = null;
    for (const edge of edges.values()) {
      if (edge.id === excludeEdgeId) continue;
      const na = nodes.get(edge.a), nb = nodes.get(edge.b);
      const hit = pointSegDist(x, y, na.x, na.y, nb.x, nb.y);
      if (!best || hit.dist < best.dist) best = { edge, ...hit };
    }
    return best;
  }

  function findRipCandidate(loco) {
    const current = edges.get(loco.edgeId);
    if (!current) return null;
    const rearId = loco.dir >= 0 ? current.a : current.b;
    const cosH = Math.cos(loco.heading), sinH = Math.sin(loco.heading);
    let best = null, bestScore = Infinity;

    for (const edge of edges.values()) {
      if (edge.id === loco.edgeId) continue;
      const na = nodes.get(edge.a), nb = nodes.get(edge.b);
      const hit = pointSegDist(loco.x, loco.y, na.x, na.y, nb.x, nb.y);
      if (hit.dist > LOCO.ripRange) continue;
      const mx = (na.x + nb.x) * 0.5, my = (na.y + nb.y) * 0.5;
      const forwardDot = (mx - loco.x) * cosH + (my - loco.y) * sinH;
      const touchesRear = edge.a === rearId || edge.b === rearId;
      const score = hit.dist + (forwardDot > 20 ? 180 : 0) - (touchesRear ? 180 : 0);
      if (score < bestScore) { bestScore = score; best = { edge, midX: mx, midY: my, dist: hit.dist }; }
    }
    return best;
  }

  function planLaySegment(loco, aimAngle) {
    const current = edges.get(loco.edgeId);
    if (!current) return null;
    const fromNode = nodes.get(loco.dir >= 0 ? current.b : current.a);
    if (!fromNode) return null;
    const targetX = fromNode.x + Math.cos(aimAngle) * LOCO.layLength;
    const targetY = fromNode.y + Math.sin(aimAngle) * LOCO.layLength;

    let snap = null, bestSnap = Infinity;
    for (const cand of nodes.values()) {
      if (cand.id === fromNode.id || findEdgeBetween(fromNode.id, cand.id)) continue;
      const dFrom = dist(fromNode.x, fromNode.y, cand.x, cand.y);
      if (dFrom < LOCO.layMinLength * 0.5 || dFrom > LOCO.layLength * 1.48) continue;
      const score = dist(targetX, targetY, cand.x, cand.y) - (cand.kind === 'vault' ? 45 : 0);
      if (score < LOCO.snapRadius && score < bestSnap) { bestSnap = score; snap = cand; }
    }

    if (snap) {
      return {
        fromId: fromNode.id, fromX: fromNode.x, fromY: fromNode.y,
        toId: snap.id, toX: snap.x, toY: snap.y, snapped: true, snappedKind: snap.kind,
      };
    }

    const cx = Math.max(WORLD.marginX, Math.min(WORLD.width - WORLD.marginX, targetX));
    const cy = Math.max(WORLD.marginY, Math.min(WORLD.height - WORLD.marginY, targetY));
    if (dist(fromNode.x, fromNode.y, cx, cy) < LOCO.layMinLength * 0.6) return null;
    return { fromId: fromNode.id, fromX: fromNode.x, fromY: fromNode.y, toId: null, toX: cx, toY: cy, snapped: false, snappedKind: null };
  }

  function commitLaySegment(plan) {
    if (!plan) return null;
    let toId = plan.toId;
    if (!toId) { toId = `p_${nextNodeSeq++}`; addNode(toId, plan.toX, plan.toY, { kind: 'junction' }); }
    const edge = addEdge(plan.fromId, toId, { playerLaid: true });
    return edge ? { edge, toNode: nodes.get(toId) } : null;
  }

  function shortestPath(startId, goalId) {
    if (!nodes.has(startId) || !nodes.has(goalId)) return null;
    if (startId === goalId) return [startId];
    const distMap = new Map([[startId, 0]]), prev = new Map(), visited = new Set();
    const queue = [{ id: startId, d: 0 }];

    while (queue.length > 0) {
      queue.sort((a, b) => a.d - b.d);
      const cur = queue.shift();
      if (visited.has(cur.id)) continue;
      visited.add(cur.id);
      if (cur.id === goalId) break;
      for (const { nodeId, edge } of neighborsOf(cur.id)) {
        if (visited.has(nodeId)) continue;
        const nd = cur.d + edge.length;
        if (nd < (distMap.get(nodeId) ?? Infinity)) {
          distMap.set(nodeId, nd); prev.set(nodeId, cur.id); queue.push({ id: nodeId, d: nd });
        }
      }
    }
    if (!prev.has(goalId)) return null;
    const path = [];
    for (let cur = goalId; cur; cur = prev.get(cur)) path.push(cur);
    return path.reverse();
  }

  reset();
  return {
    nodes, edges, tornGaps, reset, addNode, addEdge, removeEdge, findEdgeBetween,
    edgesAt, neighborsOf, otherEnd, edgePoint, nearestNode, nearestEdge,
    findRipCandidate, planLaySegment, commitLaySegment, shortestPath,
  };
}
