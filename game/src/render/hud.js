// High-contrast industrial HUD: telemetry bar, task card, controls strip, in-world start banner, help/pause/end overlays.
import { FONT, LOCO, PALETTE, SCREEN, SYNDICATE, TASK_CARD_RECT, VIEW } from '../core/config.js';
import { contractProgressText, getActiveContract } from '../sim/contracts.js';
import { drawExpandedMap, drawMapInset } from './schematicMap.js';

function panel(ctx, x, y, w, h, fill, stroke, r = 6, lw = 2) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
}

function drawButton(ctx, rect, label, active = false, accent = PALETTE.panelBorder) {
  panel(ctx, rect.x, rect.y, rect.w, rect.h, active ? '#3a2e18' : '#1b2029', active ? PALETTE.amber : accent, 4, 1.6);
  ctx.font = `700 13px ${FONT.ui}`;
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w * 0.5, rect.y + rect.h * 0.5 + 0.5);
}

function drawTopBar(ctx, state, buttons) {
  ctx.save();
  ctx.fillStyle = PALETTE.panelBg;
  ctx.fillRect(0, 0, VIEW.width, 44);
  ctx.strokeStyle = PALETTE.panelBorder;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 44); ctx.lineTo(VIEW.width, 44); ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = `800 15px ${FONT.ui}`;
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText(`IRON ${state.loco.iron}/${LOCO.maxIron}`, 14, 22);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i < Math.ceil((state.loco.iron / LOCO.maxIron) * 8) ? PALETTE.locoYellow : '#2b303a';
    ctx.fillRect(114 + i * 11, 14, 8, 16);
  }

  const linked = state.connectivity.linkedTowns.size;
  const marooned = state.connectivity.maroonedTowns.size;
  ctx.fillStyle = PALETTE.liveGreen;
  ctx.fillText(`TOWNS ${linked}/6`, 220, 22);
  if (marooned > 0) {
    ctx.fillStyle = PALETTE.maroonRed;
    ctx.fillText(`(${marooned} MAROONED)`, 318, 22);
  }

  const vaults = state.connectivity.onlineVaults.size;
  ctx.fillStyle = vaults > 0 ? PALETTE.liveGreen : PALETTE.routeCyan;
  ctx.fillText(`VAULTS ${vaults}/5`, 458, 22);

  const bountyPct = Math.max(0, Math.min(1, state.bounty / SYNDICATE.maxBounty));
  ctx.fillStyle = bountyPct > 0.65 ? PALETTE.maroonRed : PALETTE.text;
  ctx.fillText('BOUNTY', 566, 22);
  ctx.fillStyle = '#252a33';
  ctx.fillRect(634, 14, 118, 16);
  ctx.fillStyle = bountyPct > 0.65 ? PALETTE.maroonRed : '#e3772b';
  ctx.fillRect(634, 14, Math.round(118 * bountyPct), 16);
  ctx.strokeStyle = '#6c7380';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(634, 14, 118, 16);

  ctx.fillStyle = state.currentRegion.palette.mapStroke;
  ctx.font = `700 14px ${FONT.ui}`;
  ctx.fillText(state.currentRegion.name.toUpperCase(), 768, 22);

  ctx.fillStyle = PALETTE.text;
  ctx.font = `800 15px ${FONT.mono}`;
  ctx.fillText(`SCR ${String(state.score).padStart(4, '0')}`, 944, 22);

  const btnMap = { id: 'toggle_map', x: 1038, y: 9, w: 72, h: 26 };
  const btnHelp = { id: 'toggle_help', x: 1118, y: 9, w: 72, h: 26 };
  const btnMute = { id: 'toggle_mute', x: 1198, y: 9, w: 70, h: 26 };
  drawButton(ctx, btnMap, 'MAP [M]', state.mapOpen);
  drawButton(ctx, btnHelp, 'HELP [H]', state.screen === SCREEN.HELP);
  drawButton(ctx, btnMute, state.muted ? 'MUTE' : 'SFX [N]', !state.muted);
  buttons.push(btnMap, btnHelp, btnMute);
  ctx.restore();
}

function drawTaskCard(ctx, state) {
  const active = getActiveContract(state.contracts);
  if (!active) return;
  const r = TASK_CARD_RECT;
  const done = active.done;

  ctx.save();
  panel(ctx, r.x, r.y, r.w, r.h, PALETTE.panelBg, done ? PALETTE.liveGreen : PALETTE.panelBorder, 6, 2.2);

  ctx.font = `800 13px ${FONT.ui}`;
  ctx.fillStyle = done ? PALETTE.liveGreen : PALETTE.amber;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`CONTRACT ${state.contracts.completedCount}/12`, r.x + 12, r.y + 10);

  const pw = done ? 86 : 64;
  panel(ctx, r.x + r.w - pw - 10, r.y + 7, pw, 20, done ? '#166e38' : '#3a2c14', done ? PALETTE.liveGreen : PALETTE.amber, 3, 1.5);
  ctx.fillStyle = done ? '#e5fff0' : PALETTE.amber;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(done ? 'COMPLETE' : 'ACTIVE', r.x + r.w - pw * 0.5 - 10, r.y + 17.5);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `800 16px ${FONT.ui}`;
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(active.title, r.x + 12, r.y + 33);

  ctx.font = `700 13px ${FONT.ui}`;
  ctx.fillStyle = done ? PALETTE.liveGreen : PALETTE.routeCyan;
  ctx.fillText(contractProgressText(active, state), r.x + 12, r.y + 62);
  ctx.restore();
}

function drawControlsStrip(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 17, 21, 0.90)';
  ctx.fillRect(0, VIEW.height - 30, VIEW.width, 30);
  ctx.strokeStyle = '#3d434f';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, VIEW.height - 30); ctx.lineTo(VIEW.width, VIEW.height - 30); ctx.stroke();

  const text = state.engineer.onFoot
    ? 'ON FOOT:  [WASD] Walk Steppe   ·   [E / Space] Flip Vault Breaker   ·   [F] Board Locomotive   ·   [M] Full Map   ·   [H] Help'
    : 'CAB CONTROLS:  [W/S] Throttle / Brake   ·   [A/D] Branch / Aim   ·   [Q] Rip Rear Rail (+Iron)   ·   [E] Lay Rail Ahead (-Iron)   ·   [F] Dismount   ·   [M] Map';
  ctx.font = `700 13px ${FONT.ui}`;
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, VIEW.width * 0.5, VIEW.height - 14.5);
  ctx.restore();
}

function drawNoticeBanner(ctx, state) {
  if (state.noticeTimer <= 0 || !state.notice) return;
  ctx.save();
  ctx.font = `800 15px ${FONT.ui}`;
  const tw = ctx.measureText(state.notice).width + 28;
  panel(ctx, (VIEW.width - tw) * 0.5, 56, tw, 30, 'rgba(18, 20, 26, 0.94)', state.notice.includes('MAROONED') ? PALETTE.maroonRed : PALETTE.amber, 5, 2);
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.notice, VIEW.width * 0.5, 71.5);
  ctx.restore();
}

function drawStartBanner(ctx, buttons) {
  ctx.save();
  const w = 680, h = 196, x = (VIEW.width - w) * 0.5, y = 128;
  panel(ctx, x, y, w, h, 'rgba(15, 17, 22, 0.88)', PALETTE.locoYellow, 8, 3);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 46px ${FONT.ui}`;
  ctx.fillStyle = PALETTE.locoYellow;
  ctx.fillText('RAILTEAR', VIEW.width * 0.5, y + 48);

  ctx.font = `700 16px ${FONT.ui}`;
  ctx.fillStyle = PALETTE.text;
  ctx.fillText('Rip live rail behind your crane-loco · Lay frontier track · Derail Syndicate chasers', VIEW.width * 0.5, y + 92);

  ctx.font = `700 14px ${FONT.ui}`;
  ctx.fillStyle = PALETTE.routeCyan;
  ctx.fillText('4 Regions  ·  14 Landmarks  ·  12 Contracts  ·  6 Supply Towns  ·  5 Relay Vaults', VIEW.width * 0.5, y + 118);

  const startBtn = { id: 'start_game', x: VIEW.width * 0.5 - 125, y: y + 138, w: 250, h: 42 };
  panel(ctx, startBtn.x, startBtn.y, startBtn.w, startBtn.h, PALETTE.locoYellow, '#14161a', 6, 2);
  ctx.font = `900 17px ${FONT.ui}`;
  ctx.fillStyle = '#14161a';
  ctx.fillText('PLAY FRONTIER [ENTER]', VIEW.width * 0.5, startBtn.y + 22);
  buttons.push(startBtn);
  ctx.restore();
}

function drawHelpOverlay(ctx, buttons) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 12, 16, 0.78)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const w = 740, h = 336, x = (VIEW.width - w) * 0.5, y = (VIEW.height - h) * 0.5;
  panel(ctx, x, y, w, h, PALETTE.panelBgSolid, PALETTE.panelBorder, 8, 2.5);

  ctx.font = `800 22px ${FONT.ui}`;
  ctx.fillStyle = PALETTE.locoYellow;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('RAILTEAR — FIELD MANUAL', x + 24, y + 20);

  const lines = [
    '• RIP LIVE RAIL [Q]: Crane tears a rear rail segment into your iron stack. Severing the last',
    '  route to a supply town MAROONS it (cold smokestacks, red flare, rising Syndicate bounty).',
    '• LAY FRONTIER TRACK [E]: Aim with Mouse or [A/D] and spend 1 iron to lay new rail ahead.',
    '• DERAIL SYNDICATE: Two red chase trains hunt you on the rail graph. Tear track ahead of',
    '  their charge so they plunge into the gap and derail for +300 score and bounty relief.',
    '• RELAY VAULTS [F + E]: Lay live Depot rail to a Vault, press [F] to dismount on foot,',
    '  walk to the brass switchgear box, and press [E] to throw the breaker and light the vault.',
    '• WINNING: Bring all 5 Relay Vaults online (or 4 vaults + 9 contracts) before Bounty hits 100%.',
  ];
  ctx.font = `600 15px ${FONT.ui}`;
  ctx.fillStyle = PALETTE.text;
  lines.forEach((ln, i) => ctx.fillText(ln, x + 24, y + 64 + i * 27));

  const closeBtn = { id: 'toggle_help', x: x + w - 150, y: y + h - 50, w: 126, h: 34 };
  drawButton(ctx, closeBtn, 'RESUME [H]', true);
  buttons.push(closeBtn);
  ctx.restore();
}

function drawPauseOverlay(ctx, buttons) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 12, 16, 0.70)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const w = 380, h = 156, x = (VIEW.width - w) * 0.5, y = (VIEW.height - h) * 0.5;
  panel(ctx, x, y, w, h, PALETTE.panelBgSolid, PALETTE.panelBorder, 8, 2.5);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 28px ${FONT.ui}`;
  ctx.fillStyle = PALETTE.locoYellow;
  ctx.fillText('PAUSED', VIEW.width * 0.5, y + 48);
  const resumeBtn = { id: 'toggle_pause', x: VIEW.width * 0.5 - 88, y: y + 92, w: 176, h: 38 };
  drawButton(ctx, resumeBtn, 'RESUME [P]', true);
  buttons.push(resumeBtn);
  ctx.restore();
}

function drawEndingScreen(ctx, state, buttons) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 12, 16, 0.82)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const w = 640, h = 320, x = (VIEW.width - w) * 0.5, y = (VIEW.height - h) * 0.5;
  panel(ctx, x, y, w, h, PALETTE.panelBgSolid, state.victory ? PALETTE.liveGreen : PALETTE.maroonRed, 8, 3);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 32px ${FONT.ui}`;
  ctx.fillStyle = state.victory ? PALETTE.liveGreen : PALETTE.maroonRed;
  ctx.fillText(state.victory ? 'FRONTIER RELAY GRID LINKED' : 'SYNDICATE BLOCKADE CLOSED', VIEW.width * 0.5, y + 44);
  ctx.font = `600 15px ${FONT.ui}`;
  ctx.fillStyle = PALETTE.textMuted;
  ctx.fillText(state.endReason, VIEW.width * 0.5, y + 76);

  const rows = [
    ['Relay Vaults Online', `${state.connectivity.onlineVaults.size} / 5`],
    ['Contracts Completed', `${state.contracts.completedCount} / 12`],
    ['Supply Towns Linked', `${state.connectivity.linkedTowns.size} / 6`],
    ['Syndicate Trains Derailed', `${state.stats.derails}`],
    ['Rails Ripped / Laid', `${state.stats.ripped} / ${state.stats.laid}`],
    ['FINAL SCORE (BEST)', `${state.score}  (Best ${state.best})`],
  ];
  rows.forEach(([k, v], i) => {
    const ry = y + 114 + i * 25;
    const last = i === rows.length - 1;
    ctx.font = last ? `800 16px ${FONT.ui}` : `600 15px ${FONT.ui}`;
    ctx.textAlign = 'left'; ctx.fillStyle = last ? PALETTE.locoYellow : PALETTE.text;
    ctx.fillText(k, x + 64, ry);
    ctx.textAlign = 'right'; ctx.fillStyle = last ? PALETTE.locoYellow : PALETTE.routeCyan;
    ctx.fillText(v, x + w - 64, ry);
  });

  const btn = { id: 'restart_game', x: VIEW.width * 0.5 - 110, y: y + h - 54, w: 220, h: 38 };
  panel(ctx, btn.x, btn.y, btn.w, btn.h, PALETTE.locoYellow, '#14161a', 6, 2);
  ctx.font = `900 16px ${FONT.ui}`;
  ctx.fillStyle = '#14161a';
  ctx.textAlign = 'center';
  ctx.fillText('NEW RUN [ENTER / R]', VIEW.width * 0.5, btn.y + 20);
  buttons.push(btn);
  ctx.restore();
}

export function drawHud(ctx, state, buttons) {
  if (state.screen === SCREEN.TITLE) {
    drawStartBanner(ctx, buttons);
    return;
  }
  drawTopBar(ctx, state, buttons);
  if (!state.mapOpen) {
    drawMapInset(ctx, state, buttons);
    drawTaskCard(ctx, state);
    drawNoticeBanner(ctx, state);
  }
  drawControlsStrip(ctx, state);

  if (state.mapOpen) drawExpandedMap(ctx, state, buttons);
  else if (state.screen === SCREEN.HELP) drawHelpOverlay(ctx, buttons);
  else if (state.screen === SCREEN.PAUSED) drawPauseOverlay(ctx, buttons);
  else if (state.screen === SCREEN.OVER) drawEndingScreen(ctx, state, buttons);
}
