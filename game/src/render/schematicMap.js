// Schematic rail network map: always-visible left inset and expanded M-key topology view.
import { FONT, FULL_MAP_RECT, INSET_RECT, PALETTE, WORLD } from '../core/config.js';
import { LANDMARKS, REGIONS } from '../data/frontierData.js';
import { contractProgressText } from '../sim/contracts.js';

function mapProj(wx, wy, rect) {
  const pad = 16;
  return {
    x: rect.x + pad + (wx / WORLD.width) * (rect.w - pad * 2),
    y: rect.y + pad + (wy / WORLD.height) * (rect.h - pad * 2),
  };
}

function drawArrowhead(ctx, x, y, ang, size, color) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(size, 0); ctx.lineTo(-size * 0.7, -size * 0.65); ctx.lineTo(-size * 0.7, size * 0.65); ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawNetworkCore(ctx, state, rect, expanded) {
  for (const reg of REGIONS) {
    const p0 = mapProj(reg.bounds.x0, reg.bounds.y0, rect);
    const p1 = mapProj(reg.bounds.x1, reg.bounds.y1, rect);
    ctx.fillStyle = reg.palette.mapFill;
    ctx.fillRect(p0.x, p0.y, p1.x - p0.x, p1.y - p0.y);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1;
    ctx.strokeRect(p0.x, p0.y, p1.x - p0.x, p1.y - p0.y);
    if (expanded) {
      ctx.font = `700 13px ${FONT.ui}`;
      ctx.fillStyle = reg.palette.mapStroke;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(reg.name.toUpperCase(), p0.x + 8, p0.y + 6);
    }
  }

  for (const gap of state.graph.tornGaps) {
    const pa = mapProj(gap.ax, gap.ay, rect), pb = mapProj(gap.bx, gap.by, rect);
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 92, 72, 0.72)'; ctx.lineWidth = expanded ? 2.5 : 1.6;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
    ctx.setLineDash([]);
    const mx = (pa.x + pb.x) * 0.5, my = (pa.y + pb.y) * 0.5, s = expanded ? 5.5 : 3.2;
    ctx.strokeStyle = PALETTE.maroonRed; ctx.lineWidth = expanded ? 2.5 : 1.8;
    ctx.beginPath(); ctx.moveTo(mx - s, my - s); ctx.lineTo(mx + s, my + s); ctx.moveTo(mx + s, my - s); ctx.lineTo(mx - s, my + s); ctx.stroke();
    ctx.restore();
  }

  for (const edge of state.graph.edges.values()) {
    const na = state.graph.nodes.get(edge.a), nb = state.graph.nodes.get(edge.b);
    const pa = mapProj(na.x, na.y, rect), pb = mapProj(nb.x, nb.y, rect);
    const live = state.connectivity.linkedEdges.has(edge.id);
    ctx.strokeStyle = live ? PALETTE.liveGreen : PALETTE.maroonRed;
    ctx.lineWidth = expanded ? (live ? 3.8 : 3.2) : (live ? 2.6 : 2.2);
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
  }

  if (state.routePreview.length >= 2) {
    const p0 = mapProj(state.routePreview[0].x, state.routePreview[0].y, rect);
    const p1 = mapProj(state.routePreview[1].x, state.routePreview[1].y, rect);
    ctx.save();
    ctx.strokeStyle = PALETTE.routeCyan; ctx.lineWidth = expanded ? 3 : 2; ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  for (const train of state.syndicate) {
    const path = train.reroutePath;
    if (!path || path.length < 2) continue;
    ctx.save();
    ctx.strokeStyle = '#ff9838'; ctx.lineWidth = expanded ? 2.8 : 1.5;
    ctx.setLineDash(expanded ? [7, 5] : [3, 3]);
    ctx.beginPath();
    path.forEach((id, i) => {
      const node = state.graph.nodes.get(id);
      if (!node) return;
      const p = mapProj(node.x, node.y, rect);
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke(); ctx.setLineDash([]);
    if (expanded) {
      for (let i = 0; i < path.length - 1; i++) {
        const na = state.graph.nodes.get(path[i]), nb = state.graph.nodes.get(path[i + 1]);
        if (!na || !nb) continue;
        const pa = mapProj(na.x, na.y, rect), pb = mapProj(nb.x, nb.y, rect);
        drawArrowhead(ctx, (pa.x + pb.x) * 0.5, (pa.y + pb.y) * 0.5, Math.atan2(pb.y - pa.y, pb.x - pa.x), 6.5, '#ffb047');
      }
    }
    ctx.restore();
  }

  for (const lm of LANDMARKS) {
    const p = mapProj(lm.x, lm.y, rect);
    if (lm.kind === 'town') {
      const marooned = state.connectivity.maroonedTowns.has(lm.id);
      const r = expanded ? (lm.isDepot ? 8.5 : 7) : (lm.isDepot ? 4.8 : 3.8);
      if (marooned) {
        ctx.fillStyle = 'rgba(255, 66, 56, 0.35)';
        ctx.beginPath(); ctx.arc(p.x, p.y, r + (expanded ? 7 : 4), 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = lm.isDepot ? PALETTE.amber : marooned ? PALETTE.maroonRed : PALETTE.liveGreen;
      ctx.strokeStyle = '#0d1014'; ctx.lineWidth = expanded ? 2 : 1.2;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (lm.kind === 'vault') {
      const online = state.connectivity.onlineVaults.has(lm.id);
      const tracked = state.connectivity.trackLinkedVaults.has(lm.id);
      const s = expanded ? 8 : 4.2;
      ctx.fillStyle = online ? PALETTE.liveGreen : tracked ? PALETTE.routeCyan : '#1a2029';
      ctx.strokeStyle = online ? '#e3ffef' : PALETTE.routeCyan; ctx.lineWidth = expanded ? 2.4 : 1.5;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 6;
        const vx = p.x + Math.cos(a) * s, vy = p.y + Math.sin(a) * s;
        if (i === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (expanded) {
      ctx.fillStyle = '#d4c2a1'; ctx.strokeStyle = '#14161a'; ctx.lineWidth = 1.6;
      ctx.fillRect(p.x - 8, p.y - 3, 16, 6); ctx.strokeRect(p.x - 8, p.y - 3, 16, 6);
    }

    if (expanded) {
      const marooned = lm.kind === 'town' && state.connectivity.maroonedTowns.has(lm.id);
      const online = lm.kind === 'vault' && state.connectivity.onlineVaults.has(lm.id);
      const text = lm.kind === 'vault' ? `V#${lm.vaultNumber} ${lm.name.split('—')[1]?.trim() ?? ''}` : lm.name;
      const below = lm.kind === 'viaduct';
      ctx.font = `700 13px ${FONT.ui}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = below ? 'top' : 'bottom';
      const ly = below ? p.y + 8 : p.y - 11;
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#0e1116';
      ctx.strokeText(text, p.x, ly);
      ctx.fillStyle = marooned ? '#ff7d75' : online ? '#79ffb0' : below ? '#e4d4b7' : PALETTE.text;
      ctx.fillText(text, p.x, ly);

      if (marooned) {
        ctx.font = `800 13px ${FONT.ui}`; ctx.textBaseline = 'top';
        ctx.strokeText('MAROONED', p.x, p.y + 10);
        ctx.fillStyle = PALETTE.maroonRed;
        ctx.fillText('MAROONED', p.x, p.y + 10);
      }
    }
  }

  for (const train of state.syndicate) {
    const p = mapProj(train.x, train.y, rect), s = expanded ? 7.5 : 4.2;
    ctx.fillStyle = train.state === 'derailed' ? PALETTE.sparkGold : PALETTE.syndicateRed;
    ctx.strokeStyle = '#120808'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(p.x, p.y - s); ctx.lineTo(p.x + s, p.y); ctx.lineTo(p.x, p.y + s); ctx.lineTo(p.x - s, p.y); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  const lp = mapProj(state.loco.x, state.loco.y, rect);
  drawArrowhead(ctx, lp.x, lp.y, state.loco.heading, expanded ? 9 : 5.5, PALETTE.locoYellow);
}

export function drawMapInset(ctx, state, buttons) {
  const r = INSET_RECT;
  ctx.save();
  ctx.fillStyle = 'rgba(13, 16, 21, 0.92)'; ctx.strokeStyle = PALETTE.panelBorder; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 6); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#1d222b';
  ctx.fillRect(r.x + 1, r.y + 1, r.w - 2, 22);
  ctx.font = `800 13px ${FONT.ui}`; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.text; ctx.textAlign = 'left';
  ctx.fillText('RAIL NETWORK [M]', r.x + 8, r.y + 12);
  ctx.textAlign = 'right';
  ctx.fillStyle = state.connectivity.maroonedTowns.size > 0 ? PALETTE.maroonRed : PALETTE.liveGreen;
  ctx.fillText(`${state.connectivity.linkedTowns.size}/6 LIVE`, r.x + r.w - 8, r.y + 12);

  drawNetworkCore(ctx, state, { x: r.x, y: r.y + 22, w: r.w, h: r.h - 22 }, false);
  ctx.restore();
  buttons.push({ id: 'toggle_map', x: r.x, y: r.y, w: r.w, h: r.h });
}

export function drawExpandedMap(ctx, state, buttons) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 12, 16, 0.78)';
  ctx.fillRect(0, 0, 1280, 480);

  const r = FULL_MAP_RECT;
  ctx.fillStyle = '#12161d'; ctx.strokeStyle = PALETTE.panelBorder; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 8); ctx.fill(); ctx.stroke();

  const mapArea = { x: r.x + 10, y: r.y + 38, w: 836, h: r.h - 82 };
  ctx.fillStyle = '#0c0f14'; ctx.strokeStyle = PALETTE.panelSubtle; ctx.lineWidth = 1.5;
  ctx.fillRect(mapArea.x, mapArea.y, mapArea.w, mapArea.h);
  ctx.strokeRect(mapArea.x, mapArea.y, mapArea.w, mapArea.h);

  ctx.font = `800 16px ${FONT.ui}`; ctx.fillStyle = PALETTE.amber;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('FRONTIER RAIL SCHEMATIC — LIVE BFS TOPOLOGY', r.x + 14, r.y + 20);

  ctx.font = `700 14px ${FONT.ui}`; ctx.fillStyle = PALETTE.textMuted; ctx.textAlign = 'right';
  ctx.fillText(
    `${state.connectivity.linkedTowns.size}/6 TOWNS LIVE · ${state.connectivity.maroonedTowns.size} MAROONED · ${state.connectivity.onlineVaults.size}/5 VAULTS ONLINE`,
    mapArea.x + mapArea.w, r.y + 20,
  );

  drawNetworkCore(ctx, state, mapArea, true);

  const legY = mapArea.y + mapArea.h + 18;
  const legendItems = [
    [PALETTE.liveGreen, 'Live Rail / Vault Online', 'line'],
    [PALETTE.maroonRed, 'Severed / Marooned', 'line'],
    [PALETTE.maroonRed, 'Torn Gap', 'x'],
    ['#ff9838', 'Syndicate Reroute', 'arrow'],
    [PALETTE.routeCyan, 'Plotted Route', 'dash'],
  ];
  let lx = mapArea.x + 6;
  ctx.font = `700 13px ${FONT.ui}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  for (const [color, label, kind] of legendItems) {
    ctx.strokeStyle = color;
    if (kind === 'line' || kind === 'dash') {
      ctx.lineWidth = 3.5; if (kind === 'dash') ctx.setLineDash([5, 3]);
      ctx.beginPath(); ctx.moveTo(lx, legY); ctx.lineTo(lx + 20, legY); ctx.stroke(); ctx.setLineDash([]);
    } else if (kind === 'x') {
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(lx + 4, legY - 5); ctx.lineTo(lx + 14, legY + 5); ctx.moveTo(lx + 14, legY - 5); ctx.lineTo(lx + 4, legY + 5); ctx.stroke();
    } else {
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(lx, legY); ctx.lineTo(lx + 16, legY); ctx.stroke();
      drawArrowhead(ctx, lx + 17, legY, 0, 5, color);
    }
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(label, lx + 26, legY);
    lx += ctx.measureText(label).width + 44;
  }

  const sideX = mapArea.x + mapArea.w + 14;
  const sideW = r.x + r.w - sideX - 10;
  ctx.font = `800 15px ${FONT.ui}`; ctx.fillStyle = PALETTE.amber;
  ctx.fillText(`CONTRACTS (${state.contracts.completedCount}/12)`, sideX, r.y + 20);

  const closeBtn = { id: 'toggle_map', x: r.x + r.w - 88, y: r.y + 8, w: 78, h: 24 };
  ctx.fillStyle = '#262b34'; ctx.strokeStyle = PALETTE.panelBorder; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h, 4); ctx.fill(); ctx.stroke();
  ctx.font = `700 13px ${FONT.ui}`; ctx.fillStyle = PALETTE.text; ctx.textAlign = 'center';
  ctx.fillText('CLOSE [M]', closeBtn.x + closeBtn.w * 0.5, closeBtn.y + 12);
  buttons.push(closeBtn);

  const listTop = r.y + 38, rowH = 42, maxRows = 8;
  const startIdx = Math.max(0, Math.min(state.contracts.items.length - maxRows, state.contracts.activeIndex - 3));
  for (let i = 0; i < maxRows; i++) {
    const idx = startIdx + i, c = state.contracts.items[idx];
    if (!c) break;
    const ry = listTop + i * (rowH + 3), active = idx === state.contracts.activeIndex;
    ctx.fillStyle = c.done ? 'rgba(24, 68, 42, 0.72)' : active ? 'rgba(54, 44, 24, 0.92)' : '#171c24';
    ctx.strokeStyle = c.done ? PALETTE.liveGreen : active ? PALETTE.amber : '#2c3340';
    ctx.lineWidth = active ? 2 : 1.2;
    ctx.beginPath(); ctx.roundRect(sideX, ry, sideW, rowH, 4); ctx.fill(); ctx.stroke();

    ctx.textAlign = 'left'; ctx.font = `800 14px ${FONT.ui}`;
    ctx.fillStyle = c.done ? '#98ffc0' : PALETTE.text;
    ctx.fillText(`${c.done ? '[✓] ' : active ? '[▶] ' : '[ ] '}${c.title}`, sideX + 8, ry + 14);
    ctx.font = `600 13px ${FONT.ui}`;
    ctx.fillStyle = c.done ? PALETTE.liveGreen : active ? PALETTE.routeCyan : PALETTE.textMuted;
    ctx.fillText(contractProgressText(c, state), sideX + 8, ry + 31);
    buttons.push({ id: `contract:${c.id}`, x: sideX, y: ry, w: sideW, h: rowH });
  }
  ctx.restore();
}
