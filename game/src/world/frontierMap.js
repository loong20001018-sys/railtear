// Continuous frontier map: exact 4-region partition, 2.5D projection, polygonal terrain crust & mesas.
import { REGIONS, REGION_BY_ID } from '../data/frontierData.js';
import { VIEW, WORLD } from '../core/config.js';
import { hash2d } from '../core/rng.js';

export function regionAt(wx, wy) {
  if (wx < 1420) return REGION_BY_ID.salt_flat;
  if (wx >= 2940) return REGION_BY_ID.mineral_basin;
  if (wy < 940) return REGION_BY_ID.ash_badlands;
  return REGION_BY_ID.rust_mesa;
}

export function worldToScreen(wx, wy, cam) {
  return { x: VIEW.width * 0.5 + (wx - cam.x), y: VIEW.groundPivotY + (wy - cam.y) * VIEW.yScale };
}

export function screenToWorld(sx, sy, cam) {
  return { x: cam.x + (sx - VIEW.width * 0.5), y: cam.y + (sy - VIEW.groundPivotY) / VIEW.yScale };
}

export function clampCamera(cam) {
  cam.x = Math.max(540, Math.min(WORLD.width - 540, cam.x));
  cam.y = Math.max(260, Math.min(WORLD.height - 220, cam.y));
}

function makePlate(wx, wy, rx, ry, salt) {
  const verts = [];
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (hash2d(wx, wy, salt + i) - 0.5) * 0.36;
    const rad = 0.72 + hash2d(wx, wy, salt + i + 17) * 0.45;
    verts.push([Math.cos(a) * rx * rad, Math.sin(a) * ry * rad]);
  }
  return verts;
}

export function buildTerrainDetails() {
  const plates = [];
  const striations = [];
  const props = [];

  for (let gx = 100; gx < WORLD.width - 100; gx += 205) {
    for (let gy = 140; gy < WORLD.height - 140; gy += 185) {
      const h1 = hash2d(gx, gy, 11);
      const h2 = hash2d(gx, gy, 29);
      const h3 = hash2d(gx, gy, 53);
      const wx = gx + (h1 - 0.5) * 130;
      const wy = gy + (h2 - 0.5) * 115;
      const reg = regionAt(wx, wy);
      const rx = 52 + h3 * 88;
      const ry = 14 + h1 * 22;
      plates.push({ x: wx, y: wy, tone: h2 > 0.5 ? 'A' : 'B', region: reg.id, verts: makePlate(wx, wy, rx, ry, 31) });
      if (h1 > 0.35) striations.push({ x: wx + 35, y: wy + 22, len: 55 + h2 * 110, region: reg.id });
      if (h3 > 0.58) {
        props.push({
          x: wx - 18, y: wy + 12, region: reg.id,
          kind: h2 > 0.62 ? 'ties' : 'rocks',
          scale: 0.8 + h1 * 0.6,
        });
      }
    }
  }

  // Hand-placed foreground clusters for cover lower-left & mid-steppe richness
  const fgExtras = [
    { x: 2320, y: 1410, kind: 'rocks', scale: 1.25 },
    { x: 2430, y: 1475, kind: 'ties', scale: 1.15 },
    { x: 2560, y: 1435, kind: 'rocks', scale: 1.05 },
    { x: 2640, y: 1490, kind: 'ties', scale: 1.0 },
    { x: 2790, y: 1460, kind: 'rocks', scale: 0.95 },
    { x: 3040, y: 1430, kind: 'rocks', scale: 1.1 },
  ];
  for (const ex of fgExtras) props.push({ ...ex, region: regionAt(ex.x, ex.y).id });

  const farMesas = [];
  const nearMesas = [];
  for (let i = 0; i < 28; i++) {
    const x = i * 240;
    const h1 = hash2d(i, 1, 71);
    const h2 = hash2d(i, 2, 97);
    farMesas.push({ x, w: 160 + h1 * 180, h: 34 + h2 * 48, flatTop: h1 > 0.35 });
    nearMesas.push({ x: x + 90, w: 120 + h2 * 160, h: 20 + h1 * 32, flatTop: h2 > 0.45 });
  }

  return { plates, striations, props, farMesas, nearMesas, regionCount: REGIONS.length };
}
