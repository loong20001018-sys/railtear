// Fixed-timestep simulation loop with clamped delta and RAF lifecycle.
import { STEP } from './config.js';

const MAX_FRAME = 0.2;

export function createLoop({ onUpdate, onRender }) {
  let accumulator = 0;
  let last = 0;
  let running = false;

  function tick(now) {
    if (!running) return;
    requestAnimationFrame(tick);
    if (last === 0) last = now;
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += dt;
    while (accumulator >= STEP) {
      onUpdate(STEP);
      accumulator -= STEP;
    }
    onRender();
  }

  return {
    start() {
      if (running) return;
      running = true;
      last = 0;
      accumulator = 0;
      requestAnimationFrame(tick);
    },
    stop() {
      running = false;
    },
  };
}
