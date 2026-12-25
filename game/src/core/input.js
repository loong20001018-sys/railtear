// Keyboard and pointer input with 1280x480 logical mapping and A/D steer aim-override reset.
import { VIEW } from './config.js';

export function createInput(canvas, viewState) {
  const keys = new Set();
  const pressed = new Set();
  const pointer = { x: VIEW.width * 0.65, y: VIEW.height * 0.65, moved: false, clicked: false, clickX: 0, clickY: 0 };

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const lx = ((clientX - rect.left) * ratio - viewState.x) / viewState.scale;
    const ly = ((clientY - rect.top) * ratio - viewState.y) / viewState.scale;
    return { x: Math.max(0, Math.min(VIEW.width, lx)), y: Math.max(0, Math.min(VIEW.height, ly)) };
  }

  function onKeyDown(ev) {
    const code = ev.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) ev.preventDefault();
    if (code === 'KeyA' || code === 'KeyD' || code === 'ArrowLeft' || code === 'ArrowRight') pointer.moved = false;
    if (!keys.has(code)) {
      pressed.add(code);
      if (ev.key === '?') pressed.add('HelpGlyph');
    }
    keys.add(code);
  }

  const onKeyUp = (ev) => keys.delete(ev.code);
  const onBlur = () => { keys.clear(); pressed.clear(); };
  function onPointerMove(ev) {
    const pt = toLogical(ev.clientX, ev.clientY);
    pointer.x = pt.x; pointer.y = pt.y; pointer.moved = true;
  }
  function onPointerDown(ev) {
    const pt = toLogical(ev.clientX, ev.clientY);
    pointer.x = pt.x; pointer.y = pt.y;
    pointer.clicked = true; pointer.clickX = pt.x; pointer.clickY = pt.y;
  }

  window.addEventListener('keydown', onKeyDown, { passive: false });
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    down: (c) => keys.has(c),
    consume(c) {
      if (!pressed.has(c)) return false;
      pressed.delete(c);
      return true;
    },
    consumeAny(codes) {
      for (const c of codes) if (this.consume(c)) return true;
      return false;
    },
    clearFrame() {
      pressed.clear();
      pointer.clicked = false;
    },
    pointer,
    getSnapshot() {
      const up = keys.has('KeyW') || keys.has('ArrowUp');
      const down = keys.has('KeyS') || keys.has('ArrowDown');
      const left = keys.has('KeyA') || keys.has('ArrowLeft');
      const right = keys.has('KeyD') || keys.has('ArrowRight');
      const steer = (right ? 1 : 0) - (left ? 1 : 0);
      if (steer !== 0) pointer.moved = false;
      return {
        throttle: (up ? 1 : 0) - (down ? 1 : 0),
        steer,
        moveX: steer,
        moveY: (down ? 1 : 0) - (up ? 1 : 0),
        rip: this.consume('KeyQ'),
        lay: this.consume('KeyE'),
        interact: this.consumeAny(['Space']),
        dismount: this.consume('KeyF'),
        toggleMap: this.consume('KeyM'),
        toggleHelp: this.consumeAny(['KeyH', 'Slash', 'HelpGlyph']),
        togglePause: this.consumeAny(['KeyP', 'Escape']),
        toggleMute: this.consume('KeyN'),
        confirm: this.consumeAny(['Enter', 'Space']),
        restart: this.consume('KeyR'),
        pointerX: pointer.x,
        pointerY: pointer.y,
        pointerMoved: pointer.moved,
        clicked: pointer.clicked,
        clickX: pointer.clickX,
        clickY: pointer.clickY,
      };
    },
  };
}

export function hitTest(buttons, x, y) {
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}
