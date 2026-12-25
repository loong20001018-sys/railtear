// Silhouettes and post-train collision-free diegetic labels for all 14 landmarks.
import { FONT, PALETTE, TASK_CARD_RECT } from '../core/config.js';
import { LANDMARKS } from '../data/frontierData.js';
import { worldToScreen } from '../world/frontierMap.js';

function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
}

function poly(ctx, pts, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawWindows(ctx, coords, lit) {
  for (const [x, y, w, h] of coords) {
    if (lit) { ctx.fillStyle = 'rgba(255, 210, 90, 0.28)'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4); }
    ctx.fillStyle = lit ? '#ffd36b' : '#181b20';
    ctx.fillRect(x, y, w, h);
  }
}

function drawTownSilhouette(ctx, lm, linked, time) {
  const dark = !linked;
  const body = dark ? '#22242a' : '#3a3430';
  const accent = dark ? '#181a1f' : '#594b3e';
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#111010';

  if (lm.silhouette === 'smelter') {
    box(ctx, -46, -124, 18, 124, accent);
    box(ctx, -16, -138, 20, 138, accent);
    poly(ctx, [[-66, 0], [-66, -54], [-22, -74], [54, -74], [66, -48], [66, 0]], body);
    ctx.strokeStyle = dark ? '#2a2c32' : '#c98e2b';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(42, -52); ctx.lineTo(74, -104); ctx.lineTo(94, -84); ctx.stroke();
    drawWindows(ctx, [[-48, -38, 14, 16], [-24, -38, 14, 16], [8, -44, 18, 20], [34, -38, 14, 16]], linked);
  } else if (lm.silhouette === 'water_silos') {
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-54, 0); ctx.lineTo(-42, -76);
    ctx.moveTo(-22, 0); ctx.lineTo(-34, -76);
    ctx.moveTo(-38, 0); ctx.lineTo(-38, -76);
    ctx.stroke();
    ctx.lineWidth = 2.2;
    box(ctx, -58, -116, 40, 40, accent);
    poly(ctx, [[-62, -116], [-38, -132], [-14, -116]], body);
    box(ctx, -6, -94, 30, 94, body);
    box(ctx, 26, -82, 28, 82, body);
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(9, -94, 15, Math.PI, 0); ctx.arc(40, -82, 14, Math.PI, 0); ctx.fill(); ctx.stroke();
    box(ctx, -20, -34, 48, 34, accent);
    drawWindows(ctx, [[-12, -24, 10, 12], [6, -24, 10, 12], [34, -48, 10, 14]], linked);
  } else if (lm.silhouette === 'salt_silos') {
    box(ctx, -54, -84, 32, 84, body);
    box(ctx, -18, -98, 34, 98, body);
    ctx.strokeStyle = accent; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(26, 0); ctx.lineTo(44, -124); ctx.lineTo(62, 0);
    ctx.moveTo(31, -40); ctx.lineTo(57, -40);
    ctx.moveTo(36, -80); ctx.lineTo(52, -80);
    ctx.stroke();
    drawWindows(ctx, [[-44, -44, 12, 14], [-8, -60, 14, 14], [-8, -32, 14, 14]], linked);
  } else if (lm.silhouette === 'kiln_yard') {
    poly(ctx, [[-64, 0], [-34, -56], [-4, 0]], body);
    box(ctx, 0, -118, 16, 118, accent);
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(38, -28, 28, Math.PI, 0); ctx.lineTo(66, 0); ctx.lineTo(10, 0); ctx.closePath();
    ctx.fill(); ctx.stroke();
    drawWindows(ctx, [[22, -24, 12, 14], [42, -24, 12, 14]], linked);
  } else if (lm.silhouette === 'crane_graveyard') {
    box(ctx, -52, -78, 52, 78, body);
    poly(ctx, [[-58, -78], [-26, -106], [6, -78]], body);
    ctx.strokeStyle = dark ? '#242830' : '#6c6862'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(18, -116); ctx.lineTo(74, -134); ctx.moveTo(18, -96); ctx.lineTo(56, -128); ctx.stroke();
    drawWindows(ctx, [[-40, -52, 12, 14], [-20, -52, 12, 14], [-30, -24, 14, 14]], linked);
  } else {
    box(ctx, -60, -68, 62, 68, body);
    box(ctx, 10, -88, 26, 88, accent);
    box(ctx, 40, -72, 26, 72, accent);
    drawWindows(ctx, [[-48, -46, 14, 14], [-24, -46, 14, 14], [-36, -22, 18, 12]], linked);
  }

  if (dark) {
    const pulse = 0.72 + 0.28 * Math.sin(time * 7.5);
    const fx = -10;
    const grad = ctx.createLinearGradient(fx, -88, fx, -230);
    grad.addColorStop(0, `rgba(255, 70, 50, ${0.95 * pulse})`);
    grad.addColorStop(0.55, `rgba(255, 50, 35, ${0.48 * pulse})`);
    grad.addColorStop(1, 'rgba(255, 40, 25, 0)');
    ctx.strokeStyle = grad; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(fx, -88); ctx.lineTo(fx, -228); ctx.stroke();

    const oy = -182 - Math.sin(time * 3) * 8;
    ctx.fillStyle = 'rgba(255, 66, 56, 0.55)';
    ctx.beginPath(); ctx.arc(fx, oy, 16 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff0d9';
    ctx.beginPath(); ctx.arc(fx, oy, 6, 0, Math.PI * 2); ctx.fill();
  }
}

function drawVaultSilhouette(ctx, lm, trackLinked, online, time) {
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#101215';

  if (online) {
    const pulse = 0.8 + 0.2 * Math.sin(time * 6);
    const beam = ctx.createLinearGradient(0, -145, 0, -320);
    beam.addColorStop(0, `rgba(61, 224, 122, ${0.95 * pulse})`);
    beam.addColorStop(0.45, `rgba(53, 232, 255, ${0.52 * pulse})`);
    beam.addColorStop(1, 'rgba(61, 224, 122, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(-22, -135); ctx.lineTo(-42, -320); ctx.lineTo(42, -320); ctx.lineTo(22, -135);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d7ffea'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, -142); ctx.lineTo(0, -310); ctx.stroke();
    ctx.strokeStyle = '#101215'; ctx.lineWidth = 2.5;
  }

  if (lm.silhouette === 'ore_monolith' || lm.silhouette === 'salt_monolith') {
    const main = lm.silhouette === 'salt_monolith' ? '#7a7568' : '#3a424d';
    const hi = lm.silhouette === 'salt_monolith' ? '#9e9581' : '#586475';
    poly(ctx, [[-36, 0], [-44, -68], [-22, -158], [8, -172], [36, -136], [44, -56], [36, 0]], main);
    ctx.fillStyle = hi;
    ctx.beginPath();
    ctx.moveTo(-22, -158); ctx.lineTo(8, -172); ctx.lineTo(6, -14); ctx.lineTo(-20, -14);
    ctx.closePath(); ctx.fill();
  } else {
    poly(ctx, [[-56, 0], [-50, -64], [-26, -108], [26, -108], [50, -64], [56, 0]], '#333b44');
    box(ctx, -20, -148, 12, 42, '#53606e');
    box(ctx, 8, -148, 12, 42, '#53606e');
  }

  const core = online ? PALETTE.liveGreen : trackLinked ? PALETTE.routeCyan : '#565c66';
  ctx.fillStyle = core;
  ctx.beginPath(); ctx.arc(0, -86, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (online || trackLinked) {
    ctx.strokeStyle = core; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, -86, 19 + Math.sin(time * 5) * 2.5, 0, Math.PI * 2); ctx.stroke();
  }

  // Brass switchgear breaker box on left flank
  ctx.strokeStyle = '#181410'; ctx.lineWidth = 2;
  box(ctx, -66, -42, 26, 36, '#b5842a');
  const tipY = online ? -42 : -10;
  ctx.strokeStyle = online ? '#42ff8a' : '#f7d06b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-53, -24); ctx.lineTo(-68, tipY); ctx.stroke();
  ctx.fillStyle = online ? '#42ff8a' : '#d93829';
  ctx.beginPath(); ctx.arc(-68, tipY, 4.5, 0, Math.PI * 2); ctx.fill();
}

export function drawViaductStructure(ctx, lm, cam) {
  const pt = worldToScreen(lm.x, lm.y, cam);
  if (pt.x < -260 || pt.x > 1540 || Math.abs(lm.y - cam.y) > 360) return;

  const span = lm.spanHalf ?? 125;
  ctx.save();
  ctx.translate(pt.x, pt.y);
  const pierColor = lm.silhouette === 'viaduct_arch' ? '#7b6b58' : '#4a433e';
  ctx.strokeStyle = '#231e1b'; ctx.lineWidth = 2.5;
  box(ctx, -span, -6, span * 2, 18, '#3b3735');

  const cols = 4, colW = (span * 2) / cols;
  for (let i = 0; i <= cols; i++) {
    const px = -span + i * colW;
    box(ctx, px - 10, 10, 20, 118, pierColor);
    if (i < cols) {
      ctx.strokeStyle = '#5c4d3e'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(px + colW * 0.5, 42, colW * 0.42, Math.PI, 0); ctx.stroke();
      ctx.strokeStyle = '#231e1b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px + colW * 0.5, 42, colW * 0.42, Math.PI, 0); ctx.stroke();
    }
  }
  ctx.strokeStyle = '#2b2826'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-span, -15); ctx.lineTo(span, -15);
  for (let x = -span; x <= span; x += 24) { ctx.moveTo(x, -6); ctx.lineTo(x, -15); }
  ctx.stroke();
  ctx.restore();
}

export function drawLandmarkBody(ctx, lm, state, cam) {
  const pt = worldToScreen(lm.x, lm.y, cam);
  if (pt.x < -220 || pt.x > 1500 || pt.y < 110 || pt.y > 540) return;
  if (lm.kind === 'viaduct') return;

  const isTown = lm.kind === 'town';
  const linked = isTown && state.connectivity.linkedTowns.has(lm.id);
  const trackLinked = !isTown && state.connectivity.trackLinkedVaults.has(lm.id);
  const online = !isTown && state.connectivity.onlineVaults.has(lm.id);

  ctx.save();
  ctx.translate(pt.x, pt.y);
  ctx.fillStyle = 'rgba(15, 12, 10, 0.34)';
  ctx.beginPath(); ctx.ellipse(0, 4, 72, 14, 0, 0, Math.PI * 2); ctx.fill();
  if (isTown) drawTownSilhouette(ctx, lm, linked, state.time);
  else drawVaultSilhouette(ctx, lm, trackLinked, online, state.time);
  ctx.restore();
}

function rectsOverlap(a, b, pad = 4) {
  return a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;
}

function drawTag(ctx, cx, y, text, fill, stroke, textColor) {
  ctx.font = `800 13px ${FONT.ui}`;
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.roundRect(cx - w * 0.5, y, w, 22, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = textColor; ctx.textAlign = 'center';
  ctx.fillText(text, cx, y + 11.5);
}

// Rendered AFTER trains and particles with culling, task-card avoidance, and box-overlap nudging.
export function drawLandmarkLabels(ctx, state, cam) {
  ctx.save();
  const placed = [
    { x: TASK_CARD_RECT.x - 4, y: TASK_CARD_RECT.y - 4, w: TASK_CARD_RECT.w + 8, h: TASK_CARD_RECT.h + 8 },
  ];

  // Sort closest-to-camera Y first so foreground landmarks get priority placement
  const visible = LANDMARKS.map((lm) => ({ lm, pt: worldToScreen(lm.x, lm.y, cam) }))
    .filter(({ lm, pt }) => {
      if (pt.x < 190 || pt.x > 1270 || pt.y < 110 || pt.y > 465) return false;
      if (lm.kind === 'viaduct' && Math.abs(lm.y - cam.y) > 280) return false;
      if (Math.abs(lm.y - cam.y) > 420) return false;
      return true;
    })
    .sort((a, b) => Math.abs(a.lm.y - cam.y) - Math.abs(b.lm.y - cam.y));

  for (const { lm, pt } of visible) {
    const isTown = lm.kind === 'town';
    const isVault = lm.kind === 'vault';
    const isViaduct = lm.kind === 'viaduct';
    const linked = isTown && state.connectivity.linkedTowns.has(lm.id);
    const marooned = isTown && state.connectivity.maroonedTowns.has(lm.id);
    const trackLinked = isVault && state.connectivity.trackLinkedVaults.has(lm.id);
    const online = isVault && state.connectivity.onlineVaults.has(lm.id);
    const hasTag = marooned || (isVault && (online || trackLinked));

    const labelText = isVault ? (lm.shortName ?? lm.name) : lm.name;
    ctx.font = `700 15px ${FONT.ui}`;
    const boxW = ctx.measureText(labelText).width + 20 + (isTown || isVault ? 14 : 0);
    const totalH = hasTag ? 52 : 26;
    const rawY = isViaduct ? pt.y + 42 : Math.max(62, pt.y - (isVault ? 186 : 150));

    const rect = {
      x: Math.max(242, Math.min(1268 - boxW, pt.x - boxW * 0.5)),
      y: Math.max(54, Math.min(440 - totalH, rawY)),
      w: boxW,
      h: totalH,
    };

    // Push below task card or nudge clear of any already-placed label box
    for (let tries = 0; tries < 6; tries++) {
      const hit = placed.find((o) => rectsOverlap(rect, o));
      if (!hit) break;
      const below = hit.y + hit.h + 6;
      if (below + rect.h <= 442) rect.y = below;
      else rect.y = Math.max(54, hit.y - rect.h - 6);
    }
    placed.push(rect);

    const bx = rect.x, by = rect.y;
    ctx.fillStyle = 'rgba(16, 18, 22, 0.92)';
    ctx.strokeStyle = marooned ? PALETTE.maroonRed : online ? PALETTE.liveGreen : lm.isDepot ? PALETTE.amber : '#8e8474';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(bx, by, boxW, 26, 4); ctx.fill(); ctx.stroke();

    let tx = bx + 10;
    if (isTown || isVault) {
      ctx.fillStyle = marooned ? PALETTE.maroonRed : linked || online ? PALETTE.liveGreen : trackLinked ? PALETTE.routeCyan : '#8c94a0';
      ctx.beginPath(); ctx.arc(bx + 11, by + 13, 4.5, 0, Math.PI * 2); ctx.fill();
      tx += 12;
    }

    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, tx, by + 13.5);

    const cx = bx + boxW * 0.5;
    if (marooned) {
      const pulse = 0.78 + 0.22 * Math.sin(state.time * 8);
      drawTag(ctx, cx, by + 30, 'MAROONED', `rgba(218, 36, 28, ${pulse})`, '#180808', '#ffffff');
    } else if (isVault && online) {
      drawTag(ctx, cx, by + 30, 'RELAY ONLINE', '#186b3a', PALETTE.liveGreen, '#eafff0');
    } else if (isVault && trackLinked) {
      drawTag(ctx, cx, by + 30, 'FLIP BREAKER [F + E]', 'rgba(18, 52, 66, 0.94)', PALETTE.routeCyan, '#dffaff');
    }
  }
  ctx.restore();
}
