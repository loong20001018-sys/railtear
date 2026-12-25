// 1280x480 panoramic world renderer: sky, mesas, polygonal crust, tapered strata chasms, thick rails, route.
import { PALETTE, VIEW } from '../core/config.js';
import { CHASMS, LANDMARKS, REGION_BY_ID, VIADUCTS } from '../data/frontierData.js';
import { worldToScreen } from '../world/frontierMap.js';
import { drawLandmarkBody, drawLandmarkLabels, drawViaductStructure } from './landmarks.js';
import { drawEngineerOnFoot, drawPlayerLocomotive, drawSyndicateTrain } from './trains.js';
import { drawParticles } from './particles.js';

function drawSkyAndMesas(ctx, state) {
  const pal = state.currentRegion.palette;
  const h = VIEW.horizonY;

  const sky = ctx.createLinearGradient(0, 0, 0, h + 18);
  sky.addColorStop(0, pal.skyTop);
  sky.addColorStop(0.55, pal.skyMid);
  sky.addColorStop(1, pal.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, h + 18);

  const sunX = 870 - ((state.cam.x * 0.04) % 260);
  const sunY = h - 46;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 155);
  halo.addColorStop(0, pal.sun);
  halo.addColorStop(0.28, 'rgba(255, 220, 145, 0.55)');
  halo.addColorStop(1, 'rgba(255, 190, 100, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(sunX, sunY, 155, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = pal.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 26, 0, Math.PI * 2); ctx.fill();

  const drawLayer = (mesas, parallax, color, yOff) => {
    const off = (state.cam.x * parallax) % 2400;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, h + yOff);
    for (const m of mesas) {
      const mx = ((m.x - off) % 2400 + 2400) % 2400 - 300;
      if (mx > VIEW.width + 240 || mx + m.w < -240) continue;
      ctx.lineTo(mx, h + yOff);
      ctx.lineTo(mx + m.w * 0.2, h - m.h + yOff * 0.5);
      ctx.lineTo(mx + m.w * (m.flatTop ? 0.78 : 0.52), h - m.h * (m.flatTop ? 1 : 1.14) + yOff * 0.5);
      ctx.lineTo(mx + m.w, h + yOff);
    }
    ctx.lineTo(VIEW.width, h + yOff);
    ctx.closePath();
    ctx.fill();
  };
  drawLayer(state.terrain.farMesas, 0.12, pal.mesaFar, 4);
  drawLayer(state.terrain.nearMesas, 0.25, pal.mesaNear, 8);
}

function drawTaperedChasm(ctx, ch, pal, cam) {
  const pt = worldToScreen(ch.x, ch.y, cam);
  if (pt.x < -300 || pt.x > VIEW.width + 300) return;

  const h = VIEW.horizonY;
  const bot = VIEW.height + 20;
  const half = ch.width * 0.5;
  const topHalf = half * 0.28;
  const botHalf = half * 1.15;
  const topCx = pt.x - ch.tilt * 95;
  const botCx = pt.x + ch.tilt * 135;

  const fillBand = (wMul, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(topCx - topHalf * wMul, h);
    ctx.lineTo(topCx + topHalf * wMul, h);
    ctx.lineTo(botCx + botHalf * wMul, bot);
    ctx.lineTo(botCx - botHalf * wMul, bot);
    ctx.closePath();
    ctx.fill();
  };

  ctx.save();
  // 3 stepped mesa rim / strata bands tapering toward horizon (never a flat dark void)
  fillBand(1.34, pal.patchB);
  fillBand(1.18, pal.mesaFar);
  fillBand(1.04, pal.mesaNear);

  // Inner gorge gradient blending top seamlessly into ground haze
  const gorgeGrad = ctx.createLinearGradient(0, h, 0, bot);
  gorgeGrad.addColorStop(0, pal.groundTop);
  gorgeGrad.addColorStop(0.24, pal.mesaNear);
  gorgeGrad.addColorStop(0.62, '#3a241b');
  gorgeGrad.addColorStop(1, '#221511');
  fillBand(0.86, gorgeGrad);

  // Crisp sunlit rim highlight lines along stepped canyon ledges
  ctx.strokeStyle = pal.patchA;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(topCx - topHalf * 1.32, h + 2); ctx.lineTo(botCx - botHalf * 1.32, bot);
  ctx.moveTo(topCx + topHalf * 1.32, h + 2); ctx.lineTo(botCx + botHalf * 1.32, bot);
  ctx.stroke();

  // Horizontal strata ribs across lower walls
  ctx.strokeStyle = 'rgba(218, 178, 130, 0.22)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 4; i++) {
    const f = 0.25 + i * 0.16;
    const y = h + (bot - h) * f;
    const cx = topCx + (botCx - topCx) * f;
    const hw = topHalf + (botHalf - topHalf) * f;
    ctx.beginPath();
    ctx.moveTo(cx - hw * 1.24, y); ctx.lineTo(cx - hw * 0.84, y + 6);
    ctx.moveTo(cx + hw * 1.24, y); ctx.lineTo(cx + hw * 0.84, y + 6);
    ctx.stroke();
  }

  // Soft horizon atmospheric haze blending gorge top into steppe
  const topFade = ctx.createLinearGradient(0, h, 0, h + 68);
  topFade.addColorStop(0, pal.groundTop);
  topFade.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topFade;
  ctx.fillRect(Math.min(topCx, botCx) - botHalf * 1.4, h, botHalf * 2.8 + Math.abs(botCx - topCx), 68);
  ctx.restore();
}

function drawSteppeGround(ctx, state, cam) {
  const pal = state.currentRegion.palette;
  const h = VIEW.horizonY;
  const gGrad = ctx.createLinearGradient(0, h, 0, VIEW.height);
  gGrad.addColorStop(0, pal.groundTop);
  gGrad.addColorStop(1, pal.groundBot);
  ctx.fillStyle = gGrad;
  ctx.fillRect(0, h, VIEW.width, VIEW.height - h);

  // Angular polygonal crust plates (replaces ellipse stains)
  for (const p of state.terrain.plates) {
    const pt = worldToScreen(p.x, p.y, cam);
    if (pt.x < -170 || pt.x > VIEW.width + 170 || pt.y < h - 8 || pt.y > VIEW.height + 50) continue;
    const rp = REGION_BY_ID[p.region].palette;
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = p.tone === 'A' ? rp.patchA : rp.patchB;
    ctx.beginPath();
    p.verts.forEach(([vx, vy], i) => (i === 0 ? ctx.moveTo(pt.x + vx, pt.y + vy) : ctx.lineTo(pt.x + vx, pt.y + vy)));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rp.mesaNear;
    ctx.globalAlpha = 0.16;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  // Wind-blown horizontal dust striations
  ctx.save();
  ctx.lineWidth = 2;
  for (const st of state.terrain.striations) {
    const pt = worldToScreen(st.x, st.y, cam);
    if (pt.x < -140 || pt.x > VIEW.width + 140 || pt.y < h + 6 || pt.y > VIEW.height) continue;
    ctx.strokeStyle = REGION_BY_ID[st.region].palette.patchA;
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.moveTo(pt.x - st.len * 0.5, pt.y);
    ctx.lineTo(pt.x + st.len * 0.5, pt.y - 2);
    ctx.stroke();
  }
  ctx.restore();

  // Rock outcrops & scattered scrap timber-tie clusters
  for (const pr of state.terrain.props) {
    const pt = worldToScreen(pr.x, pr.y, cam);
    if (pt.x < -80 || pt.x > VIEW.width + 80 || pt.y < h + 8 || pt.y > VIEW.height + 20) continue;
    const rp = REGION_BY_ID[pr.region].palette;
    const s = pr.scale;
    ctx.save();
    ctx.translate(pt.x, pt.y);
    if (pr.kind === 'rocks') {
      ctx.fillStyle = 'rgba(14,10,8,0.28)';
      ctx.beginPath(); ctx.ellipse(2, 4 * s, 20 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = rp.mesaNear;
      ctx.strokeStyle = '#1b1410';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-18 * s, 4 * s); ctx.lineTo(-10 * s, -9 * s); ctx.lineTo(2 * s, -12 * s);
      ctx.lineTo(14 * s, -5 * s); ctx.lineTo(19 * s, 4 * s); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = rp.patchA;
      ctx.beginPath();
      ctx.moveTo(-10 * s, -9 * s); ctx.lineTo(2 * s, -12 * s); ctx.lineTo(1 * s, 2 * s); ctx.lineTo(-9 * s, 2 * s);
      ctx.closePath(); ctx.fill();
    } else {
      // Scattered weathered rail ties & iron spike scrap
      for (const [ox, oy, ang] of [[-12, 0, 0.22], [8, 5, -0.35], [-2, -6, 0.08]]) {
        ctx.save();
        ctx.translate(ox * s, oy * s);
        ctx.rotate(ang);
        ctx.fillStyle = PALETTE.tieWood;
        ctx.strokeStyle = '#19130f';
        ctx.lineWidth = 1.3;
        ctx.fillRect(-13 * s, -3 * s, 26 * s, 6 * s);
        ctx.strokeRect(-13 * s, -3 * s, 26 * s, 6 * s);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // Horizon atmospheric haze band
  const haze = ctx.createLinearGradient(0, h - 10, 0, h + 46);
  haze.addColorStop(0, 'rgba(255, 224, 168, 0.28)');
  haze.addColorStop(1, 'rgba(255, 224, 168, 0)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, h - 10, VIEW.width, 56);

  // Tapered canyon chasms under the 3 chokepoint viaducts
  for (const ch of CHASMS) drawTaperedChasm(ctx, ch, pal, cam);
}

function drawTrackSegment(ctx, ax, ay, bx, by, opts = {}) {
  const dx = bx - ax, dy = by - ay;
  const len = Math.hypot(dx, dy);
  if (len < 2) return;
  const nx = -dy / len, ny = dx / len;

  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(28, 22, 18, 0.35)';
  ctx.lineWidth = 30;
  ctx.beginPath(); ctx.moveTo(ax, ay + 2); ctx.lineTo(bx, by + 2); ctx.stroke();

  ctx.strokeStyle = opts.severed ? '#8a7a6c' : '#d2c0a1';
  ctx.lineWidth = 24;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();

  ctx.strokeStyle = PALETTE.tieWood;
  ctx.lineWidth = 5;
  ctx.lineCap = 'butt';
  const count = Math.max(2, Math.floor(len / 14));
  ctx.beginPath();
  for (let i = 0; i <= count; i++) {
    const t = i / count, tx = ax + dx * t, ty = ay + dy * t;
    ctx.moveTo(tx - nx * 11, ty - ny * 11);
    ctx.lineTo(tx + nx * 11, ty + ny * 11);
  }
  ctx.stroke();

  for (const side of [-1, 1]) {
    const ox = nx * 6.5 * side, oy = ny * 6.5 * side;
    ctx.strokeStyle = PALETTE.railSteel;
    ctx.lineWidth = 5.2;
    ctx.beginPath(); ctx.moveTo(ax + ox, ay + oy); ctx.lineTo(bx + ox, by + oy); ctx.stroke();
    ctx.strokeStyle = opts.isRipTarget ? '#ff8547' : opts.severed ? '#996c66' : PALETTE.railTop;
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(ax + ox, ay + oy - 1.2); ctx.lineTo(bx + ox, by + oy - 1.2); ctx.stroke();
  }

  if (opts.isRipTarget) {
    ctx.strokeStyle = 'rgba(255, 130, 50, 0.55)';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawTornGap(ctx, gap, cam) {
  const pa = worldToScreen(gap.ax, gap.ay, cam);
  const pb = worldToScreen(gap.bx, gap.by, cam);
  if (Math.max(pa.x, pb.x) < -120 || Math.min(pa.x, pb.x) > VIEW.width + 120) return;
  const dx = pb.x - pa.x, dy = pb.y - pa.y, len = Math.hypot(dx, dy);
  if (len < 10) return;
  const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;

  ctx.save();
  ctx.strokeStyle = 'rgba(42, 27, 20, 0.65)';
  ctx.lineWidth = 22;
  ctx.setLineDash([12, 10]);
  ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
  ctx.setLineDash([]);

  for (const [endX, endY, dir] of [[pa.x, pa.y, 1], [pb.x, pb.y, -1]]) {
    const stub = Math.min(34, len * 0.24);
    for (const side of [-1, 1]) {
      const sx = endX + nx * 6.5 * side, sy = endY + ny * 6.5 * side;
      const ex = sx + ux * dir * stub + nx * side * 3, ey = sy + uy * dir * stub - 7;
      ctx.strokeStyle = PALETTE.railSteel; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = '#ff9d5c'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(sx, sy - 1); ctx.lineTo(ex, ey - 1); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawRouteAndLayPreview(ctx, state, cam) {
  if (state.routePreview.length >= 2) {
    const p0 = worldToScreen(state.routePreview[0].x, state.routePreview[0].y, cam);
    const p1 = worldToScreen(state.routePreview[1].x, state.routePreview[1].y, cam);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.setLineDash([18, 12]);
    ctx.lineDashOffset = -state.time * 42;
    ctx.strokeStyle = 'rgba(53, 232, 255, 0.28)'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
    ctx.strokeStyle = PALETTE.routeCyan; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
    ctx.setLineDash([]);

    const dx = p1.x - p0.x, dy = p1.y - p0.y, len = Math.hypot(dx, dy);
    if (len > 70) {
      const ang = Math.atan2(dy, dx);
      ctx.strokeStyle = '#d9fcff'; ctx.lineWidth = 3;
      for (let d = 55; d < len - 35; d += 95) {
        ctx.save();
        ctx.translate(p0.x + (dx / len) * d, p0.y + (dy / len) * d);
        ctx.rotate(ang);
        ctx.beginPath(); ctx.moveTo(-7, -7); ctx.lineTo(5, 0); ctx.lineTo(-7, 7); ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  if (state.layPreview && !state.engineer.onFoot && state.loco.iron > 0) {
    const pa = worldToScreen(state.layPreview.fromX, state.layPreview.fromY, cam);
    const pb = worldToScreen(state.layPreview.toX, state.layPreview.toY, cam);
    const col = state.layPreview.snapped ? PALETTE.liveGreen : PALETTE.routeCyan;
    ctx.save();
    ctx.strokeStyle = col; ctx.lineWidth = 4.5; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(pb.x, pb.y, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

export function drawWorldView(ctx, state) {
  const shakeX = state.screenShake > 0 ? Math.sin(state.time * 62) * state.screenShake : 0;
  const shakeY = state.screenShake > 0 ? Math.cos(state.time * 54) * state.screenShake * 0.6 : 0;
  const cam = { x: state.cam.x + shakeX, y: state.cam.y + shakeY };

  drawSkyAndMesas(ctx, state);
  drawSteppeGround(ctx, state, cam);

  for (const v of VIADUCTS) drawViaductStructure(ctx, v, cam);
  for (const gap of state.graph.tornGaps) drawTornGap(ctx, gap, cam);

  const ripId = state.ripCandidate?.edge?.id ?? null;
  for (const edge of state.graph.edges.values()) {
    const na = state.graph.nodes.get(edge.a);
    const nb = state.graph.nodes.get(edge.b);
    const pa = worldToScreen(na.x, na.y, cam);
    const pb = worldToScreen(nb.x, nb.y, cam);
    if (Math.max(pa.x, pb.x) < -120 || Math.min(pa.x, pb.x) > VIEW.width + 120) continue;
    if (Math.max(pa.y, pb.y) < VIEW.horizonY - 20 || Math.min(pa.y, pb.y) > VIEW.height + 60) continue;
    drawTrackSegment(ctx, pa.x, pa.y, pb.x, pb.y, {
      severed: state.connectivity.severedEdges.has(edge.id),
      isRipTarget: edge.id === ripId && !state.engineer.onFoot,
    });
  }

  drawRouteAndLayPreview(ctx, state, cam);

  // Depth-sorted silhouettes & trains
  const drawables = [];
  for (const lm of LANDMARKS) drawables.push({ y: lm.y - 4, draw: () => drawLandmarkBody(ctx, lm, state, cam) });
  for (const tr of state.syndicate) drawables.push({ y: tr.y + 4, draw: () => drawSyndicateTrain(ctx, tr, cam) });
  drawables.push({ y: state.loco.y + 8, draw: () => drawPlayerLocomotive(ctx, state.loco, state.engineer, cam) });
  if (state.engineer.onFoot) drawables.push({ y: state.engineer.y + 12, draw: () => drawEngineerOnFoot(ctx, state.engineer, cam) });
  drawables.sort((a, b) => a.y - b.y);
  for (const item of drawables) item.draw();

  // Foreground particles, then crisp collision-free diegetic labels on top of trains
  drawParticles(ctx, state.particles, cam);
  drawLandmarkLabels(ctx, state, cam);
}
