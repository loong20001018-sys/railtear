// Yellow crane-locomotive (~260px) with grabber claw, red Syndicate trains (upright & derailed), and engineer.
import { FONT, PALETTE } from '../core/config.js';
import { worldToScreen } from '../world/frontierMap.js';

function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
}

function drawSpokedWheel(ctx, x, y, r, phase) {
  ctx.fillStyle = '#1d2024'; ctx.strokeStyle = '#9aa3b0'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#d49a2a'; ctx.lineWidth = 1.8;
  for (let i = 0; i < 4; i++) {
    const a = phase + (i * Math.PI) / 4;
    ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * (r - 2), y - Math.sin(a) * (r - 2));
    ctx.lineTo(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2)); ctx.stroke();
  }
  ctx.fillStyle = '#e5edf5';
  ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
}

function drawEngineerFigure(ctx, x, y, facing, walkPhase = 0, flipping = false, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);

  const stride = Math.sin(walkPhase) * 5;
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath(); ctx.ellipse(0, 2, 12, 4.5, 0, 0, Math.PI * 2); ctx.fill();

  // Dark silhouette outer stroke for legs & arms so engineer pops at 250px thumbnail
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#0c0e12'; ctx.lineWidth = 7.2;
  ctx.beginPath(); ctx.moveTo(-2, -13); ctx.lineTo(-4 + stride, 0); ctx.moveTo(2, -13); ctx.lineTo(4 - stride, 0); ctx.stroke();
  ctx.strokeStyle = '#253140'; ctx.lineWidth = 4.2;
  ctx.beginPath(); ctx.moveTo(-2, -13); ctx.lineTo(-4 + stride, 0); ctx.moveTo(2, -13); ctx.lineTo(4 - stride, 0); ctx.stroke();

  // Coat + high-vis yellow-amber safety vest with bold dark outline
  ctx.strokeStyle = '#0c0e12'; ctx.lineWidth = 2.6;
  box(ctx, -8, -30, 16, 18, '#233142');
  ctx.fillStyle = '#ffca38';
  ctx.fillRect(-6.5, -28.5, 13, 12.5);
  ctx.fillStyle = '#fff3b8';
  ctx.fillRect(-6.5, -22, 13, 2.5);

  // Reach arm + brass wrench
  const ax = flipping ? 17 : 11, ay = flipping ? -35 : -18 - stride * 0.4;
  ctx.strokeStyle = '#0c0e12'; ctx.lineWidth = 6.2;
  ctx.beginPath(); ctx.moveTo(4, -25); ctx.lineTo(ax, ay); ctx.stroke();
  ctx.strokeStyle = '#2d3f54'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(4, -25); ctx.lineTo(ax, ay); ctx.stroke();

  ctx.strokeStyle = '#0c0e12'; ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.moveTo(ax - 1, ay); ctx.lineTo(ax + 7, ay - (flipping ? 5 : -3)); ctx.stroke();
  ctx.strokeStyle = '#f5ca52'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(ax - 1, ay); ctx.lineTo(ax + 7, ay - (flipping ? 5 : -3)); ctx.stroke();

  // Head & bright yellow hard-hat with thick dark outline
  ctx.fillStyle = '#ecc29f'; ctx.strokeStyle = '#0c0e12'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(0, -36, 5.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd43b';
  ctx.beginPath(); ctx.arc(0, -38, 7.2, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  box(ctx, -9, -38.5, 19, 3, '#ffd43b');
  ctx.restore();
}

export function drawPlayerLocomotive(ctx, loco, engineer, cam) {
  const pt = worldToScreen(loco.x, loco.y, cam);
  if (pt.x < -300 || pt.x > 1580) return;

  const facingRight = Math.cos(loco.heading) >= 0;
  const screenTilt = Math.sin(loco.heading) * 0.22 * (facingRight ? 1 : -1);

  ctx.save();
  ctx.translate(pt.x, pt.y);
  ctx.scale(facingRight ? 1 : -1, 1);
  ctx.rotate(screenTilt);

  ctx.fillStyle = 'rgba(12, 10, 8, 0.45)';
  ctx.beginPath(); ctx.ellipse(-6, 10, 134, 14, 0, 0, Math.PI * 2); ctx.fill();

  // Rear iron-stack flatbed tender
  ctx.strokeStyle = '#101215'; ctx.lineWidth = 2.5;
  box(ctx, -130, -18, 96, 15, '#252930');
  drawSpokedWheel(ctx, -110, 2, 10, loco.wheelPhase);
  drawSpokedWheel(ctx, -64, 2, 10, loco.wheelPhase);

  const bars = Math.min(12, loco.iron);
  for (let i = 0; i < bars; i++) {
    const bx = -124 + (i % 2) * 42, by = -23 - Math.floor(i / 2) * 6.5;
    ctx.strokeStyle = '#111418'; ctx.lineWidth = 1.4;
    box(ctx, bx, by, 38, 5.5, '#4c5561');
    ctx.fillStyle = '#d4dde8'; ctx.fillRect(bx + 1, by + 0.6, 36, 1.5);
  }
  ctx.fillStyle = '#1a1c20'; ctx.fillRect(-38, -12, 14, 7);

  // Main chassis & cowcatcher
  ctx.strokeStyle = '#0e1013'; ctx.lineWidth = 2.5;
  box(ctx, -26, -18, 138, 16, PALETTE.locoTrim);
  ctx.fillStyle = '#c43628';
  ctx.beginPath(); ctx.moveTo(106, -16); ctx.lineTo(132, 4); ctx.lineTo(106, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#f2b729'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(110, -10); ctx.lineTo(123, 3); ctx.moveTo(109, -2); ctx.lineTo(116, 3); ctx.stroke();

  drawSpokedWheel(ctx, -6, 1, 14, loco.wheelPhase);
  drawSpokedWheel(ctx, 30, 1, 14, loco.wheelPhase);
  drawSpokedWheel(ctx, 68, 1, 14, loco.wheelPhase);
  drawSpokedWheel(ctx, 98, 3, 10, loco.wheelPhase);
  const rodX = Math.cos(loco.wheelPhase) * 6, rodY = Math.sin(loco.wheelPhase) * 6;
  ctx.strokeStyle = '#cfd8e3'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-6 + rodX, 1 + rodY); ctx.lineTo(68 + rodX, 1 + rodY); ctx.stroke();

  // Yellow boiler body
  const boilerGrad = ctx.createLinearGradient(0, -64, 0, -16);
  boilerGrad.addColorStop(0, '#ffd452');
  boilerGrad.addColorStop(0.55, PALETTE.locoYellow);
  boilerGrad.addColorStop(1, PALETTE.locoShade);
  ctx.fillStyle = boilerGrad; ctx.strokeStyle = '#14161a'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.roundRect(14, -58, 94, 41, [6, 10, 3, 3]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#23262c';
  ctx.fillRect(14, -34, 94, 8); ctx.fillRect(46, -58, 6, 41); ctx.fillRect(78, -58, 6, 41);

  box(ctx, 82, -88, 18, 32, '#1f2228');
  box(ctx, 78, -92, 26, 7, '#393e47');

  // Headlamp cone
  const cone = ctx.createLinearGradient(108, -42, 215, -42);
  cone.addColorStop(0, 'rgba(255, 232, 150, 0.52)');
  cone.addColorStop(1, 'rgba(255, 232, 150, 0)');
  ctx.fillStyle = cone;
  ctx.beginPath(); ctx.moveTo(108, -48); ctx.lineTo(215, -74); ctx.lineTo(215, -6); ctx.lineTo(108, -36); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3b8'; ctx.beginPath(); ctx.arc(109, -42, 5.5, 0, Math.PI * 2); ctx.fill();

  // Cab & rear catwalk with bold visible engineer
  box(ctx, -24, -78, 44, 60, boilerGrad);
  box(ctx, -30, -83, 56, 8, '#23262c');
  box(ctx, -8, -68, 22, 18, '#ffdf85');

  if (!engineer.onFoot) {
    ctx.strokeStyle = '#16181c'; ctx.lineWidth = 2.6;
    ctx.strokeRect(-42, -46, 20, 28);
    drawEngineerFigure(ctx, -32, -20, 1, 0, false, 1.18);
  }

  // Compact articulated hydraulic crane arm + grabber claw gripping lifted rail
  ctx.save();
  ctx.translate(14, -78);
  ctx.strokeStyle = '#101215'; ctx.lineWidth = 2.2;
  box(ctx, -14, -10, 28, 12, '#2b2f38');

  const swing = loco.crane.mode === 'idle' ? -0.45 : loco.crane.swingAngle;
  const b1x = Math.cos(swing - 0.62) * 54;
  const b1y = Math.sin(swing - 0.62) * 54 - 20;
  const b2x = b1x + Math.cos(swing + 0.14) * 50;
  const b2y = b1y + Math.sin(swing + 0.14) * 34 + 10;

  ctx.lineCap = 'round';
  ctx.strokeStyle = '#14161a'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(b1x, b1y); ctx.lineTo(b2x, b2y); ctx.stroke();
  ctx.strokeStyle = PALETTE.locoYellow; ctx.lineWidth = 8.5;
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(b1x, b1y); ctx.lineTo(b2x, b2y); ctx.stroke();

  ctx.strokeStyle = '#cfd8e3'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(10, -4); ctx.lineTo(b1x * 0.55, b1y * 0.55); ctx.stroke();
  ctx.fillStyle = '#23262c';
  ctx.beginPath(); ctx.arc(b1x, b1y, 5.5, 0, Math.PI * 2); ctx.arc(b2x, b2y, 4.5, 0, Math.PI * 2); ctx.fill();

  const hookY = b2y + 20;
  ctx.strokeStyle = '#1d2026'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(b2x, b2y); ctx.lineTo(b2x, hookY); ctx.stroke();

  if (loco.crane.carryingRail) {
    ctx.save();
    ctx.translate(b2x, hookY + 6);
    ctx.rotate(-0.12);
    // Lifted steel rail section + wooden ties
    ctx.fillStyle = PALETTE.tieWood;
    for (let tx = -32; tx <= 32; tx += 16) ctx.fillRect(tx - 3, -5, 6, 12);
    ctx.strokeStyle = '#0c0e11'; ctx.lineWidth = 1.6;
    box(ctx, -46, -5, 92, 8.5, PALETTE.railSteel);
    ctx.fillStyle = '#e6effa'; ctx.fillRect(-45, -4.5, 90, 2.8);
    // Yellow/dark articulated hydraulic claw jaws visibly clamping the lifted rail
    ctx.strokeStyle = '#0e1014'; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, -12); ctx.lineTo(-12, -2); ctx.lineTo(-9, 8);
    ctx.moveTo(0, -12); ctx.lineTo(12, -2); ctx.lineTo(9, 8);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.locoYellow; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -12); ctx.lineTo(-12, -2); ctx.lineTo(-9, 8);
    ctx.moveTo(0, -12); ctx.lineTo(12, -2); ctx.lineTo(9, 8);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

export function drawEngineerOnFoot(ctx, engineer, cam) {
  if (!engineer.onFoot) return;
  const pt = worldToScreen(engineer.x, engineer.y, cam);
  drawEngineerFigure(ctx, pt.x, pt.y, engineer.facing, engineer.walkPhase, engineer.actionTimer > 0, 1.35);

  ctx.save();
  ctx.font = `800 13px ${FONT.ui}`;
  ctx.textAlign = 'center';
  const msg = engineer.actionTimer > 0
    ? engineer.actionLabel
    : engineer.nearVaultId ? '[E] FLIP BREAKER' : engineer.canBoard ? '[F] BOARD LOCO' : 'ENGINEER';
  const w = ctx.measureText(msg).width + 16;
  ctx.fillStyle = 'rgba(17, 19, 23, 0.92)';
  ctx.strokeStyle = engineer.actionTimer > 0 ? PALETTE.liveGreen : PALETTE.amber;
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.roundRect(pt.x - w * 0.5, pt.y - 84, w, 22, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = PALETTE.text; ctx.textBaseline = 'middle';
  ctx.fillText(msg, pt.x, pt.y - 73);
  ctx.restore();
}

export function drawSyndicateTrain(ctx, train, cam) {
  const pt = worldToScreen(train.x, train.y, cam);
  if (pt.x < -280 || pt.x > 1560) return;

  const derailed = train.state === 'derailed';
  const facingRight = Math.cos(train.heading) >= 0;

  ctx.save();
  ctx.translate(pt.x, pt.y);
  if (!derailed) ctx.scale(facingRight ? 1 : -1, 1);

  if (derailed) {
    ctx.fillStyle = 'rgba(15, 8, 6, 0.52)';
    ctx.beginPath(); ctx.ellipse(0, 12, 118, 18, 0, 0, Math.PI * 2); ctx.fill();

    const glow = ctx.createRadialGradient(26, -6, 6, 26, -6, 86);
    glow.addColorStop(0, 'rgba(255, 210, 90, 0.85)');
    glow.addColorStop(0.45, 'rgba(255, 112, 24, 0.45)');
    glow.addColorStop(1, 'rgba(255, 80, 10, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(26, -6, 86, 0, Math.PI * 2); ctx.fill();

    // Tilted trailing boxcar
    ctx.save();
    ctx.translate(-56, -8); ctx.rotate(-0.26);
    ctx.strokeStyle = '#120a0a'; ctx.lineWidth = 2.6;
    box(ctx, -48, -42, 94, 38, '#7e1c14');
    ctx.fillStyle = '#232429'; ctx.fillRect(-48, -22, 94, 8);
    ctx.strokeStyle = '#f0d7b4'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-26, -36); ctx.lineTo(-14, -24); ctx.lineTo(-26, -12); ctx.stroke();
    drawSpokedWheel(ctx, -28, 2, 9, 0.3); drawSpokedWheel(ctx, 24, 2, 9, 1.1);
    ctx.restore();

    // Nose-down tilted crimson locomotive
    ctx.save();
    ctx.translate(32, -2); ctx.rotate(0.36);
    ctx.fillStyle = PALETTE.syndicateRed; ctx.strokeStyle = '#120a0a'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.roundRect(-48, -50, 102, 42, [4, 12, 3, 3]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1c1d22'; ctx.fillRect(-48, -24, 102, 10); ctx.fillRect(28, -44, 20, 14);
    ctx.fillStyle = '#ff6b4a'; ctx.fillRect(32, -40, 14, 6);
    box(ctx, -44, -64, 34, 16, '#a32218');
    drawSpokedWheel(ctx, -26, 0, 11, 0.8); drawSpokedWheel(ctx, 8, 0, 11, 1.7); drawSpokedWheel(ctx, 38, 0, 10, 2.4);
    ctx.restore();

    // Upturned bent steel rail
    ctx.strokeStyle = '#272b30'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-16, 12); ctx.lineTo(18, -32); ctx.stroke();
    ctx.strokeStyle = '#dce6f2'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-16, 10); ctx.lineTo(18, -34); ctx.stroke();

    ctx.font = `800 14px ${FONT.ui}`;
    const label = 'SYNDICATE DERAILED', w = ctx.measureText(label).width + 16;
    ctx.fillStyle = 'rgba(18, 12, 10, 0.90)'; ctx.strokeStyle = PALETTE.sparkGold; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-w * 0.5, -86, w, 24, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd06b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, -74);
  } else {
    ctx.fillStyle = 'rgba(12, 10, 8, 0.42)';
    ctx.beginPath(); ctx.ellipse(-10, 9, 108, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#120a0a'; ctx.lineWidth = 2.4;
    box(ctx, -114, -46, 78, 36, '#8c1f16');
    ctx.fillStyle = '#1f2126'; ctx.fillRect(-114, -26, 78, 8);
    drawSpokedWheel(ctx, -96, 1, 9, train.wheelPhase); drawSpokedWheel(ctx, -54, 1, 9, train.wheelPhase);

    ctx.fillStyle = PALETTE.syndicateRed;
    ctx.beginPath(); ctx.roundRect(-30, -56, 106, 46, [4, 14, 3, 3]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#202228'; ctx.fillRect(-30, -26, 106, 10);
    ctx.fillStyle = '#ff7252'; ctx.fillRect(46, -48, 20, 9);
    const beam = ctx.createLinearGradient(76, -34, 170, -34);
    beam.addColorStop(0, 'rgba(255, 68, 48, 0.52)'); beam.addColorStop(1, 'rgba(255, 68, 48, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(76, -40); ctx.lineTo(170, -64); ctx.lineTo(170, -4); ctx.lineTo(76, -28); ctx.closePath(); ctx.fill();
    drawSpokedWheel(ctx, -12, 1, 12, train.wheelPhase); drawSpokedWheel(ctx, 20, 1, 12, train.wheelPhase); drawSpokedWheel(ctx, 52, 1, 12, train.wheelPhase);
  }
  ctx.restore();
}
