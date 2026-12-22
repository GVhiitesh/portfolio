import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface OrangerieRoomProps {
  archTexture: THREE.Texture | null;
  floorY: number;
  centerZ: number;
  reducedMotion: boolean;
}

const OVAL_WATER_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const OVAL_WATER_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform sampler2D uArchTex;
  uniform float uHasArch;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);

    float wave = sin(p.y * 14.0 - uTime * 1.1 + p.x * 5.0) * 0.015
      + cos(p.x * 11.0 + uTime * 0.85 - p.y * 7.0) * 0.01;

    vec3 base = mix(vec3(0.025, 0.036, 0.048), vec3(0.012, 0.018, 0.024), clamp(r, 0.0, 1.0));
    if (uHasArch > 0.5) {
      vec2 rUv = clamp(vUv + vec2(wave, wave * 0.65), 0.02, 0.98);
      vec3 mural = texture2D(uArchTex, rUv).rgb;
      base = mix(base, mural * 0.42, 0.58 * (1.0 - smoothstep(0.55, 1.0, r)));
    }

    float shimmer = pow(max(0.0, sin(r * 22.0 - uTime * 1.2 + p.x * 6.0)), 14.0);
    base += vec3(0.78, 0.68, 0.48) * shimmer * 0.08;

    gl_FragColor = vec4(base, 1.0);
  }
`;

/** True 3D curved Orangerie-style panoramic mural room directly behind the far archway */
export function OrangerieRoom({
  archTexture,
  floorY,
  centerZ,
  reducedMotion,
}: OrangerieRoomProps) {
  const radius = 8.4;
  const wallHeight = 7.4;
  const waterMatRef = useRef<THREE.ShaderMaterial>(null);
  const lotusRef = useRef<THREE.Group>(null);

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
    if (waterMatRef.current) {
      waterMatRef.current.uniforms.uTime.value = t;
      waterMatRef.current.uniforms.uHasArch.value = archTexture ? 1.0 : 0.0;
      if (archTexture) waterMatRef.current.uniforms.uArchTex.value = archTexture;
    }
    if (lotusRef.current) {
      lotusRef.current.position.y = floorY + 0.04 + Math.sin(t * 0.9) * 0.015;
      lotusRef.current.rotation.y = Math.sin(t * 0.3) * 0.08;
    }
  });

  // Arc spanning ~260° curving gracefully behind the archway opening
  const thetaStart = Math.PI * 0.28;
  const thetaLength = Math.PI * 1.44;

  return (
    <group position={[0, 0, centerZ]}>
      {/* Warm Atmospheric Gallery Fill Inside the Oval Room */}
      <pointLight position={[0, 3.2, 0.5]} color="#f5e9d0" intensity={12} distance={20} decay={1.5} />

      {/* Curved Panoramic Mural Wall (BackSide so camera sees inside!) */}
      <mesh position={[0, floorY + wallHeight * 0.5, 0]}>
        <cylinderGeometry args={[radius, radius, wallHeight, 64, 1, true, thetaStart, thetaLength]} />
        {archTexture ? (
          <meshBasicMaterial map={archTexture} side={THREE.BackSide} />
        ) : (
          <meshBasicMaterial color="#1f2c3c" side={THREE.BackSide} />
        )}
      </mesh>

      {/* Curved Top Dark-and-Gold Architectural Trim */}
      <mesh position={[0, floorY + wallHeight - 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius - 0.06, 0.09, 10, 64]} />
        <meshStandardMaterial color="#b99658" metalness={0.78} roughness={0.32} />
      </mesh>

      {/* Curved Bottom Dark-and-Gold Architectural Trim Above Water */}
      <mesh position={[0, floorY + 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius - 0.06, 0.1, 10, 64]} />
        <meshStandardMaterial color="#a8864a" metalness={0.78} roughness={0.35} />
      </mesh>

      {/* Dark Shadow Base Skirting */}
      <mesh position={[0, floorY + 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius - 0.08, 0.14, 8, 64]} />
        <meshStandardMaterial color="#0b0d12" roughness={0.9} />
      </mesh>

      {/* Subtle Dark Dome Ceiling */}
      <mesh position={[0, floorY + wallHeight, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[radius + 0.2, 48]} />
        <meshBasicMaterial color="#080b10" />
      </mesh>

      {/* Circular Dark Reflective Water Floor */}
      <mesh position={[0, floorY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[radius + 0.2, 48]} />
        <shaderMaterial
          ref={waterMatRef}
          vertexShader={OVAL_WATER_VERT}
          fragmentShader={OVAL_WATER_FRAG}
          uniforms={uniforms}
        />
      </mesh>

      {/* Prominent Foreground 3D Pink Lotus Blossom Inside the Oval Room */}
      <group ref={lotusRef} position={[2.2, floorY + 0.04, 1.8]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.72, 24, 0.25, Math.PI * 2 - 0.5]} />
          <meshStandardMaterial color="#182b20" roughness={0.6} />
        </mesh>
        {Array.from({ length: 8 }).map((_, k) => {
          const ang = (k / 8) * Math.PI * 2;
          return (
            <mesh
              key={`ro-${k}`}
              position={[Math.cos(ang) * 0.24, 0.05, Math.sin(ang) * 0.24]}
              rotation={[0.92, -ang + Math.PI / 2, 0]}
              scale={[0.8, 0.34, 1.5]}
            >
              <sphereGeometry args={[0.14, 10, 8]} />
              <meshStandardMaterial
                color={k % 2 === 0 ? '#ecb2c2' : '#f9d4de'}
                emissive="#582635"
                emissiveIntensity={0.42}
                roughness={0.4}
              />
            </mesh>
          );
        })}
        {Array.from({ length: 6 }).map((_, k) => {
          const ang = (k / 6) * Math.PI * 2 + 0.35;
          return (
            <mesh
              key={`ri-${k}`}
              position={[Math.cos(ang) * 0.14, 0.09, Math.sin(ang) * 0.14]}
              rotation={[0.5, -ang + Math.PI / 2, 0]}
              scale={[0.7, 0.38, 1.25]}
            >
              <sphereGeometry args={[0.11, 10, 8]} />
              <meshStandardMaterial
                color="#fee8ef"
                emissive="#724452"
                emissiveIntensity={0.35}
                roughness={0.36}
              />
            </mesh>
          );
        })}
        <mesh position={[0, 0.12, 0]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color="#f0c862" emissive="#c49428" emissiveIntensity={0.75} />
        </mesh>
      </group>
    </group>
  );
}
