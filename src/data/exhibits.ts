export interface Exhibit {
  id: number;
  side: -1 | 1;
  z: number;
  width: number;
  height: number;
  yCenter: number;
  texUrl: string;
  year: string;
  meta: string;
  title: string;
  note: string;
}

export const ARCH_TEXTURE_URL = '/assets/museum/tex-arch.jpg';

const PAINTING_TEXTURES = [
  '/assets/museum/tex-p1.jpg',
  '/assets/museum/tex-p2.jpg',
  '/assets/museum/tex-p3.jpg',
  '/assets/museum/tex-p4.jpg',
];

// Exact 6 exhibits (3 on the left, 3 on the right) positioned so ALL 6 are cleanly visible from the entrance
export const EXHIBITS: Exhibit[] = [
  {
    id: 0,
    side: -1,
    z: -8.6,
    width: 2.9,
    height: 1.92,
    yCenter: -0.14,
    texUrl: PAINTING_TEXTURES[0],
    year: '2025',
    meta: 'EXHIBIT 01 · NEURAL SYSTEMS\nTypeScript · Python · WebGL',
    title: 'Orbital Cognition Engine',
    note: 'Real-time multi-agent orchestration and streaming inference architecture built with TypeScript, Python, and WebGL telemetry.',
  },
  {
    id: 1,
    side: 1,
    z: -8.6,
    width: 2.9,
    height: 1.92,
    yCenter: -0.14,
    texUrl: PAINTING_TEXTURES[1],
    year: '2025',
    meta: 'EXHIBIT 02 · SPATIAL INTERACTION\nThree.js · GLSL · GSAP',
    title: 'Cinematic WebGL Canvas',
    note: 'GPU-accelerated 3D portfolio environments combining Three.js, custom GLSL shaders, and GSAP scroll choreography.',
  },
  {
    id: 2,
    side: -1,
    z: -17.2,
    width: 2.8,
    height: 1.86,
    yCenter: -0.14,
    texUrl: PAINTING_TEXTURES[2],
    year: '2025',
    meta: 'EXHIBIT 03 · APPLIED RESEARCH\nPyTorch · Vector UMAP',
    title: 'Latent Space Cartography',
    note: 'High-dimensional embedding visualizer for inspecting transformer attention heads and semantic clustering in real time.',
  },
  {
    id: 3,
    side: 1,
    z: -17.2,
    width: 2.8,
    height: 1.86,
    yCenter: -0.14,
    texUrl: PAINTING_TEXTURES[3],
    year: '2024',
    meta: 'EXHIBIT 04 · DISTRIBUTED INFRA\nRust · Edge Mesh',
    title: 'Zero-Latency Edge Mesh',
    note: 'Fault-tolerant event streaming pipeline designed for deterministic state sync across global edge nodes.',
  },
  {
    id: 4,
    side: -1,
    z: -25.8,
    width: 2.6,
    height: 1.76,
    yCenter: -0.14,
    texUrl: PAINTING_TEXTURES[3],
    year: '2024',
    meta: 'EXHIBIT 05 · DESIGN ENGINEERING\nReact · Tailwind · Tokens',
    title: 'Monolith Design System',
    note: 'Tokenized component architecture bridging Figma primitives directly to accessible React and Tailwind codebases.',
  },
  {
    id: 5,
    side: 1,
    z: -25.8,
    width: 2.6,
    height: 1.76,
    yCenter: -0.14,
    texUrl: PAINTING_TEXTURES[0],
    year: '2025',
    meta: 'EXHIBIT 06 · ARCHIVE FINALE\nArchitecture · Stillness',
    title: 'The Quiet Horizon',
    note: 'Minimalist digital architecture where engineering precision meets atmospheric stillness.',
  },
];
