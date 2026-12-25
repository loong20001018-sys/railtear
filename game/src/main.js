// Entry point: 1280x480 scaled canvas, input, WebAudio synth, gameState, loop, and ?shot presets.
import { BEST_KEY, PALETTE, SCREEN, VIEW } from './core/config.js';
import { createInput, hitTest } from './core/input.js';
import { createLoop } from './core/loop.js';
import { createAudio } from './audio/synth.js';
import { createGameState } from './sim/gameState.js';
import { selectContractById } from './sim/contracts.js';
import { drawWorldView } from './render/worldView.js';
import { drawHud } from './render/hud.js';
import { stageShot } from './capture/shots.js';

const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');
const view = { scale: 1, x: 0, y: 0 };

function resize() {
  const ratio = window.devicePixelRatio || 1;
  const w = Math.round(window.innerWidth * ratio), h = Math.round(window.innerHeight * ratio);
  canvas.width = w; canvas.height = h;
  view.scale = Math.min(w / VIEW.width, h / VIEW.height);
  view.x = (w - VIEW.width * view.scale) * 0.5;
  view.y = (h - VIEW.height * view.scale) * 0.5;
}
resize();
window.addEventListener('resize', resize);

const loadBest = () => { try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; } };
const saveBest = (val) => { try { window.localStorage.setItem(BEST_KEY, String(val)); } catch {} };
const announce = (msg) => { if (statusEl) statusEl.textContent = msg; };

const audio = createAudio();
const game = createGameState(seed, audio);
game.state.best = loadBest();
let uiButtons = [];

function renderFrame() {
  uiButtons = [];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
  ctx.beginPath(); ctx.rect(0, 0, VIEW.width, VIEW.height); ctx.clip();
  drawWorldView(ctx, game.state);
  drawHud(ctx, game.state, uiButtons);
  ctx.restore();
}

if (shotParam) {
  stageShot(shotParam, game);
  let frames = 0;
  function paintShot() {
    renderFrame();
    if (++frames < 2) requestAnimationFrame(paintShot);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paintShot);
} else {
  const input = createInput(canvas, view);
  function startRun() {
    game.reset(seed);
    game.state.screen = SCREEN.PLAY;
    game.state.best = loadBest();
    announce('RAILTEAR started. Drive with WASD, Q rip rail, E lay track, F dismount.');
  }

  function handleUiAction(id) {
    const s = game.state;
    if (id === 'start_game' || id === 'restart_game') startRun();
    else if (id === 'toggle_map' && s.screen === SCREEN.PLAY) s.mapOpen = !s.mapOpen;
    else if (id === 'toggle_help') {
      if (s.screen === SCREEN.PLAY) { s.mapOpen = false; s.screen = SCREEN.HELP; }
      else if (s.screen === SCREEN.HELP) s.screen = SCREEN.PLAY;
    } else if (id === 'toggle_pause') {
      if (s.screen === SCREEN.PLAY) s.screen = SCREEN.PAUSED;
      else if (s.screen === SCREEN.PAUSED) s.screen = SCREEN.PLAY;
    } else if (id === 'toggle_mute') s.muted = audio.toggleMute();
    else if (id.startsWith('contract:')) { selectContractById(s.contracts, id.slice(9)); game.updateRouteAndPreviews(); }
  }

  createLoop({
    onUpdate(dt) {
      const snap = input.getSnapshot(), s = game.state;
      if (snap.toggleMute) s.muted = audio.toggleMute();

      if (snap.clicked) {
        const hit = hitTest(uiButtons, snap.clickX, snap.clickY);
        if (hit) { handleUiAction(hit.id); input.clearFrame(); return; }
        if (s.screen === SCREEN.TITLE) { startRun(); input.clearFrame(); return; }
      }
      if (s.screen === SCREEN.TITLE) {
        if (snap.confirm) startRun();
        game.step(dt, snap, true); input.clearFrame(); return;
      }
      if (s.screen === SCREEN.OVER) {
        if (snap.confirm || snap.restart) startRun();
        input.clearFrame(); return;
      }
      if (snap.toggleHelp) { handleUiAction('toggle_help'); input.clearFrame(); return; }
      if (snap.togglePause) {
        if (s.mapOpen) s.mapOpen = false;
        else if (s.screen === SCREEN.HELP) s.screen = SCREEN.PLAY;
        else handleUiAction('toggle_pause');
        input.clearFrame(); return;
      }
      if (s.screen === SCREEN.PLAY && snap.toggleMap) handleUiAction('toggle_map');
      if (s.screen === SCREEN.PLAY && !s.mapOpen) {
        game.step(dt, snap, false);
        if (s.screen === SCREEN.OVER && s.score > loadBest()) { saveBest(s.score); s.best = s.score; }
      }
      input.clearFrame();
    },
    onRender: renderFrame,
  }).start();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.state.screen === SCREEN.PLAY) game.state.screen = SCREEN.PAUSED;
  });
  announce('RAILTEAR ready. Press Enter or click to play.');
}
