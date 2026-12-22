import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { ARCH_TEXTURE_URL, EXHIBITS, type Exhibit } from '../../data/exhibits';
import { createSpotlightTexture, createWallTexture, createWoodTextures } from './proceduralTextures';
import { WaterSurface } from './WaterSurface';
import { OrangerieRoom } from './OrangerieRoom';

interface HallwaySceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  hoveredId: number | null;
  activeExhibit: Exhibit | null;
  onHoverExhibit: (id: number | null) => void;
  onSelectExhibit: (exhibit: Exhibit) => void;
  reducedMotion: boolean;
}

// Reference-matched wide-canal museum proportions (3 spacious pairs per side!)
const CORRIDOR_HALF_W = 5.6;
const WALL_TOP_Y = 7.6;
const FLOOR_Y = -2.0;
const WATER_HALF_W = 3.92;
const WALKWAY_W = CORRIDOR_HALF_W - WATER_HALF_W; // 1.68
const CORRIDOR_LEN = 31.5;
const ORANGERIE_CENTER_Z = -39.6; // Directly behind the arched doorway!
const WALL_H = WALL_TOP_Y - FLOOR_Y;
const WALL_CENTER_Y = (WALL_TOP_Y + FLOOR_Y) * 0.5;

function FramedPainting({
  exhibit,
  texture,
  spotTexture,
  isHovered,
  isActive,
  onHover,
  onSelect,
  reducedMotion,
}: {
  exhibit: Exhibit;
  texture: THREE.Texture | null;
  spotTexture: THREE.Texture;
  isHovered: boolean;
  isActive: boolean;
  onHover: (id: number | null) => void;
  onSelect: (exhibit: Exhibit) => void;
  reducedMotion: boolean;
}) {
  const { side, z, width, height, yCenter } = exhibit;
  const xWall = side * (CORRIDOR_HALF_W - 0.03);
  const rotY = side === -1 ? Math.PI / 2 : -Math.PI / 2;
  const artRef = useRef<THREE.Mesh>(null);

  const outerPad = 0.12;
  const innerMat = 0.035;
  const frameDepth = 0.11;
  const barY = height * 0.5 + 0.36;

  // Subtle "bring to life" breathing zoom when hovering the active painting
  useFrame(({ clock }) => {
    const mesh = artRef.current;
    if (!mesh) return;
    if (isActive && isHovered && !reducedMotion) {
      const s = 1.0 + 0.028 + Math.sin(clock.getElapsedTime() * 1.4) * 0.012;
      mesh.scale.set(s, s, 1);
    } else {
      mesh.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
    }
  });

  return (
    <group
      position={[xWall, yCenter, z]}
      rotation={[0, rotY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(exhibit.id);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHover(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(exhibit);
      }}
    >
      {/* Signature Cool Slate-Blue / Ivory Elliptical Gallery Spotlight Halo */}
      <mesh position={[0, 0.32, -0.005]}>
        <planeGeometry args={[width * 2.1, height * 2.75]} />
        <meshBasicMaterial
          map={spotTexture}
          transparent
          opacity={isHovered || isActive ? 1.0 : 0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Pale Champagne-Gold 3D Frame (Top, Bottom, Left, Right) */}
      <mesh position={[0, height * 0.5 + outerPad * 0.5 + innerMat, frameDepth * 0.5]} castShadow>
        <boxGeometry args={[width + (outerPad + innerMat) * 2, outerPad, frameDepth]} />
        <meshStandardMaterial
          color={isHovered || isActive ? '#ecdbb8' : '#d2bc92'}
          metalness={0.72}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, -(height * 0.5 + outerPad * 0.5 + innerMat), frameDepth * 0.5]} castShadow>
        <boxGeometry args={[width + (outerPad + innerMat) * 2, outerPad, frameDepth]} />
        <meshStandardMaterial
          color={isHovered || isActive ? '#e6d2aa' : '#b89f72'}
          metalness={0.72}
          roughness={0.34}
        />
      </mesh>
      <mesh position={[-(width * 0.5 + outerPad * 0.5 + innerMat), 0, frameDepth * 0.5]} castShadow>
        <boxGeometry args={[outerPad, height + innerMat * 2, frameDepth]} />
        <meshStandardMaterial
          color={isHovered || isActive ? '#e6d2aa' : '#c6ae82'}
          metalness={0.72}
          roughness={0.32}
        />
      </mesh>
      <mesh position={[width * 0.5 + outerPad * 0.5 + innerMat, 0, frameDepth * 0.5]} castShadow>
        <boxGeometry args={[outerPad, height + innerMat * 2, frameDepth]} />
        <meshStandardMaterial
          color={isHovered || isActive ? '#e6d2aa' : '#c6ae82'}
          metalness={0.72}
          roughness={0.32}
        />
      </mesh>

      {/* Crisp Dark Inner Shadow Liner Between Champagne Frame and Canvas */}
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[width + innerMat * 2.1, height + innerMat * 2.1]} />
        <meshBasicMaterial color="#05070c" />
      </mesh>

      {/* Painting Canvas Recessed Inside Frame (with subtle bring-to-life scale on hover!) */}
      <mesh ref={artRef} position={[0, 0, 0.032]}>
        <planeGeometry args={[width, height]} />
        {texture ? (
          <meshStandardMaterial
            map={texture}
            roughness={0.46}
            metalness={0.04}
            emissive="#ffffff"
            emissiveMap={texture}
            emissiveIntensity={isActive && isHovered ? 0.52 : isHovered ? 0.44 : 0.28}
          />
        ) : (
          <meshStandardMaterial color="#182032" roughness={0.5} />
        )}
      </mesh>

      {/* Tiny Champagne Brass Wall Plate Below Light Bar */}
      <mesh position={[0, barY - 0.16, 0.025]}>
        <boxGeometry args={[0.16, 0.055, 0.03]} />
        <meshStandardMaterial color="#d2bc92" metalness={0.78} roughness={0.28} />
      </mesh>

      {/* Angled Brass Mounting Arms */}
      <mesh position={[-width * 0.16, barY - 0.12, 0.17]} rotation={[0.58, 0, 0]}>
        <cylinderGeometry args={[0.011, 0.011, 0.28, 8]} />
        <meshStandardMaterial color="#b99f72" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[width * 0.16, barY - 0.12, 0.17]} rotation={[0.58, 0, 0]}>
        <cylinderGeometry args={[0.011, 0.011, 0.28, 8]} />
        <meshStandardMaterial color="#b99f72" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Slim Champagne-Warm Gallery Picture Light Tube */}
      <mesh position={[0, barY, 0.27]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.022, width * 0.52, 6, 12]} />
        <meshStandardMaterial
          color="#fff6e0"
          emissive="#ffe7b8"
          emissiveIntensity={isHovered || isActive ? 2.5 : 1.9}
          roughness={0.18}
        />
      </mesh>
    </group>
  );
}

/** Open extruded back wall flanking the semicircular doorway straight into the real 3D Orangerie Room */
function FarArchWall() {
  const { wallGeometry } = useMemo(() => {
    const outerW = CORRIDOR_HALF_W * 2;
    const archW = 4.3;
    const archHalfW = archW * 0.5;
    const archSpringY = FLOOR_Y + 2.25;

    const shape = new THREE.Shape();
    shape.moveTo(-outerW * 0.5, FLOOR_Y - 0.2);
    shape.lineTo(outerW * 0.5, FLOOR_Y - 0.2);
    shape.lineTo(outerW * 0.5, WALL_TOP_Y);
    shape.lineTo(-outerW * 0.5, WALL_TOP_Y);
    shape.closePath();

    // True open doorway hole revealing the curved 3D Orangerie room behind!
    const hole = new THREE.Path();
    hole.moveTo(-archHalfW, FLOOR_Y - 0.2);
    hole.lineTo(-archHalfW, archSpringY);
    hole.absarc(0, archSpringY, archHalfW, Math.PI, 0, true);
    hole.lineTo(archHalfW, FLOOR_Y - 0.2);
    hole.closePath();
    shape.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.03,
      bevelThickness: 0.03,
    });

    return { wallGeometry: geo };
  }, []);

  return (
    <group position={[0, 0, -CORRIDOR_LEN]}>
      {/* Solid Slate-Navy Back Wall Flanking Both Sides of the Arched Doorway */}
      <mesh geometry={wallGeometry} position={[0, 0, 0]}>
        <meshStandardMaterial color="#111e34" roughness={0.86} metalness={0.08} />
      </mesh>

      {/* Architectural Vertical Wall Piers / Seams Flanking the Doorway */}
      <mesh position={[-3.35, WALL_CENTER_Y, 0.46]}>
        <boxGeometry args={[0.05, WALL_H, 0.08]} />
        <meshStandardMaterial color="#060b14" roughness={0.9} metalness={0.1} />
      </mesh>
      <mesh position={[3.35, WALL_CENTER_Y, 0.46]}>
        <boxGeometry args={[0.05, WALL_H, 0.08]} />
        <meshStandardMaterial color="#060b14" roughness={0.9} metalness={0.1} />
      </mesh>
      {/* Corner Pilasters Connecting Side Walls to Back Wall Beside the Door */}
      <mesh position={[-CORRIDOR_HALF_W + 0.18, WALL_CENTER_Y, 0.42]}>
        <boxGeometry args={[0.36, WALL_H, 0.24]} />
        <meshStandardMaterial color="#0f1b2f" roughness={0.84} metalness={0.1} />
      </mesh>
      <mesh position={[CORRIDOR_HALF_W - 0.18, WALL_CENTER_Y, 0.42]}>
        <boxGeometry args={[0.36, WALL_H, 0.24]} />
        <meshStandardMaterial color="#0f1b2f" roughness={0.84} metalness={0.1} />
      </mesh>
    </group>
  );
}

/** Delicate sparse twinkling stars on the tall night-sky ceiling */
function CeilingStars({ reducedMotion }: { reducedMotion: boolean }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const count = 82;
    const pos = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 127.1 + 31.7) * 43758.5453;
      const s2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
      const s3 = Math.sin(i * 419.2 + 97.1) * 43758.5453;
      const f1 = s1 - Math.floor(s1);
      const f2 = s2 - Math.floor(s2);
      const f3 = s3 - Math.floor(s3);
      pos[i * 3] = (f1 - 0.5) * (CORRIDOR_HALF_W * 1.85);
      pos[i * 3 + 1] = WALL_TOP_Y - 0.1;
      pos[i * 3 + 2] = -(1.5 + f2 * (CORRIDOR_LEN - 2.6));
      sizes[i] = 1.4 + f3 * 2.0;
      phases[i] = f1 * Math.PI * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    return geo;
  }, []);

  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame(({ clock }) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = reducedMotion ? 0 : clock.getElapsedTime();
    }
  });

  return (
    <points geometry={geometry}>
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={`
          attribute float aSize;
          attribute float aPhase;
          varying float vTwinkle;
          uniform float uTime;
          void main() {
            vTwinkle = 0.55 + 0.45 * sin(uTime * 1.3 + aPhase);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = aSize * (20.0 / max(-mv.z, 1.0));
            gl_Position = projectionMatrix * mv;
          }
        `}
        fragmentShader={`
          precision highp float;
          varying float vTwinkle;
          void main() {
            float d = length(gl_PointCoord * 2.0 - 1.0);
            float a = exp(-(d * d) / 0.25) * vTwinkle;
            if (a < 0.01) discard;
            gl_FragColor = vec4(0.86, 0.92, 1.0, a);
          }
        `}
      />
    </points>
  );
}

export function HallwayScene({
  scrollProgressRef,
  hoveredId,
  activeExhibit,
  onHoverExhibit,
  onSelectExhibit,
  reducedMotion,
}: HallwaySceneProps) {
  const { camera, pointer, size } = useThree();
  const smoothZRef = useRef(0);
  const smoothMouseRef = useRef({ x: 0, y: 0 });

  // GSAP-animated camera fly-to state (0 = hallway scroll mode, 1 = focused straight-on painting!)
  const flyRef = useRef({ blend: 0, px: 0, py: 0.06, pz: 0, lx: 0, ly: -0.05, lz: -12 });

  const woodTextures = useMemo(() => createWoodTextures(), []);
  const wallTexture = useMemo(() => createWallTexture(), []);
  const spotTexture = useMemo(() => createSpotlightTexture(), []);
  const texLoader = useMemo(() => new THREE.TextureLoader(), []);

  const archTexture = useMemo(() => {
    const t = texLoader.load(ARCH_TEXTURE_URL);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    t.repeat.set(1, 0.91);
    t.offset.set(0, 0.09);
    return t;
  }, [texLoader]);

  const paintingTextures = useMemo(() => {
    const map: Record<string, THREE.Texture> = {};
    EXHIBITS.forEach((ex) => {
      if (!map[ex.texUrl]) {
        const t = texLoader.load(ex.texUrl);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        t.repeat.set(0.88, 0.88);
        t.offset.set(0.06, 0.06);
        map[ex.texUrl] = t;
      }
    });
    return map;
  }, [texLoader]);

  // Dynamic responsive FOV for narrow/portrait mobile screens
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (cam.isPerspectiveCamera) {
      const aspect = size.width / Math.max(size.height, 1);
      cam.fov = aspect < 0.85 ? 72 : aspect < 1.2 ? 60 : 54;
      cam.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height]);

  // Silky GSAP 3D Camera Fly-To when selecting/closing any painting directly inside the 3D scene!
  useEffect(() => {
    gsap.killTweensOf(flyRef.current);

    if (activeExhibit) {
      // Position straight-on facing the real 3D wall frame, revealing boardwalk & water reflection below!
      const targetPosX = activeExhibit.side * 0.45;
      const targetPosY = activeExhibit.yCenter - 0.12;
      const targetPosZ = activeExhibit.z;
      const lookX = activeExhibit.side * CORRIDOR_HALF_W;
      const lookY = activeExhibit.yCenter - 0.18;
      const lookZ = activeExhibit.z;

      if (reducedMotion) {
        Object.assign(flyRef.current, {
          blend: 1,
          px: targetPosX,
          py: targetPosY,
          pz: targetPosZ,
          lx: lookX,
          ly: lookY,
          lz: lookZ,
        });
      } else {
        gsap.to(flyRef.current, {
          blend: 1,
          px: targetPosX,
          py: targetPosY,
          pz: targetPosZ,
          lx: lookX,
          ly: lookY,
          lz: lookZ,
          duration: 1.15,
          ease: 'power3.inOut',
        });
      }
    } else {
      gsap.to(flyRef.current, {
        blend: 0,
        duration: reducedMotion ? 0 : 0.95,
        ease: 'power3.inOut',
      });
    }
  }, [activeExhibit, reducedMotion]);

  useEffect(() => {
    return () => {
      woodTextures.map.dispose();
      woodTextures.bumpMap.dispose();
      wallTexture.dispose();
      spotTexture.dispose();
    };
  }, [woodTextures, wallTexture, spotTexture]);

  useFrame(() => {
    // Scroll range 0..1 drives camera physically from z=0 THROUGH the archway (z=-31.5) into the Orangerie room (z=-35.8)!
    const targetZ = -scrollProgressRef.current * 35.8;
    smoothZRef.current += (targetZ - smoothZRef.current) * 0.085;

    const targetMx = reducedMotion ? 0 : pointer.x;
    const targetMy = reducedMotion ? 0 : pointer.y;
    smoothMouseRef.current.x += (targetMx - smoothMouseRef.current.x) * 0.06;
    smoothMouseRef.current.y += (targetMy - smoothMouseRef.current.y) * 0.06;

    const hallPosX = smoothMouseRef.current.x * 0.28;
    const hallPosY = 0.06 + smoothMouseRef.current.y * 0.14;
    const hallPosZ = smoothZRef.current;

    const hallLookX = smoothMouseRef.current.x * 0.18;
    const hallLookY = -0.05 + smoothMouseRef.current.y * 0.1;
    const hallLookZ = smoothZRef.current - 12;

    const b = flyRef.current.blend;
    camera.position.set(
      THREE.MathUtils.lerp(hallPosX, flyRef.current.px + smoothMouseRef.current.x * 0.12, b),
      THREE.MathUtils.lerp(hallPosY, flyRef.current.py + smoothMouseRef.current.y * 0.08, b),
      THREE.MathUtils.lerp(hallPosZ, flyRef.current.pz, b)
    );
    camera.lookAt(
      THREE.MathUtils.lerp(hallLookX, flyRef.current.lx, b),
      THREE.MathUtils.lerp(hallLookY, flyRef.current.ly, b),
      THREE.MathUtils.lerp(hallLookZ, flyRef.current.lz, b)
    );
  });

  // Recessed architectural wall panel grooves matching the 3 spacious pairs
  const panelGrooveZ = [-4.6, -12.9, -21.5, -28.6];

  return (
    <>
      <color attach="background" args={['#040812']} />
      <fog attach="fog" args={['#040812', 18, 44]} />

      {/* Reference-matched Slate-Blue & Warm Gallery Lighting */}
      <ambientLight intensity={0.85} color="#a4c0ed" />
      <hemisphereLight args={['#385588', '#52341f', 0.95]} />

      {/* Warm golden light pools washing the 3 pairs of paintings & teak walkways */}
      {[-8.6, -17.2, -25.8].map((pz, i) => (
        <pointLight
          key={i}
          position={[0, 1.15, pz]}
          color="#ffdea6"
          intensity={17}
          distance={19}
          decay={1.6}
        />
      ))}

      {/* Cool misty-blue glow radiating softly from the arched opening */}
      <pointLight
        position={[0, 1.1, -CORRIDOR_LEN + 1.2]}
        color="#a8ccff"
        intensity={22}
        distance={26}
        decay={1.55}
      />
      {/* Gentle luminous spill inside the Orangerie threshold so the arch glows from the entrance */}
      <pointLight
        position={[0, 1.2, -CORRIDOR_LEN - 2.2]}
        color="#b8d0e8"
        intensity={26}
        distance={24}
        decay={1.4}
      />

      {/* Tall Matte Slate-Navy Left & Right Walls */}
      <mesh
        position={[-CORRIDOR_HALF_W, WALL_CENTER_Y, -CORRIDOR_LEN * 0.5]}
        rotation={[0, Math.PI / 2, 0]}
        receiveShadow
      >
        <planeGeometry args={[CORRIDOR_LEN, WALL_H]} />
        <meshStandardMaterial map={wallTexture} roughness={0.88} metalness={0.08} />
      </mesh>
      <mesh
        position={[CORRIDOR_HALF_W, WALL_CENTER_Y, -CORRIDOR_LEN * 0.5]}
        rotation={[0, -Math.PI / 2, 0]}
        receiveShadow
      >
        <planeGeometry args={[CORRIDOR_LEN, WALL_H]} />
        <meshStandardMaterial map={wallTexture} roughness={0.88} metalness={0.08} />
      </mesh>

      {/* Crisp Vertical Wall Panel Seams */}
      {panelGrooveZ.map((pz, i) => (
        <group key={i}>
          <mesh position={[-CORRIDOR_HALF_W + 0.025, WALL_CENTER_Y, pz]}>
            <boxGeometry args={[0.04, WALL_H, 0.055]} />
            <meshStandardMaterial color="#060b14" roughness={0.9} metalness={0.1} />
          </mesh>
          <mesh position={[CORRIDOR_HALF_W - 0.025, WALL_CENTER_Y, pz]}>
            <boxGeometry args={[0.04, WALL_H, 0.055]} />
            <meshStandardMaterial color="#060b14" roughness={0.9} metalness={0.1} />
          </mesh>
        </group>
      ))}

      {/* Night-Sky Ceiling + Twinkling Stars */}
      <mesh position={[0, WALL_TOP_Y, -CORRIDOR_LEN * 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[CORRIDOR_HALF_W * 2, CORRIDOR_LEN]} />
        <meshBasicMaterial color="#02050b" />
      </mesh>
      <CeilingStars reducedMotion={reducedMotion} />

      {/* Narrow Warm Honey-Walnut / Teak Side Walkways */}
      <mesh
        position={[-(WATER_HALF_W + WALKWAY_W * 0.5), FLOOR_Y, -CORRIDOR_LEN * 0.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[WALKWAY_W, CORRIDOR_LEN]} />
        <meshStandardMaterial
          map={woodTextures.map}
          bumpMap={woodTextures.bumpMap}
          bumpScale={0.035}
          roughness={0.48}
          metalness={0.1}
        />
      </mesh>
      <mesh
        position={[WATER_HALF_W + WALKWAY_W * 0.5, FLOOR_Y, -CORRIDOR_LEN * 0.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[WALKWAY_W, CORRIDOR_LEN]} />
        <meshStandardMaterial
          map={woodTextures.map}
          bumpMap={woodTextures.bumpMap}
          bumpScale={0.035}
          roughness={0.48}
          metalness={0.1}
        />
      </mesh>

      {/* Subtle Dark Edge Lip on Walkways Meeting the Water */}
      <mesh position={[-WATER_HALF_W, FLOOR_Y + 0.02, -CORRIDOR_LEN * 0.5]}>
        <boxGeometry args={[0.06, 0.04, CORRIDOR_LEN]} />
        <meshStandardMaterial color="#382214" roughness={0.6} metalness={0.2} />
      </mesh>
      <mesh position={[WATER_HALF_W, FLOOR_Y + 0.02, -CORRIDOR_LEN * 0.5]}>
        <boxGeometry args={[0.06, 0.04, CORRIDOR_LEN]} />
        <meshStandardMaterial color="#382214" roughness={0.6} metalness={0.2} />
      </mesh>

      {/* Wide Central Reflective Canal + Intricate Cream-Gold Ripple Lace & Lotus Blooms */}
      <WaterSurface
        floorY={FLOOR_Y - 0.02}
        waterHalfW={WATER_HALF_W}
        length={CORRIDOR_LEN}
        archTexture={archTexture}
        reducedMotion={reducedMotion}
      />

      {/* Open Extruded Back Wall with Flanking Piers & Doorway */}
      <FarArchWall />

      {/* REAL 3D Curved Orangerie Oval Mural Room Directly Behind the Archway! */}
      <OrangerieRoom
        archTexture={archTexture}
        floorY={FLOOR_Y - 0.02}
        centerZ={ORANGERIE_CENTER_Z}
        reducedMotion={reducedMotion}
      />

      {/* 6 Real 3D Champagne-Gold Framed Paintings (3 per side) */}
      {EXHIBITS.map((exhibit) => (
        <FramedPainting
          key={exhibit.id}
          exhibit={exhibit}
          texture={paintingTextures[exhibit.texUrl] || null}
          spotTexture={spotTexture}
          isHovered={hoveredId === exhibit.id}
          isActive={activeExhibit?.id === exhibit.id}
          onHover={onHoverExhibit}
          onSelect={onSelectExhibit}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}
