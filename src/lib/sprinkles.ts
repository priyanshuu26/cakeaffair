// Click anywhere → a burst of sprinkles (rods + tiny hearts) with gravity, on one fixed canvas.
import { reduced } from './motion';

const COLORS = ['#9C3D4E', '#E9B7B1', '#B5C4A5', '#B88A4A', '#EFCF8F', '#FBF3EA'];
const IGNORE = 'input, select, textarea, label, button, a, [data-no-sprinkles]';

interface Bit {
  x: number; y: number; vx: number; vy: number;
  rot: number; vr: number; life: number; color: string; heart: boolean; len: number;
}

export function initSprinkles() {
  if (reduced) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'sprinkle-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d')!;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let bits: Bit[] = [];
  let running = false;

  const resize = () => {
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
  };
  resize();
  window.addEventListener('resize', resize);

  function burst(x: number, y: number, count = 26) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 7;
      bits.push({
        x, y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 4,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.4,
        life: 1,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        heart: Math.random() < 0.12,
        len: 7 + Math.random() * 6,
      });
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }

  function heart(size: number) {
    ctx.beginPath();
    ctx.moveTo(0, size * 0.3);
    ctx.bezierCurveTo(-size, -size * 0.4, -size * 0.4, -size, 0, -size * 0.45);
    ctx.bezierCurveTo(size * 0.4, -size, size, -size * 0.4, 0, size * 0.3);
    ctx.fill();
  }

  function tick() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    bits = bits.filter((b) => b.life > 0 && b.y < innerHeight + 40);
    for (const b of bits) {
      b.vy += 0.32;
      b.vx *= 0.985;
      b.x += b.vx;
      b.y += b.vy;
      b.rot += b.vr;
      b.life -= 0.012;
      ctx.save();
      ctx.globalAlpha = Math.min(1, b.life * 1.5);
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.fillStyle = b.color;
      if (b.heart) heart(6);
      else {
        ctx.beginPath();
        ctx.roundRect(-b.len / 2, -2, b.len, 4, 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (bits.length) requestAnimationFrame(tick);
    else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  window.addEventListener('pointerdown', (e) => {
    if ((e.target as HTMLElement).closest(IGNORE)) return;
    burst(e.clientX, e.clientY);
  });

  // Exposed so components (e.g. form success) can celebrate.
  (window as any).rbBurst = burst;
}
