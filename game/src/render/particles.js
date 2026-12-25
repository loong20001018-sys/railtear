// World-space particle renderer: orange spark fountains, steam puffs, town smoke, red distress flares, debris.
import { PALETTE } from '../core/config.js';
import { worldToScreen } from '../world/frontierMap.js';

export function drawParticles(ctx, particles, cam) {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    const pt = worldToScreen(p.x, p.y, cam);
    if (pt.x < -60 || pt.x > 1340 || pt.y < -80 || pt.y > 540) continue;

    if (p.kind === 'spark') {
      ctx.save();
      ctx.globalAlpha = alpha;
      // Outer orange glow + hot white-gold streak
      ctx.strokeStyle = PALETTE.sparkGold;
      ctx.lineWidth = p.size * 1.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x - p.vx * 0.045, pt.y - p.vy * 0.045);
      ctx.stroke();

      ctx.fillStyle = PALETTE.sparkHot;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, p.size * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (p.kind === 'flare') {
      ctx.save();
      ctx.globalAlpha = alpha * 0.92;
      const grad = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, p.size * 2.4);
      grad.addColorStop(0, '#fff2e8');
      grad.addColorStop(0.35, '#ff4838');
      grad.addColorStop(1, 'rgba(255, 50, 30, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, p.size * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (p.kind === 'steam') {
      ctx.save();
      ctx.globalAlpha = alpha * 0.58;
      ctx.fillStyle = '#f2ece0';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, p.size * (1.45 - alpha * 0.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (p.kind === 'smoke') {
      ctx.save();
      ctx.globalAlpha = alpha * 0.45;
      ctx.fillStyle = '#332f2c';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, p.size * (1.5 - alpha * 0.4), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (p.kind === 'debris') {
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(p.rot ?? 0);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#3d2a1d';
      ctx.strokeStyle = '#181412';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-p.size * 0.6, -p.size * 0.25, p.size * 1.2, p.size * 0.5);
      ctx.strokeRect(-p.size * 0.6, -p.size * 0.25, p.size * 1.2, p.size * 0.5);
      ctx.restore();
    }
  }
}
