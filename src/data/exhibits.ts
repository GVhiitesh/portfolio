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
  details: string[];
}

export const ARCH_TEXTURE_URL = '/assets/museum/tex-arch.jpg';

// Exact 6 portfolio impressionist oil paintings assigned in sequence (3 left, 3 right)
export const EXHIBITS: Exhibit[] = [
  {
    id: 0,
    side: -1,
    z: -8.5,
    width: 2.9,
    height: 1.92,
    yCenter: -0.14,
    texUrl: '/assets/museum/about-me.jpg',
    year: '01',
    meta: 'ABOUT ME · THE JOURNEY',
    title: 'ABOUT ME',
    note: 'An aspiring software and AI developer driven by curiosity, creativity, and the desire to build meaningful technology that solves real-world problems.',
    details: [
      'Focus: Full-stack engineering & applied AI',
      'Approach: Thoughtful design paired with clean architecture',
      'Mindset: Continuously learning and shipping',
    ],
  },
  {
    id: 1,
    side: 1,
    z: -8.5,
    width: 2.9,
    height: 1.92,
    yCenter: -0.14,
    texUrl: '/assets/museum/the-craft.jpg',
    year: '02',
    meta: 'THE CRAFT · SKILLS & TECHNOLOGY',
    title: 'THE CRAFT',
    note: 'From programming fundamentals to modern web frameworks and 3D graphics, constantly refining the craft of writing reliable, expressive software.',
    details: [
      'Languages: TypeScript, Python, JavaScript, SQL',
      'Frontend: React, Vite, Three.js, GSAP',
      'Backend & Tools: Node.js, Git, REST APIs, Cloud',
    ],
  },
  {
    id: 2,
    side: -1,
    z: -20.0,
    width: 2.8,
    height: 1.86,
    yCenter: -0.14,
    texUrl: '/assets/museum/the-creations.jpg',
    year: '03',
    meta: 'THE CREATIONS · PROJECTS',
    title: 'THE CREATIONS',
    note: 'Turning ideas into interactive applications, useful developer tools, and immersive digital experiences that bring technology to life.',
    details: [
      'Interactive 3D web experiences & custom shaders',
      'Practical full-stack tools built end-to-end',
      'Open-source experiments available on GitHub',
    ],
  },
  {
    id: 3,
    side: 1,
    z: -20.0,
    width: 2.8,
    height: 1.86,
    yCenter: -0.14,
    texUrl: '/assets/museum/the-frontier.jpg',
    year: '04',
    meta: 'THE FRONTIER · AI & INNOVATION',
    title: 'THE FRONTIER',
    note: 'Exploring artificial intelligence, large language models, and new possibilities at the intersection of human creativity and intelligent software.',
    details: [
      'LLM workflows, prompting & agentic tooling',
      'Blending AI capabilities into clean interfaces',
      'Curiosity-driven research and prototyping',
    ],
  },
  {
    id: 4,
    side: -1,
    z: -31.5,
    width: 2.6,
    height: 1.76,
    yCenter: -0.14,
    texUrl: '/assets/museum/the-journey.jpg',
    year: '05',
    meta: 'THE JOURNEY · EXPERIENCE & GROWTH',
    title: 'THE JOURNEY',
    note: 'Growing as an engineer through hands-on projects, collaborative problem-solving, hackathons, and embracing every technical challenge along the way.',
    details: [
      'Built through real projects and iterations',
      'Collaborative teamwork & version control discipline',
      'Turning complex bugs into lasting lessons',
    ],
  },
  {
    id: 5,
    side: 1,
    z: -31.5,
    width: 2.6,
    height: 1.76,
    yCenter: -0.14,
    texUrl: '/assets/museum/the-horizon.jpg',
    year: '06',
    meta: 'THE HORIZON · FUTURE & VISION',
    title: 'THE HORIZON',
    note: 'Looking beyond what exists today, with a vision to create thoughtful, resilient technology that leaves a lasting, positive impact.',
    details: [
      'Goal: Engineer impactful AI-powered products',
      'Vision: Technology that feels effortless & human',
      'Next chapter: Open to ambitious collaborations',
    ],
  },
];
