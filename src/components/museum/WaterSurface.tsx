import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface WaterSurfaceProps {
  floorY: number;
  waterHalfW: number;
  length: number;
  archTexture: THREE.Texture | null;
  reducedMotion: boolean;
}

const WATER_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATER_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  uniform float uTime;
  uniform sampler2D uArchTex;
  uniform float uHasArch;

  // Compact smooth value noise for authentic organic water ripple lace
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.04 + vec2(1.7, -1.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    // vUv.x across water width [0..1], vUv.y along hallway [0=far, 1=near]
    float xCentered = (vUv.x - 0.5) * 2.0;
    float distFactor = smoothstep(0.0, 1.0, 1.0 - vUv.y); // 0=near camera, 1=far arch

    // Organic animated ripple field matching the reference video's dark rippling canal
    vec2 flowUv = vec2(vWorldPos.x * 1.45, vWorldPos.z * 0.92 + uTime * 0.16);
    float n1 = fbm(flowUv * 1.8 + vec2(0.0, uTime * 0.08));
    float n2 = fbm(flowUv * 3.6 - vec2(uTime * 0.06, uTime * 0.11));
    float rippleWave = (n1 - 0.5) * 0.7 + (n2 - 0.5) * 0.3;

    // Very dark high-contrast obsidian water base (matching Monet 100 canal)
    vec3 obsidian = vec3(0.008, 0.011, 0.018);
    vec3 deepSlate = vec3(0.018, 0.028, 0.042);
    vec3 color = mix(obsidian, deepSlate, distFactor * 0.65);

    // 1. Crisp wavy vertical reflection of the distant arched vista pouring down center
    if (uHasArch > 0.5) {
      float archSway = sin(vWorldPos.z * 1.9 - uTime * 1.1) * 0.036 + rippleWave * 0.075;
      vec2 reflUv;
      reflUv.x = clamp(0.5 + xCentered * 0.72 + archSway, 0.02, 0.98);
      reflUv.y = clamp(0.92 - distFactor * 0.72 + rippleWave * 0.04, 0.05, 0.92);
      vec3 archCol = texture2D(uArchTex, reflUv).rgb;
      float centerWidth = 0.48 - 0.16 * (1.0 - distFactor);
      float archMask = smoothstep(0.04, 0.92, distFactor) * (1.0 - smoothstep(centerWidth * 0.52, centerWidth, abs(xCentered + archSway * 0.6)));
      color += archCol * archMask * (0.62 + 0.16 * n1);
    }

    // 2. Crisp wavy S-curve golden reflections along left & right edges under each painting
    float edgeBandPos = 0.74;
    float sCurve = sin(vWorldPos.z * 1.45 + uTime * 0.75 + rippleWave * 2.8) * 0.055;
    float dEdge = abs(abs(xCentered + sCurve * 0.5) - edgeBandPos);
    float ribbonMask = exp(-(dEdge * dEdge) / 0.011);

    // Modulate intensity along Z to echo the 3 pairs of framed paintings
    float pZ[3];
    pZ[0] = -8.5;
    pZ[1] = -20.0;
    pZ[2] = -31.5;
    float paintGlow = 0.0;
    for (int i = 0; i < 3; i++) {
      float dz = abs(vWorldPos.z - pZ[i]);
      paintGlow += exp(-(dz * dz) / 4.0);
    }
    vec3 goldRefl = mix(vec3(0.84, 0.64, 0.36), vec3(0.96, 0.84, 0.58), n2);
    color += goldRefl * ribbonMask * (0.28 + 0.68 * paintGlow) * (0.65 + 0.45 * n1);

    // Soft secondary sage/blue paint reflection smear right beside the gold ribbons
    float dEdgeInner = abs(abs(xCentered + sCurve * 0.65) - (edgeBandPos - 0.14));
    float innerRibbon = exp(-(dEdgeInner * dEdgeInner) / 0.015);
    color += vec3(0.36, 0.48, 0.46) * innerRibbon * (0.16 + 0.28 * paintGlow);

    // 3. Crisp cream-gold organic ripple lace across obsidian water (zero white horizon speckles)
    float laceInput = n1 * 4.2 + n2 * 2.4;
    float crest = smoothstep(0.915, 0.992, abs(sin(laceInput * 3.14159)));
    float nearMask = smoothstep(0.58, 0.02, distFactor);
    vec3 laceColor = mix(vec3(0.54, 0.49, 0.38), vec3(0.84, 0.72, 0.48), ribbonMask);
    color += laceColor * crest * (0.38 * nearMask);

    // Subtle dark contact AO shadow right along both wooden walkway edges
    float edgeAO = 1.0 - 0.62 * smoothstep(0.88, 1.0, abs(xCentered));
    color *= edgeAO;

    gl_FragColor = vec4(color, 1.0);
  }
`;

interface LilyDef {
  x: number;
  z: number;
  radius: number;
  rotY: number;
  hasBloom: boolean;
  phase: number;
}

export function WaterSurface({
  floorY,
  waterHalfW,
  length,
  archTexture,
  reducedMotion,
}: WaterSurfaceProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const lilyRefs = useRef<Array<THREE.Group | null>>([]);

  // Sculpted tapered curved lotus petal geometry (realistic pointed teardrop silhouette)
  const petalGeometry = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(0.28, 0.18, 0.34, 0.62, 0, 1.0);
    s.bezierCurveTo(-0.34, 0.62, -0.28, 0.18, 0, 0);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.035,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 2,
      curveSegments: 10,
    });
    // Curve the petal slightly upward along its length like a real water lily petal
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const cup = (y * y) * 0.22 + (x * x) * 0.35;
      pos.setZ(i, z + cup);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Curated lush placement echoing the reference video (fewer, larger, dramatic pink lotus blooms!)
  const lilies = useMemo<LilyDef[]>(() => {
    const curated: Array<[number, number, number, boolean]> = [
      [1.45, -6.4, 0.36, true],
      [-1.05, -8.8, 0.32, true],
      [1.7, -12.6, 0.28, true],
      [-1.65, -16.8, 0.26, true],
      [0.85, -20.5, 0.22, true],
      [-0.55, -21.8, 0.20, false],
      [2.1, -9.8, 0.24, false],
      [-2.15, -5.2, 0.25, false],
    ];
    return curated.map(([x, z, radius, hasBloom], i) => ({
      x,
      z,
      radius,
      rotY: i * 1.37,
      hasBloom,
      phase: i * 1.25,
    }));
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uArchTex: { value: archTexture || new THREE.Texture() },
      uHasArch: { value: archTexture ? 1.0 : 0.0 },
    }),
    [archTexture]
  );

  useFrame(({ clock }) => {
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = t;
      materialRef.current.uniforms.uHasArch.value = archTexture ? 1.0 : 0.0;
      if (archTexture) {
        materialRef.current.uniforms.uArchTex.value = archTexture;
      }
    }

    lilies.forEach((lily, i) => {
      const grp = lilyRefs.current[i];
      if (!grp) return;
      grp.position.x = lily.x + Math.sin(t * 0.55 + lily.phase) * 0.05;
      grp.position.y = floorY + 0.015 + Math.sin(t * 0.95 + lily.phase) * 0.008;
      grp.rotation.y = lily.rotY + Math.sin(t * 0.35 + lily.phase) * 0.06;
    });
  });

  return (
    <group>
      {/* Wide Central Reflective Rippling Water Canal */}
      <mesh position={[0, floorY, -length * 0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[waterHalfW * 2, length, 1, 1]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={WATER_VERTEX_SHADER}
          fragmentShader={WATER_FRAGMENT_SHADER}
          uniforms={uniforms}
        />
      </mesh>

      {/* Lush Multi-Petal Pink/Blush Lotus Blossoms & Soft Water Reflections */}
      {lilies.map((lily, i) => (
        <group
          key={i}
          ref={(el) => {
            lilyRefs.current[i] = el;
          }}
          position={[lily.x, floorY + 0.015, lily.z]}
          rotation={[0, lily.rotY, 0]}
        >
          {/* Soft pink bloom reflection halo on the dark water beneath */}
          {lily.hasBloom && (
            <mesh position={[0, -0.005, 0.25]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[lily.radius * 0.95, 16]} />
              <meshBasicMaterial
                color="#d88aa0"
                transparent
                opacity={0.18}
                depthWrite={false}
              />
            </mesh>
          )}

          {/* Dark Mossy Notched Lily Pad */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[lily.radius * 1.15, 22, 0.25, Math.PI * 2 - 0.5]} />
            <meshStandardMaterial color="#182b20" roughness={0.62} metalness={0.05} />
          </mesh>

          {/* 3-Tiered Sculpted Pink/Blush Lotus Petals */}
          {lily.hasBloom && (
            <group position={[0, 0.03, 0]}>
              {/* Outer 8 wide softly-opened blush petals */}
              {Array.from({ length: 8 }).map((_, k) => {
                const ang = (k / 8) * Math.PI * 2;
                return (
                  <mesh
                    key={`o-${k}`}
                    geometry={petalGeometry}
                    position={[
                      Math.cos(ang) * lily.radius * 0.08,
                      0,
                      Math.sin(ang) * lily.radius * 0.08,
                    ]}
                    rotation={[-1.08, -ang + Math.PI / 2, 0]}
                    scale={lily.radius * 0.56}
                  >
                    <meshStandardMaterial
                      color={k % 2 === 0 ? '#e3a1b5' : '#f2c5d2'}
                      emissive="#4a1e2b"
                      emissiveIntensity={0.34}
                      roughness={0.38}
                    />
                  </mesh>
                );
              })}

              {/* Middle 8 rose-blush petals */}
              {Array.from({ length: 8 }).map((_, k) => {
                const ang = (k / 8) * Math.PI * 2 + Math.PI / 8;
                return (
                  <mesh
                    key={`m-${k}`}
                    geometry={petalGeometry}
                    position={[
                      Math.cos(ang) * lily.radius * 0.06,
                      0.025,
                      Math.sin(ang) * lily.radius * 0.06,
                    ]}
                    rotation={[-0.72, -ang + Math.PI / 2, 0]}
                    scale={lily.radius * 0.46}
                  >
                    <meshStandardMaterial
                      color={k % 2 === 0 ? '#f6d2dc' : '#ecadc0'}
                      emissive="#5c2838"
                      emissiveIntensity={0.32}
                      roughness={0.34}
                    />
                  </mesh>
                );
              })}

              {/* Inner 6 upright cupped ivory-pink petals */}
              {Array.from({ length: 6 }).map((_, k) => {
                const ang = (k / 6) * Math.PI * 2 + 0.35;
                return (
                  <mesh
                    key={`i-${k}`}
                    geometry={petalGeometry}
                    position={[
                      Math.cos(ang) * lily.radius * 0.04,
                      0.045,
                      Math.sin(ang) * lily.radius * 0.04,
                    ]}
                    rotation={[-0.36, -ang + Math.PI / 2, 0]}
                    scale={lily.radius * 0.34}
                  >
                    <meshStandardMaterial
                      color="#fff0f4"
                      emissive="#6e3e4d"
                      emissiveIntensity={0.3}
                      roughness={0.32}
                    />
                  </mesh>
                );
              })}

              {/* Warm Golden Stamen Core + Tiny Stamen Cluster */}
              <mesh position={[0, 0.075, 0]} scale={[1, 0.72, 1]}>
                <sphereGeometry args={[lily.radius * 0.095, 10, 10]} />
                <meshStandardMaterial
                  color="#f0c85c"
                  emissive="#c49222"
                  emissiveIntensity={0.78}
                  roughness={0.3}
                />
              </mesh>
              {Array.from({ length: 8 }).map((_, s) => {
                const a = (s / 8) * Math.PI * 2;
                return (
                  <mesh
                    key={`st-${s}`}
                    position={[
                      Math.cos(a) * lily.radius * 0.11,
                      0.095,
                      Math.sin(a) * lily.radius * 0.11,
                    ]}
                  >
                    <cylinderGeometry args={[0.004, 0.004, lily.radius * 0.11, 5]} />
                    <meshStandardMaterial
                      color="#ffd978"
                      emissive="#c49222"
                      emissiveIntensity={0.65}
                    />
                  </mesh>
                );
              })}
            </group>
          )}
        </group>
      ))}
    </group>
  );
}
