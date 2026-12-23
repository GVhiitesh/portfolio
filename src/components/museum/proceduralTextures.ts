import * as THREE from 'three';

function pseudoRand(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/** Warm honey-walnut / teak wooden plank texture matching the reference video walkways */
export function createWoodTextures(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const width = 512;
  const height = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  cCtx.fillStyle = '#5c341d';
  cCtx.fillRect(0, 0, width, height);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, width, height);

  const plankCols = 6;
  const plankW = width / plankCols;

  for (let col = 0; col < plankCols; col++) {
    const x = col * plankW;
    const toneShift = (pseudoRand(col * 9.3) - 0.5) * 20;
    const baseR = Math.round(146 + toneShift);
    const baseG = Math.round(92 + toneShift * 0.62);
    const baseB = Math.round(56 + toneShift * 0.44);

    cCtx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
    cCtx.fillRect(x, 0, plankW, height);

    // Subtle organic wood grain streaks running along the length of each plank
    for (let g = 0; g < 36; g++) {
      const gx = x + pseudoRand(col * 57 + g * 13.7) * plankW;
      const alpha = 0.045 + pseudoRand(col * 19 + g * 7.1) * 0.075;
      cCtx.strokeStyle =
        g % 2 === 0 ? `rgba(28, 14, 6, ${alpha})` : `rgba(190, 128, 82, ${alpha * 0.78})`;
      cCtx.lineWidth = 0.7 + pseudoRand(g * 3.3) * 1.3;
      cCtx.beginPath();
      cCtx.moveTo(gx, 0);
      cCtx.bezierCurveTo(
        gx + (pseudoRand(g * 2.1) - 0.5) * 6,
        height * 0.33,
        gx + (pseudoRand(g * 4.7) - 0.5) * 6,
        height * 0.66,
        gx,
        height
      );
      cCtx.stroke();

      bCtx.strokeStyle = g % 2 === 0 ? 'rgba(42,42,42,0.22)' : 'rgba(205,205,205,0.16)';
      bCtx.lineWidth = 0.9;
      bCtx.beginPath();
      bCtx.moveTo(gx, 0);
      bCtx.lineTo(gx, height);
      bCtx.stroke();
    }

    // Crisp dark longitudinal plank groove + subtle light beveled edge highlight
    cCtx.fillStyle = 'rgba(10, 5, 2, 0.96)';
    cCtx.fillRect(x, 0, 3.2, height);
    cCtx.fillStyle = 'rgba(210, 152, 102, 0.32)';
    cCtx.fillRect(x + 3.2, 0, 1.4, height);

    bCtx.fillStyle = '#0c0c0c';
    bCtx.fillRect(x, 0, 3.6, height);
    bCtx.fillStyle = '#d4d4d4';
    bCtx.fillRect(x + 3.6, 0, 1.6, height);

    // Staggered cross-plank butt joints with crisp dark groove & subtle chamfered highlight
    const jointOffsets = [0.16, 0.5, 0.84];
    jointOffsets.forEach((baseOff, j) => {
      const stagger = ((col * 0.145) + (j % 2 === 0 ? 0.0 : 0.06)) % 1;
      const jy = ((baseOff + stagger) % 1) * height;

      // Dark recessed butt joint seam
      cCtx.fillStyle = 'rgba(12, 6, 2, 0.92)';
      cCtx.fillRect(x, jy, plankW, 3.0);
      // Warm light highlight lip catching the gallery light
      cCtx.fillStyle = 'rgba(218, 162, 112, 0.42)';
      cCtx.fillRect(x, jy + 3.0, plankW, 1.5);

      bCtx.fillStyle = '#101010';
      bCtx.fillRect(x, jy, plankW, 3.2);
      bCtx.fillStyle = '#dcdcdc';
      bCtx.fillRect(x, jy + 3.2, plankW, 1.8);
    });
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 7.5);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1, 7.5);

  return { map, bumpMap };
}

/** Signature cool slate-blue/warm-ivory elliptical gallery spotlight halo matching reference */
export function createSpotlightTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.26,
    6,
    size * 0.5,
    size * 0.46,
    size * 0.48
  );
  grad.addColorStop(0, 'rgba(235, 228, 212, 0.58)');
  grad.addColorStop(0.28, 'rgba(155, 185, 228, 0.30)');
  grad.addColorStop(0.65, 'rgba(42, 68, 112, 0.12)');
  grad.addColorStop(1, 'rgba(8, 14, 26, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Matte dark slate-navy museum architectural wall plaster matching the reference video */
export function createWallTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#040812');
  grad.addColorStop(0.45, '#122036');
  grad.addColorStop(0.75, '#1a2c48');
  grad.addColorStop(1, '#203352');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle matte plaster micro-texture
  for (let i = 0; i < 1800; i++) {
    const x = pseudoRand(i * 3.17) * size;
    const y = pseudoRand(i * 7.53) * size;
    const bright = pseudoRand(i * 11.2) > 0.5;
    ctx.fillStyle = bright ? 'rgba(185, 210, 255, 0.024)' : 'rgba(0, 0, 0, 0.045)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
