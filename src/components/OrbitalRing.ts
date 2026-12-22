// Single multi-layered luminous electric-blue/cyan circular ring matching the Stitch design
export function drawLuminousRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  depthScale: number,
  ringPhase: number
): void {
  const r = radius * depthScale;
  const depthAlpha = Math.max(0.75, Math.min(1.08, depthScale));

  ctx.save();
  ctx.translate(cx, cy);

  // 1. Wide soft outer electric-blue bloom
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(20, 110, 255, ${(0.28 * depthAlpha).toFixed(3)})`;
  ctx.lineWidth = r * 0.26;
  ctx.shadowColor = '#1E7BFF';
  ctx.shadowBlur = 24;
  ctx.stroke();
  ctx.restore();

  // 2. Dark translucent inner glass band
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.93, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(8, 32, 82, 0.45)';
  ctx.lineWidth = r * 0.12;
  ctx.stroke();

  // 3. Outer bright cyan/electric-blue primary rim
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(56, 175, 255, ${(0.95 * depthAlpha).toFixed(3)})`;
  ctx.lineWidth = Math.max(2.0, r * 0.048);
  ctx.shadowColor = '#00D8FF';
  ctx.shadowBlur = 14;
  ctx.stroke();

  // 4. Inner concentric electric-blue ring edge
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.875, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(46, 145, 255, ${(0.82 * depthAlpha).toFixed(3)})`;
  ctx.lineWidth = Math.max(1.4, r * 0.032);
  ctx.shadowColor = '#2E7BFF';
  ctx.shadowBlur = 8;
  ctx.stroke();

  // 5. Segmented metallic/glass middle arc highlights
  ctx.lineWidth = Math.max(1.0, r * 0.02);
  ctx.strokeStyle = `rgba(145, 225, 255, ${(0.55 * depthAlpha).toFixed(3)})`;
  for (let a = 0; a < 3; a++) {
    const startA = ringPhase + a * ((Math.PI * 2) / 3) + 0.15;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.935, startA, startA + 1.15);
    ctx.stroke();
  }

  // 6. Signature bright cyan-white specular flares on opposite edges
  const flareAngles = [ringPhase - 1.15, ringPhase + 1.98];
  for (let f = 0; f < flareAngles.length; f++) {
    const fa = flareAngles[f];
    ctx.beginPath();
    ctx.arc(0, 0, r, fa - 0.38, fa + 0.38);
    ctx.strokeStyle = `rgba(210, 248, 255, ${(0.95 * depthAlpha).toFixed(3)})`;
    ctx.lineWidth = Math.max(2.2, r * 0.055);
    ctx.shadowColor = '#00EEFF';
    ctx.shadowBlur = 18;
    ctx.stroke();

    // Hot flare core dot
    const fx = Math.cos(fa) * r;
    const fy = Math.sin(fa) * r;
    const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, r * 0.22);
    g.addColorStop(0, 'rgba(235, 252, 255, 0.95)');
    g.addColorStop(0.3, 'rgba(0, 225, 255, 0.55)');
    g.addColorStop(1, 'rgba(0, 120, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(fx, fy, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  ctx.restore();
}
