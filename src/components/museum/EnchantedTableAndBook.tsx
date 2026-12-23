import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface EnchantedTableAndBookProps {
  /** 0 = closed book, 1 = fully open flat symmetrical spread */
  openProgressRef: React.MutableRefObject<number>;
  floorY: number;
  centerZ: number;
  reducedMotion: boolean;
}

const RUNE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RUNE_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uGlow;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float ang = atan(p.y, p.x);

    float ring1 = exp(-pow(abs(r - 0.86), 2.0) / 0.00018);
    float ring2 = exp(-pow(abs(r - 0.78), 2.0) / 0.00012);

    float glyphPattern = smoothstep(0.55, 0.92, sin(ang * 24.0 + uTime * 0.15))
      * smoothstep(0.35, 0.88, cos(ang * 8.0 - uTime * 0.08));
    float runeBand = exp(-pow(abs(r - 0.82), 2.0) / 0.0009) * glyphPattern;

    float pulse = 0.72 + 0.28 * sin(uTime * 1.15);
    float intensity = (ring1 * 0.55 + ring2 * 0.35 + runeBand * 0.65) * pulse * uGlow;

    vec3 goldTint = vec3(0.84, 0.69, 0.42);
    vec3 coolTint = vec3(0.45, 0.72, 0.96);
    vec3 col = mix(goldTint, coolTint, 0.22 + 0.18 * sin(ang * 3.0 + uTime * 0.4)) * intensity;

    if (intensity < 0.01) discard;
    gl_FragColor = vec4(col, clamp(intensity, 0.0, 0.85));
  }
`;

/** Crisp fine horizontal cream-paper line texture for solid page-block edges */
function createPageEdgeTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ebe3d4';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(130, 114, 88, 0.22)' : 'rgba(255, 250, 240, 0.35)';
    ctx.fillRect(0, y, size, 1.2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** Embossed midnight-navy leather hardcover texture with gold "H" monogram */
function createCoverTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 680;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#101a2d');
  grad.addColorStop(0.5, '#0c1322');
  grad.addColorStop(1, '#080d18');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Fine antique-gold double border
  ctx.strokeStyle = 'rgba(214, 182, 120, 0.78)';
  ctx.lineWidth = 4;
  ctx.strokeRect(34, 34, w - 68, h - 68);
  ctx.strokeStyle = 'rgba(214, 182, 120, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 48, w - 96, h - 96);

  // Decorative diamond frame
  ctx.strokeStyle = 'rgba(214, 182, 120, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w / 2, h * 0.28);
  ctx.lineTo(w / 2 + 54, h * 0.44);
  ctx.lineTo(w / 2, h * 0.6);
  ctx.lineTo(w / 2 - 54, h * 0.44);
  ctx.closePath();
  ctx.stroke();

  // Embossed gold serif crest
  ctx.fillStyle = '#e8d2a0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '500 120px Georgia, "Times New Roman", serif';
  ctx.fillText('H', w / 2, h * 0.445);

  ctx.fillStyle = 'rgba(232, 210, 160, 0.88)';
  ctx.font = '400 22px Georgia, serif';
  ctx.fillText('PORTFOLIO', w / 2, h * 0.72);
  ctx.fillStyle = 'rgba(232, 210, 160, 0.54)';
  ctx.font = '400 14px monospace';
  ctx.fillText('EDITION · 2026', w / 2, h * 0.78);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Crisp cream-parchment inner book page texture for symmetrical left/right open spread */
function createPageTexture(side: 'left' | 'right'): THREE.CanvasTexture {
  const w = 512;
  const h = 680;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(
    side === 'left' ? w : 0,
    0,
    side === 'left' ? 0 : w,
    0
  );
  // Warm realistic inner spine crease shadow
  grad.addColorStop(0, '#c7baa5');
  grad.addColorStop(0.11, '#f3eee4');
  grad.addColorStop(0.85, '#faf7f1');
  grad.addColorStop(1, '#ede5d7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(26, 30, 40, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(42, 42, w - 84, h - 84);

  if (side === 'left') {
    ctx.fillStyle = 'rgba(138, 108, 58, 0.85)';
    ctx.font = '500 13px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('INDEX · EDITION 2026', 68, 96);

    ctx.fillStyle = '#181c24';
    ctx.font = '400 46px Georgia, serif';
    ctx.fillText('Hiitesh', 68, 174);

    ctx.fillStyle = 'rgba(24, 28, 36, 0.62)';
    ctx.font = '400 17px Georgia, serif';
    ctx.fillText('Full-Stack · DevOps · Cloud', 68, 214);

    const items = [
      '01   Hero & Vision',
      '02   About Me',
      '03   Technical Skills',
      '04   Featured Projects',
      '05   Research & AI Work',
      '06   Experience',
      '07   Contact',
    ];
    ctx.font = '400 18px Georgia, serif';
    items.forEach((label, idx) => {
      ctx.fillStyle = 'rgba(24, 28, 36, 0.78)';
      ctx.fillText(label, 68, 308 + idx * 42);
      ctx.strokeStyle = 'rgba(24, 28, 36, 0.1)';
      ctx.beginPath();
      ctx.moveTo(68, 322 + idx * 42);
      ctx.lineTo(w - 68, 322 + idx * 42);
      ctx.stroke();
    });
  } else {
    ctx.fillStyle = 'rgba(138, 108, 58, 0.85)';
    ctx.font = '500 13px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('SELECTED WORK', 68, 96);

    ctx.fillStyle = '#181c24';
    ctx.font = '400 50px Georgia, serif';
    ctx.fillText('I build', 68, 200);
    ctx.fillText('and solve', 68, 258);
    ctx.fillText('them.', 68, 316);

    ctx.strokeStyle = 'rgba(186, 146, 78, 0.8)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(68, 358);
    ctx.lineTo(156, 358);
    ctx.stroke();

    ctx.fillStyle = 'rgba(24, 28, 36, 0.65)';
    ctx.font = '400 17px Georgia, serif';
    ctx.fillText('Scroll forward to enter', 68, 418);
    ctx.fillText('the interactive portfolio.', 68, 448);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const BOOK_W = 0.56;
const BOOK_H = 0.72;
const BOARD_T = 0.026;
const PAGE_BLOCK_H = 0.068;
const PAGE_W = BOOK_W - 0.032;
const PAGE_H = BOOK_H - 0.044;
const TURN_PAGES = 5;

/** Ultra-delicate warm floating dust motes rising subtly above the open book */
function DustMotes({ openProgressRef, baseY, reducedMotion }: {
  openProgressRef: React.MutableRefObject<number>;
  baseY: number;
  reducedMotion: boolean;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const count = 28;

  const geometry = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 91.7 + 12.3) * 43758.5453;
      const s2 = Math.sin(i * 213.4 + 45.8) * 43758.5453;
      const s3 = Math.sin(i * 341.9 + 78.2) * 43758.5453;
      const f1 = s1 - Math.floor(s1);
      const f2 = s2 - Math.floor(s2);
      const f3 = s3 - Math.floor(s3);
      pos[i * 3] = (f1 - 0.5) * 1.15;
      pos[i * 3 + 1] = f2 * 0.65;
      pos[i * 3 + 2] = (f3 - 0.5) * 0.9;
      phases[i] = f1 * Math.PI * 2;
      sizes[i] = 1.6 + f3 * 2.2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    return geo;
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0 },
    }),
    []
  );

  useFrame(({ clock }) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = reducedMotion ? 0 : clock.getElapsedTime();
    matRef.current.uniforms.uOpacity.value = Math.max(0, Math.min(1, openProgressRef.current * 1.25));
  });

  return (
    <points position={[0, baseY + 0.14, 0]} geometry={geometry}>
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={`
          attribute float aPhase;
          attribute float aSize;
          varying float vAlpha;
          uniform float uTime;
          void main() {
            vec3 p = position;
            p.y = mod(p.y + uTime * 0.035 + aPhase * 0.05, 0.72);
            p.x += sin(uTime * 0.45 + aPhase) * 0.03;
            vAlpha = sin(clamp(p.y / 0.72, 0.0, 1.0) * 3.14159) * (0.45 + 0.35 * sin(uTime * 1.1 + aPhase));
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_PointSize = aSize * (16.0 / max(-mv.z, 0.5));
            gl_Position = projectionMatrix * mv;
          }
        `}
        fragmentShader={`
          precision highp float;
          varying float vAlpha;
          uniform float uOpacity;
          void main() {
            float d = length(gl_PointCoord * 2.0 - 1.0);
            float a = exp(-(d * d) / 0.24) * vAlpha * uOpacity * 0.55;
            if (a < 0.01) discard;
            gl_FragColor = vec4(1.0, 0.91, 0.74, a);
          }
        `}
      />
    </points>
  );
}

/** Museum-grade symmetrical 3D hardcover portfolio book on an enchanted dark obsidian pedestal table */
export function EnchantedTableAndBook({
  openProgressRef,
  floorY,
  centerZ,
  reducedMotion,
}: EnchantedTableAndBookProps) {
  const runeMatRef = useRef<THREE.ShaderMaterial>(null);
  const bookCenterRef = useRef<THREE.Group>(null);
  const frontCoverPivotRef = useRef<THREE.Group>(null);
  const leftStackRef = useRef<THREE.Group>(null);
  const bookGlowRef = useRef<THREE.PointLight>(null);
  const turnRefs = useRef<Array<THREE.Mesh | null>>([]);

  // Clean flat XZ page geometries pivoted strictly at x = 0 (left spine edge)
  const { turnGeos, turnBases, innerLeftGeo } = useMemo(() => {
    const geos: THREE.PlaneGeometry[] = [];
    const bases: Float32Array[] = [];
    for (let i = 0; i < TURN_PAGES; i++) {
      const g = new THREE.PlaneGeometry(PAGE_W, PAGE_H, 16, 1);
      g.rotateX(-Math.PI / 2); // Lies flat in XZ, normal +Y, top = -Z
      g.translate(PAGE_W * 0.5, 0, 0); // Pivot edge strictly at x = 0
      geos.push(g);
      bases.push(new Float32Array((g.attributes.position as THREE.BufferAttribute).array));
    }

    // Mathematically verified inside-left endpaper geometry:
    // After parent cover rotates +PI around Z -> Normal = +Y, Right = +X, Up = -Z!
    const ilg = new THREE.PlaneGeometry(PAGE_W, PAGE_H, 1, 1);
    ilg.rotateX(Math.PI / 2);
    ilg.rotateY(Math.PI);

    return { turnGeos: geos, turnBases: bases, innerLeftGeo: ilg };
  }, []);

  const coverTex = useMemo(() => createCoverTexture(), []);
  const pageEdgeTex = useMemo(() => createPageEdgeTexture(), []);
  const leftPageTex = useMemo(() => createPageTexture('left'), []);
  const rightPageTex = useMemo(() => createPageTexture('right'), []);

  const runeUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uGlow: { value: 0.6 },
    }),
    []
  );

  useEffect(() => {
    return () => {
      coverTex.dispose();
      pageEdgeTex.dispose();
      leftPageTex.dispose();
      rightPageTex.dispose();
      turnGeos.forEach((g) => g.dispose());
      innerLeftGeo.dispose();
    };
  }, [coverTex, pageEdgeTex, leftPageTex, rightPageTex, turnGeos, innerLeftGeo]);

  useFrame(({ clock }) => {
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const open = THREE.MathUtils.clamp(openProgressRef.current, 0, 1);
    const smoothOpen = open * open * (3 - 2 * open);

    if (runeMatRef.current) {
      runeMatRef.current.uniforms.uTime.value = t;
      runeMatRef.current.uniforms.uGlow.value = 0.5 + smoothOpen * 0.72;
    }

    // 1. Dynamically center the book on the table:
    //    Closed (open=0): book spans [0..BOOK_W], so shift X = -BOOK_W * 0.5 -> DEAD CENTER!
    //    Open   (open=1): spine sits at X = 0, book spans [-BOOK_W..+BOOK_W] -> SYMMETRICAL!
    if (bookCenterRef.current) {
      bookCenterRef.current.position.x = THREE.MathUtils.lerp(-BOOK_W * 0.5, 0, smoothOpen);
    }

    // 2. Stage B (0.12 -> 0.66): Heavy front cover lifts very slowly, accelerates gently, settles cushioned flat
    const coverLocal = THREE.MathUtils.clamp((open - 0.12) / 0.54, 0, 1);
    const coverEased = coverLocal * coverLocal * coverLocal * (coverLocal * (coverLocal * 6 - 15) + 10);
    if (frontCoverPivotRef.current) {
      frontCoverPivotRef.current.rotation.z = coverEased * Math.PI * 0.99;
      frontCoverPivotRef.current.position.y = THREE.MathUtils.lerp(
        BOARD_T + PAGE_BLOCK_H + 0.008,
        BOARD_T + 0.002,
        coverEased
      );
    }

    // 3. Reveal solid left page block smoothly as cover opens
    if (leftStackRef.current) {
      const reveal = THREE.MathUtils.clamp((open - 0.40) / 0.46, 0, 1);
      leftStackRef.current.visible = reveal > 0.02;
      leftStackRef.current.scale.set(Math.max(0.001, reveal), Math.max(0.001, reveal), 1);
    }

    // 4. Warm golden inner light rising gracefully from the spine (balanced so text stays razor-sharp!)
    if (bookGlowRef.current) {
      bookGlowRef.current.intensity = 0.28 + Math.pow(smoothOpen, 1.2) * 1.45;
    }

    // 5. Stage C (0.34 -> 0.94): 5 slow, restrained sequential turning sheets with gentle paper arch
    for (let i = 0; i < TURN_PAGES; i++) {
      const mesh = turnRefs.current[i];
      if (!mesh) continue;

      const start = 0.34 + i * 0.092;
      const span = 0.34;
      const local = THREE.MathUtils.clamp((open - start) / span, 0, 1);
      const eased = local * local * local * (local * (local * 6 - 15) + 10);

      mesh.rotation.z = eased * Math.PI * 0.985;
      mesh.visible = open > 0.30 && local > 0.005 && eased < 0.995;

      const arch = Math.sin(eased * Math.PI) * 0.068;
      const geo = turnGeos[i];
      const attr = geo.attributes.position as THREE.BufferAttribute;
      const base = turnBases[i];
      for (let v = 0; v < attr.count; v++) {
        const bx = base[v * 3];
        const bz = base[v * 3 + 2];
        const u = THREE.MathUtils.clamp(bx / PAGE_W, 0, 1);
        attr.setXYZ(v, bx, Math.sin(u * Math.PI) * arch, bz);
      }
      attr.needsUpdate = true;
      geo.computeVertexNormals();
    }
  });

  const tableHeight = 0.92;
  const tableTopY = floorY + tableHeight;
  const bookBaseY = tableTopY + 0.008;

  return (
    <group position={[0, 0, centerZ]}>
      {/* Stepped Dark Obsidian Plinth Emerging From the Water */}
      <mesh position={[0, floorY + 0.04, 0]}>
        <cylinderGeometry args={[0.78, 0.92, 0.1, 8]} />
        <meshStandardMaterial color="#0b0f17" roughness={0.35} metalness={0.45} />
      </mesh>
      <mesh position={[0, floorY + 0.12, 0]}>
        <cylinderGeometry args={[0.42, 0.62, 0.1, 16]} />
        <meshStandardMaterial color="#141a24" roughness={0.38} metalness={0.4} />
      </mesh>

      {/* Sculpted Tapered Dark Polished Pedestal Column */}
      <mesh position={[0, floorY + 0.49, 0]}>
        <cylinderGeometry args={[0.17, 0.28, 0.68, 24]} />
        <meshStandardMaterial color="#18120e" roughness={0.34} metalness={0.28} />
      </mesh>

      {/* Brushed Antique-Brass Accent Collars */}
      <mesh position={[0, floorY + 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.255, 0.014, 10, 32]} />
        <meshStandardMaterial color="#c4a265" metalness={0.85} roughness={0.26} />
      </mesh>
      <mesh position={[0, floorY + 0.80, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.22, 0.014, 10, 32]} />
        <meshStandardMaterial color="#c4a265" metalness={0.85} roughness={0.26} />
      </mesh>

      {/* Circular Dark Obsidian Tabletop */}
      <mesh position={[0, tableTopY - 0.035, 0]}>
        <cylinderGeometry args={[1.08, 1.0, 0.07, 48]} />
        <meshStandardMaterial color="#0d1118" roughness={0.22} metalness={0.55} />
      </mesh>

      {/* Delicate Brushed Brass Outer Rim */}
      <mesh position={[0, tableTopY - 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.075, 0.012, 10, 64]} />
        <meshStandardMaterial color="#b99658" metalness={0.84} roughness={0.28} />
      </mesh>

      {/* Subtle Faint Glowing Inlaid Rune Ring on Tabletop */}
      <mesh position={[0, tableTopY + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.0, 2.0]} />
        <shaderMaterial
          ref={runeMatRef}
          vertexShader={RUNE_VERT}
          fragmentShader={RUNE_FRAG}
          uniforms={runeUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Subtle Warm Ambient Light Pool Rising From the Open Book */}
      <pointLight
        ref={bookGlowRef}
        position={[0, bookBaseY + 0.42, 0]}
        color="#ffe8bc"
        intensity={0.3}
        distance={5.8}
        decay={1.8}
      />

      {/* Restrained Delicate Floating Dust Motes Above the Open Book */}
      <DustMotes openProgressRef={openProgressRef} baseY={bookBaseY} reducedMotion={reducedMotion} />

      {/* SYMMETRICAL REAL 3D HARDCOVER PORTFOLIO BOOK */}
      <group ref={bookCenterRef} position={[-BOOK_W * 0.5, bookBaseY, 0]}>
        {/* Back Leather Hardcover (right side, resting solidly flat on table) */}
        <mesh position={[BOOK_W * 0.5, BOARD_T * 0.5, 0]}>
          <boxGeometry args={[BOOK_W, BOARD_T, BOOK_H]} />
          <meshStandardMaterial color="#0c1322" roughness={0.48} metalness={0.2} />
        </mesh>

        {/* Solid Right Page Block with Crisp Lined Cream Paper Edges */}
        <mesh position={[PAGE_W * 0.5 + 0.006, BOARD_T + PAGE_BLOCK_H * 0.5, 0]}>
          <boxGeometry args={[PAGE_W, PAGE_BLOCK_H, PAGE_H]} />
          <meshStandardMaterial map={pageEdgeTex} roughness={0.82} />
        </mesh>

        {/* Right Top Spread Page ("I build and solve them.") */}
        <mesh
          position={[PAGE_W * 0.5 + 0.006, BOARD_T + PAGE_BLOCK_H + 0.002, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[PAGE_W, PAGE_H]} />
          <meshStandardMaterial map={rightPageTex} roughness={0.76} />
        </mesh>

        {/* Solid Left Page Block (symmetrical counterpart revealed cleanly as cover opens!) */}
        <group ref={leftStackRef} position={[0, BOARD_T, 0]} visible={false}>
          <mesh position={[-(PAGE_W * 0.5 + 0.006), PAGE_BLOCK_H * 0.5, 0]}>
            <boxGeometry args={[PAGE_W, PAGE_BLOCK_H, PAGE_H]} />
            <meshStandardMaterial map={pageEdgeTex} roughness={0.82} />
          </mesh>
          <mesh
            position={[-(PAGE_W * 0.5 + 0.006), PAGE_BLOCK_H + 0.002, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[PAGE_W, PAGE_H]} />
            <meshStandardMaterial map={leftPageTex} roughness={0.76} />
          </mesh>
        </group>

        {/* Solid Curved Leather Spine Joint Along x = 0 (tucked cleanly beneath open pages!) */}
        <mesh position={[-0.004, BOARD_T * 0.52, 0]}>
          <boxGeometry args={[0.044, BOARD_T * 1.05, BOOK_H]} />
          <meshStandardMaterial color="#090f1b" roughness={0.44} metalness={0.22} />
        </mesh>
        {/* Brushed Gold Spine Accent Trim */}
        {[-0.22, 0, 0.22].map((bz, idx) => (
          <mesh key={idx} position={[-0.025, BOARD_T * 0.52, bz]}>
            <boxGeometry args={[0.006, BOARD_T * 0.9, 0.014]} />
            <meshStandardMaterial color="#d4b476" metalness={0.86} roughness={0.24} />
          </mesh>
        ))}

        {/* Sequential Curved Turning 3D Sheets Anchored at Spine x = 0 */}
        {turnGeos.map((geo, i) => (
          <mesh
            key={i}
            ref={(el) => {
              turnRefs.current[i] = el;
            }}
            geometry={geo}
            position={[0.004, BOARD_T + PAGE_BLOCK_H + 0.004 + (TURN_PAGES - i) * 0.003, 0]}
            visible={false}
          >
            <meshStandardMaterial color="#f5efe5" roughness={0.76} side={THREE.DoubleSide} />
          </mesh>
        ))}

        {/* Front Leather Hardcover Hinged Cleanly at Spine x = 0 */}
        <group
          ref={frontCoverPivotRef}
          position={[0, BOARD_T + PAGE_BLOCK_H + 0.008, 0]}
        >
          {/* Hardcover Board */}
          <mesh position={[BOOK_W * 0.5, BOARD_T * 0.5, 0]}>
            <boxGeometry args={[BOOK_W, BOARD_T, BOOK_H]} />
            <meshStandardMaterial color="#0c1322" roughness={0.46} metalness={0.22} />
          </mesh>

          {/* Outer Embossed Gold "H / PORTFOLIO" Crest */}
          <mesh
            position={[BOOK_W * 0.5, BOARD_T + 0.001, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[BOOK_W - 0.01, BOOK_H - 0.01]} />
            <meshStandardMaterial map={coverTex} roughness={0.42} metalness={0.28} />
          </mesh>

          {/* Inside-Left Endpaper (mathematically verified right-side-up when open!) */}
          <mesh
            geometry={innerLeftGeo}
            position={[BOOK_W * 0.5, -0.001, 0]}
          >
            <meshStandardMaterial map={leftPageTex} roughness={0.78} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
