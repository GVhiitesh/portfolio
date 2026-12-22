export interface StarPoint {
  x: number;
  y: number;
  r: number;
  a: number;
  phase: number;
  vx: number;
  vy: number;
  depth: number;
}

export interface SparklePoint {
  x: number;
  y: number;
  s: number;
  a: number;
  phase: number;
  vx: number;
  vy: number;
  depth: number;
}

export interface CursorState {
  /** Normalized cursor position in [-1, 1], smoothed */
  nx: number;
  ny: number;
  /** Cursor pixel coordinates */
  px: number;
  py: number;
  /** 0..1 whether cursor is currently active on screen */
  active: number;
}

function hash(n: number): number {
  const s = Math.sin(n) * 43758.5453123;
  return s - Math.floor(s);
}

// Crisp astronomical pinpoint starfield matching the attached reference image
export function createStars(count = 260): StarPoint[] {
  return Array.from({ length: count }, (_, i) => {
    const depth = 0.2 + hash(i * 53.17 + 7.1) * 0.8;
    const roll = hash(i * 27.41 + 3.9);
    // Most stars are razor-sharp tiny pinpoints; a few are slightly brighter dots
    const radius =
      roll > 0.92
        ? 1.25 + hash(i * 41.231 + 2.11) * 0.45
        : roll > 0.65
          ? 0.8 + hash(i * 37.719 + 9.87) * 0.4
          : 0.45 + hash(i * 17.83 + 5.1) * 0.35;

    return {
      x: hash(i * 12.9898 + 1.23),
      y: hash(i * 78.233 + 4.56),
      r: radius,
      a: 0.38 + hash(i * 91.13 + 3.14) * 0.62,
      phase: hash(i * 19.31) * Math.PI * 2,
      vx: (hash(i * 63.7 + 5.2) - 0.5) * 0.0055 * depth,
      vy: (hash(i * 81.9 + 1.7) - 0.5) * 0.004 * depth - 0.001 * depth,
      depth,
    };
  });
}

// Delicate slender cross-flare stars matching the exact style of the reference background
export const SPARKLE_STARS: SparklePoint[] = [
  { x: 0.05, y: 0.19, s: 10, a: 0.95, phase: 0.2, vx: 0.0016, vy: -0.0008, depth: 0.8 },
  { x: 0.10, y: 0.10, s: 6.5, a: 0.85, phase: 1.1, vx: -0.0012, vy: 0.0009, depth: 0.55 },
  { x: 0.25, y: 0.21, s: 7.5, a: 0.9, phase: 2.0, vx: 0.0011, vy: 0.0007, depth: 0.65 },
  { x: 0.325, y: 0.05, s: 12, a: 1.0, phase: 2.9, vx: -0.0015, vy: -0.0006, depth: 0.95 },
  { x: 0.068, y: 0.57, s: 11, a: 0.98, phase: 3.7, vx: 0.0013, vy: 0.0008, depth: 0.9 },
  { x: 0.298, y: 0.90, s: 11.5, a: 0.98, phase: 4.5, vx: -0.0014, vy: -0.0009, depth: 0.92 },
  { x: 0.394, y: 0.43, s: 8.5, a: 0.92, phase: 5.2, vx: 0.001, vy: -0.0007, depth: 0.68 },
  { x: 0.562, y: 0.30, s: 6.5, a: 0.84, phase: 0.7, vx: -0.0009, vy: 0.0008, depth: 0.5 },
  { x: 0.587, y: 0.58, s: 8.0, a: 0.9, phase: 1.8, vx: 0.0012, vy: 0.0006, depth: 0.62 },
  { x: 0.675, y: 0.06, s: 7.5, a: 0.9, phase: 2.6, vx: -0.0013, vy: 0.0007, depth: 0.65 },
  { x: 0.768, y: 0.30, s: 6.5, a: 0.84, phase: 3.4, vx: 0.001, vy: -0.0008, depth: 0.55 },
  { x: 0.798, y: 0.40, s: 9.5, a: 0.95, phase: 4.1, vx: -0.0012, vy: 0.0006, depth: 0.78 },
  { x: 0.928, y: 0.07, s: 10.5, a: 0.96, phase: 5.0, vx: -0.0015, vy: 0.0008, depth: 0.88 },
  { x: 0.925, y: 0.73, s: 12.5, a: 1.0, phase: 5.8, vx: 0.0011, vy: -0.001, depth: 1.0 },
  { x: 0.715, y: 0.88, s: 9.0, a: 0.94, phase: 1.4, vx: -0.0011, vy: -0.0007, depth: 0.76 },
];

function wrap01(v: number): number {
  const m = v % 1;
  return m < 0 ? m + 1 : m;
}

// Thin astronomical 4-point cross flare with crisp white pinpoint core & soft tiny halo
function drawCrossFlareStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  alpha: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;

  // Soft tiny circular halo around star core
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.65);
  halo.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
  halo.addColorStop(0.28, 'rgba(220, 235, 255, 0.25)');
  halo.addColorStop(1, 'rgba(200, 225, 255, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.65, 0, Math.PI * 2);
  ctx.fill();

  // Razor-thin horizontal spike gradient
  const hGrad = ctx.createLinearGradient(-size, 0, size, 0);
  hGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  hGrad.addColorStop(0.38, 'rgba(240, 246, 255, 0.45)');
  hGrad.addColorStop(0.5, 'rgba(255, 255, 255, 1)');
  hGrad.addColorStop(0.62, 'rgba(240, 246, 255, 0.45)');
  hGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.strokeStyle = hGrad;
  ctx.lineWidth = Math.max(0.75, size * 0.08);
  ctx.beginPath();
  ctx.moveTo(-size, 0);
  ctx.lineTo(size, 0);
  ctx.stroke();

  // Razor-thin vertical spike gradient
  const vGrad = ctx.createLinearGradient(0, -size, 0, size);
  vGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  vGrad.addColorStop(0.38, 'rgba(240, 246, 255, 0.45)');
  vGrad.addColorStop(0.5, 'rgba(255, 255, 255, 1)');
  vGrad.addColorStop(0.62, 'rgba(240, 246, 255, 0.45)');
  vGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.strokeStyle = vGrad;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(0, size);
  ctx.stroke();

  // Crisp bright pinpoint center
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.0, size * 0.13), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawStarField(
  ctx: CanvasRenderingContext2D,
  stars: StarPoint[],
  width: number,
  height: number,
  elapsed: number,
  cursor: CursorState
): void {
  const maxParallax = Math.min(width, height) * 0.025;
  const cursorRadius = Math.min(width, height) * 0.2;

  // 1. Crisp tiny pinpoint white stars drifting smoothly in space
  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    const baseX = wrap01(s.x + s.vx * elapsed) * width;
    const baseY = wrap01(s.y + s.vy * elapsed) * height;

    let px = baseX - cursor.nx * maxParallax * s.depth;
    let py = baseY - cursor.ny * maxParallax * s.depth;

    let boost = 0;
    if (cursor.active > 0.01) {
      const dx = px - cursor.px;
      const dy = py - cursor.py;
      const dist = Math.hypot(dx, dy);
      if (dist < cursorRadius && dist > 0.001) {
        const falloff = 1 - dist / cursorRadius;
        const smooth = falloff * falloff * cursor.active;
        px += (dx / dist) * smooth * 14 * s.depth;
        py += (dy / dist) * smooth * 14 * s.depth;
        boost = smooth * 0.45;
      }
    }

    const twinkle = 0.8 + 0.2 * Math.sin(elapsed * (0.75 + s.depth * 0.7) + s.phase);
    const alpha = Math.min(1, s.a * twinkle + boost);
    const radius = s.r * (1 + boost * 0.35);

    ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Slender cross-flare astronomical stars drifting softly
  for (let i = 0; i < SPARKLE_STARS.length; i++) {
    const sp = SPARKLE_STARS[i];
    const baseX = wrap01(sp.x + sp.vx * elapsed) * width;
    const baseY = wrap01(sp.y + sp.vy * elapsed) * height;

    let sx = baseX - cursor.nx * maxParallax * 1.2 * sp.depth;
    let sy = baseY - cursor.ny * maxParallax * 1.2 * sp.depth;

    let sizeBoost = 1;
    if (cursor.active > 0.01) {
      const dx = sx - cursor.px;
      const dy = sy - cursor.py;
      const dist = Math.hypot(dx, dy);
      if (dist < cursorRadius * 1.15 && dist > 0.001) {
        const falloff = 1 - dist / (cursorRadius * 1.15);
        const smooth = falloff * falloff * cursor.active;
        sx += (dx / dist) * smooth * 12 * sp.depth;
        sy += (dy / dist) * smooth * 12 * sp.depth;
        sizeBoost = 1 + smooth * 0.28;
      }
    }

    const twinkle = 0.82 + 0.18 * Math.sin(elapsed * 0.95 + sp.phase);
    drawCrossFlareStar(ctx, sx, sy, sp.s * sizeBoost, Math.min(1, sp.a * twinkle));
  }
}
