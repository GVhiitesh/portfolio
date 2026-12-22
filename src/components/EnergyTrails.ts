// Flowing energy trails weaving around the circular orbital formation + sweeping outer ellipses
export function drawEnergyTrails(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  orbitRx: number,
  orbitRy: number,
  t: number
): void {
  // Subtle atmospheric blue glow behind the orbital ring path
  ctx.save();
  const halo = ctx.createRadialGradient(cx, cy, orbitRx * 0.55, cx, cy, orbitRx * 1.45);
  halo.addColorStop(0, 'rgba(0, 0, 0, 0)');
  halo.addColorStop(0.52, 'rgba(18, 92, 235, 0.14)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // 5 weaving orbital ribbons along the 7-ring circular path
  const ribbonCount = 5;
  for (let i = 0; i < ribbonCount; i++) {
    const phase = t * (0.28 + i * 0.04) * (i % 2 === 0 ? 1 : -1) + i * 1.25;
    const rOffset = (i - 2) * 0.045;
    const steps = 120;

    ctx.beginPath();
    for (let s = 0; s <= steps; s++) {
      const theta = (s / steps) * Math.PI * 2;
      const wave =
        Math.sin(theta * 3 + phase) * 0.055 + Math.cos(theta * 5 - phase * 0.7) * 0.025;
      const rx = orbitRx * (1 + rOffset + wave);
      const ry = orbitRy * (1 + rOffset + wave);
      const px = cx + Math.cos(theta) * rx;
      const py = cy + Math.sin(theta) * ry;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(0, 200, 255, 0.24)' : 'rgba(46, 123, 255, 0.28)';
    ctx.lineWidth = i === 2 ? 2.0 : 1.25;
    ctx.shadowColor = '#1E88FF';
    ctx.shadowBlur = 12;
    ctx.stroke();

    // Moving luminous cyan pulse packet along each ribbon
    const headTheta = phase * 1.35;
    ctx.beginPath();
    for (let k = 0; k <= 24; k++) {
      const theta = headTheta - k * 0.032 * (i % 2 === 0 ? 1 : -1);
      const wave =
        Math.sin(theta * 3 + phase) * 0.055 + Math.cos(theta * 5 - phase * 0.7) * 0.025;
      const rx = orbitRx * (1 + rOffset + wave);
      const ry = orbitRy * (1 + rOffset + wave);
      const px = cx + Math.cos(theta) * rx;
      const py = cy + Math.sin(theta) * ry;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = 'rgba(130, 235, 255, 0.65)';
    ctx.lineWidth = 2.2;
    ctx.shadowColor = '#00E5FF';
    ctx.shadowBlur = 14;
    ctx.stroke();
  }

  // Wide sweeping elliptical energy arcs extending toward the outer edges
  const sweeps = [
    { rx: orbitRx * 1.72, ry: orbitRy * 0.88, rot: -0.22, start: 0.15, span: 1.55, node: 0.62 },
    {
      rx: orbitRx * 1.76,
      ry: orbitRy * 0.92,
      rot: 0.18,
      start: Math.PI + 0.1,
      span: 1.45,
      node: Math.PI + 0.68,
    },
    {
      rx: orbitRx * 1.68,
      ry: orbitRy * 0.96,
      rot: -0.14,
      start: Math.PI * 0.55,
      span: 1.25,
      node: Math.PI * 0.88,
    },
  ];

  for (let sIdx = 0; sIdx < sweeps.length; sIdx++) {
    const sw = sweeps[sIdx];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(sw.rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, sw.rx, sw.ry, 0, sw.start, sw.start + sw.span);
    ctx.strokeStyle = 'rgba(46, 145, 255, 0.28)';
    ctx.lineWidth = 1.1;
    ctx.shadowColor = '#2E7BFF';
    ctx.shadowBlur = 8;
    ctx.stroke();

    // Glowing star-node along the sweeping arc
    const nx = Math.cos(sw.node + Math.sin(t * 0.4 + sIdx) * 0.04) * sw.rx;
    const ny = Math.sin(sw.node + Math.sin(t * 0.4 + sIdx) * 0.04) * sw.ry;
    const ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, 10);
    ng.addColorStop(0, 'rgba(220, 248, 255, 0.95)');
    ng.addColorStop(0.35, 'rgba(0, 210, 255, 0.45)');
    ng.addColorStop(1, 'rgba(0, 100, 255, 0)');
    ctx.fillStyle = ng;
    ctx.beginPath();
    ctx.arc(nx, ny, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}
