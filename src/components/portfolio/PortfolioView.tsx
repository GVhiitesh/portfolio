import { useEffect, useRef } from 'react';
import { EXHIBITS } from '../../data/exhibits';

interface PortfolioViewProps {
  /** 0 = hidden (still in 3D book), 1 = fully transformed into portfolio page */
  revealOpacity: number;
  interactive: boolean;
  onReturnToGallery: () => void;
}

const SKILLS = [
  {
    group: 'Languages',
    items: ['TypeScript', 'Python', 'Rust', 'SQL', 'GLSL', 'Bash'],
  },
  {
    group: 'Frontend & 3D',
    items: ['React', 'Vite', 'Three.js', 'React Three Fiber', 'GSAP', 'Tailwind CSS'],
  },
  {
    group: 'Backend & Cloud',
    items: ['Node.js', 'PostgreSQL', 'Redis', 'Docker', 'Kubernetes', 'AWS / CI-CD'],
  },
  {
    group: 'AI & Systems',
    items: ['PyTorch', 'LLM Orchestration', 'Vector Search', 'WebAudio DSP', 'AST Tooling'],
  },
];

const RESEARCH_ITEMS = [
  {
    year: '2025',
    title: 'Latent Space Cartography',
    area: 'Interpretability · Embeddings',
    summary:
      'Interactive high-dimensional embedding visualizer for inspecting transformer attention heads, semantic drift, and cluster geometry in real time.',
  },
  {
    year: '2025',
    title: 'Multi-Agent Streaming Inference',
    area: 'Distributed AI · Systems',
    summary:
      'Low-latency orchestration pipeline coordinating tool-using agents with deterministic event replay, telemetry streams, and structured fallbacks.',
  },
  {
    year: '2024',
    title: 'Lightweight Typed Graph Runtime',
    area: 'Compilers · Static Analysis',
    summary:
      'Minimal AST verification and reactive graph scheduler ensuring type-safe execution across client-side visualization workflows.',
  },
];

const EXPERIENCE = [
  {
    period: '2024 — Present',
    role: 'Full-Stack & Systems Engineer',
    org: 'Independent · Open Source',
    detail:
      'Designing and shipping production web applications, real-time 3D interactive experiences, developer tooling, and cloud deployment pipelines.',
  },
  {
    period: '2023 — 2024',
    role: 'Cloud & DevOps Builder',
    org: 'Engineering Projects & Research',
    detail:
      'Containerized microservices, automated CI/CD workflows, observability dashboards, and edge-distributed state synchronization.',
  },
  {
    period: 'Highlights',
    role: 'Selected Achievements',
    org: 'Web · Systems · AI',
    detail:
      'Built custom WebGL/GLSL shader galleries running at 60 FPS, open-source developer tools, and full-stack AI workflows.',
  },
];

export function PortfolioView({
  revealOpacity,
  interactive,
  onReturnToGallery,
}: PortfolioViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Reset internal scroll to top cleanly when revealed
  useEffect(() => {
    if (interactive && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [interactive]);

  // Smooth bidirectional return: scrolling up at scrollTop === 0 gently returns to the 3D open book
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !interactive) return;

    const handleWheel = (e: WheelEvent) => {
      if (el.scrollTop <= 2 && e.deltaY < -40) {
        onReturnToGallery();
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: true });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [interactive, onReturnToGallery]);

  if (revealOpacity <= 0.01) return null;

  return (
    <div
      ref={scrollRef}
      className="portfolio-paper-shell"
      style={{
        opacity: revealOpacity,
        pointerEvents: interactive ? 'auto' : 'none',
        transform: `scale(${(0.96 + revealOpacity * 0.04).toFixed(4)})`,
      }}
      aria-hidden={!interactive}
    >
      {/* Minimal Editorial Sticky Top Bar */}
      <header className="pf-header">
        <button type="button" className="pf-back-link" onClick={onReturnToGallery}>
          ← Gallery
        </button>
        <span className="pf-wordmark">HIITESH</span>
        <nav className="pf-nav" aria-label="Portfolio sections">
          <a href="#pf-about">About</a>
          <a href="#pf-projects">Projects</a>
          <a href="#pf-research">Research</a>
          <a href="#pf-contact">Contact</a>
        </nav>
      </header>

      <main className="pf-main">
        {/* 1. Hero / Introduction */}
        <section className="pf-hero" id="pf-top">
          <p className="pf-kicker">EDITION 2026 · FULL-STACK · DEVOPS · CLOUD</p>
          <h1 className="pf-hero-title">
            I build systems
            <br />
            and solve them.
          </h1>
          <p className="pf-hero-lead">
            Developer and builder crafting resilient full-stack applications, cloud infrastructure,
            applied AI tools, and calm, high-craft interactive interfaces.
          </p>
          <div className="pf-hero-actions">
            <a href="#pf-projects" className="pf-btn-primary">
              Selected Projects
            </a>
            <a href="#pf-contact" className="pf-btn-ghost">
              Get in Touch
            </a>
          </div>
        </section>

        <hr className="pf-rule" />

        {/* 2. About Me */}
        <section className="pf-section pf-two-col" id="pf-about">
          <div>
            <p className="pf-section-index">01</p>
            <h2 className="pf-section-title">About Me</h2>
          </div>
          <div className="pf-prose">
            <p>
              I am Hiitesh — a software engineer drawn to the intersection of systems engineering,
              cloud infrastructure, and thoughtful visual design. I enjoy turning ambiguous problems
              into clear, fast, maintainable software.
            </p>
            <p>
              Whether I am architecting a distributed backend, tuning a custom GLSL shader, or
              streamlining deployment pipelines, my goal is the same: quiet precision beneath a
              simple, responsive experience.
            </p>
          </div>
        </section>

        <hr className="pf-rule" />

        {/* 3. Technical Skills */}
        <section className="pf-section" id="pf-skills">
          <div className="pf-section-head">
            <p className="pf-section-index">02</p>
            <h2 className="pf-section-title">Technical Skills</h2>
          </div>
          <div className="pf-skills-grid">
            {SKILLS.map((cat) => (
              <div key={cat.group} className="pf-skill-col">
                <h3 className="pf-skill-group">{cat.group}</h3>
                <ul className="pf-skill-list">
                  {cat.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <hr className="pf-rule" />

        {/* 4. Featured Projects */}
        <section className="pf-section" id="pf-projects">
          <div className="pf-section-head">
            <p className="pf-section-index">03</p>
            <h2 className="pf-section-title">Featured Projects</h2>
          </div>
          <div className="pf-projects-grid">
            {EXHIBITS.map((ex, idx) => {
              const lines = ex.meta.split('\n');
              const stack = lines[1] || '';
              return (
                <article key={ex.id} className="pf-project-card">
                  <div className="pf-project-media">
                    <img src={ex.texUrl} alt={ex.title} />
                  </div>
                  <div className="pf-project-body">
                    <div className="pf-project-meta">
                      <span>0{idx + 1}</span>
                      <span>{ex.year}</span>
                    </div>
                    <h3 className="pf-project-title">{ex.title}</h3>
                    <p className="pf-project-desc">{ex.note}</p>
                    <p className="pf-project-stack">{stack}</p>
                    <div className="pf-project-links">
                      <a
                        href="https://github.com/GVhiitesh"
                        target="_blank"
                        rel="noreferrer"
                      >
                        GitHub ↗
                      </a>
                      <a href="#pf-contact">Live Demo ↗</a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <hr className="pf-rule" />

        {/* 5. Research & AI Work */}
        <section className="pf-section" id="pf-research">
          <div className="pf-section-head">
            <p className="pf-section-index">04</p>
            <h2 className="pf-section-title">Research &amp; AI Work</h2>
          </div>
          <div className="pf-rows">
            {RESEARCH_ITEMS.map((item) => (
              <div key={item.title} className="pf-row">
                <div className="pf-row-meta">
                  <span>{item.year}</span>
                  <span className="pf-muted">{item.area}</span>
                </div>
                <div className="pf-row-main">
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <hr className="pf-rule" />

        {/* 6. Experience & Achievements */}
        <section className="pf-section" id="pf-experience">
          <div className="pf-section-head">
            <p className="pf-section-index">05</p>
            <h2 className="pf-section-title">Experience &amp; Achievements</h2>
          </div>
          <div className="pf-rows">
            {EXPERIENCE.map((exp) => (
              <div key={exp.role} className="pf-row">
                <div className="pf-row-meta">
                  <span>{exp.period}</span>
                  <span className="pf-muted">{exp.org}</span>
                </div>
                <div className="pf-row-main">
                  <h3>{exp.role}</h3>
                  <p>{exp.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <hr className="pf-rule" />

        {/* 7. Contact */}
        <section className="pf-section pf-contact" id="pf-contact">
          <p className="pf-section-index">06</p>
          <h2 className="pf-contact-title">Let&apos;s build something lasting.</h2>
          <p className="pf-contact-lead">
            Open to engineering collaborations, interesting systems problems, and ambitious product
            builds.
          </p>
          <div className="pf-contact-links">
            <a href="https://github.com/GVhiitesh" target="_blank" rel="noreferrer" className="pf-btn-primary">
              GitHub ↗
            </a>
            <button type="button" className="pf-btn-ghost" onClick={onReturnToGallery}>
              ← Revisit 3D Gallery
            </button>
          </div>
        </section>

        <footer className="pf-footer">
          <span>© 2026 Hiitesh</span>
          <span>Scroll up from top or click Gallery to return to the 3D book</span>
        </footer>
      </main>
    </div>
  );
}
