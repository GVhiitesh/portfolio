import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { createStars, drawStarField, type CursorState } from './StarField';
import { drawEnergyTrails } from './EnergyTrails';
import { drawLuminousRing } from './OrbitalRing';
import { DeveloperIcons } from './DeveloperIcons';
import { CenterIntroSequence } from './CenterIntroSequence';
import { useReducedMotion } from '../hooks/useReducedMotion';

const TOTAL_RINGS = 7;

interface RingState {
  x: number;
  y: number;
  z: number;
  depthScale: number;
  ringPhase: number;
}

interface CosmicIntroProps {
  onEnter: () => void;
}

export function CosmicIntro({ onEnter }: CosmicIntroProps) {
  const containerRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = containerRef.current;
    if (!canvas || !stage) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stars = createStars(320);
    let width = 0;
    let height = 0;
    let rafId = 0;
    const startTime = performance.now();

    const targetCursor: CursorState = { nx: 0, ny: 0, px: 0, py: 0, active: 0 };
    const smoothCursor: CursorState = { nx: 0, ny: 0, px: 0, py: 0, active: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      targetCursor.px = x;
      targetCursor.py = y;
      targetCursor.nx = (x / (rect.width || 1)) * 2 - 1;
      targetCursor.ny = (y / (rect.height || 1)) * 2 - 1;
      targetCursor.active = 1;
    };

    const handlePointerLeave = () => {
      targetCursor.nx = 0;
      targetCursor.ny = 0;
      targetCursor.active = 0;
    };

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const render = (now: number) => {
      const elapsed = reducedMotion ? 0 : (now - startTime) / 1000;

      // Smooth damped cursor tracking for silky reaction
      smoothCursor.nx += (targetCursor.nx - smoothCursor.nx) * 0.06;
      smoothCursor.ny += (targetCursor.ny - smoothCursor.ny) * 0.06;
      smoothCursor.px += (targetCursor.px - smoothCursor.px) * 0.14;
      smoothCursor.py += (targetCursor.py - smoothCursor.py) * 0.14;
      smoothCursor.active += (targetCursor.active - smoothCursor.active) * 0.05;

      // Pure black cosmic background
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      // 1. Floating tiny white stars + 4-point sparkle stars reacting to cursor
      drawStarField(ctx, stars, width, height, elapsed, smoothCursor);

      // 2. Exact 7-ring circular formation gently tilting/shifting toward cursor
      const minDim = Math.min(width, height);
      const formationParallax = minDim * 0.028;
      const cx = width * 0.5 + smoothCursor.nx * formationParallax;
      const cy = height * 0.5 + smoothCursor.ny * formationParallax;
      const orbitRx = minDim * 0.365;
      const orbitRy = minDim * 0.355;
      const ringBaseRadius = minDim * 0.098;

      // 3. Flowing blue energy trails + wide sweeping elliptical arcs
      drawEnergyTrails(ctx, cx, cy, orbitRx, orbitRy, elapsed);

      // 4. Seven luminous electric-blue circular rings orbiting smoothly in 3D space
      const orbitalAngularSpeed = 0.16;
      const ringStates: RingState[] = [];

      for (let i = 0; i < TOTAL_RINGS; i++) {
        const baseAngle = -Math.PI / 2 + (i * Math.PI * 2) / TOTAL_RINGS;
        const theta = baseAngle + elapsed * orbitalAngularSpeed;

        // Subtle Z-depth parallax + cursor tilt for realistic 3D orbital feel
        const x3d = Math.cos(theta) * orbitRx;
        const y3d = Math.sin(theta) * orbitRy;
        const cursorTilt =
          (Math.cos(theta) * smoothCursor.nx + Math.sin(theta) * smoothCursor.ny) *
          (minDim * 0.05);
        const z3d = Math.sin(theta + 0.35) * (minDim * 0.085) + cursorTilt;

        const perspective = 1100;
        const depthScale = perspective / (perspective - z3d);

        // Subtle local ring float + gentle cursor lean
        const floatY = Math.sin(elapsed * 0.8 + i * 1.1) * 3.5;

        ringStates.push({
          x: cx + x3d * depthScale + smoothCursor.nx * 8 * depthScale,
          y: cy + y3d * depthScale + floatY + smoothCursor.ny * 8 * depthScale,
          z: z3d,
          depthScale,
          ringPhase: baseAngle + elapsed * 0.25 + smoothCursor.nx * 0.18,
        });
      }

      // Painter's algorithm: draw back-most rings first for natural 3D depth
      ringStates.sort((a, b) => a.z - b.z);

      for (let i = 0; i < ringStates.length; i++) {
        const rs = ringStates[i];
        drawLuminousRing(ctx, rs.x, rs.y, ringBaseRadius, rs.depthScale, rs.ringPhase);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);
    resize();
    rafId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  // Smooth GSAP entrance fade-in
  useEffect(() => {
    const el = containerRef.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cosmic-canvas-wrapper',
        { opacity: 0.01 },
        { opacity: 1, duration: 0.85, ease: 'power2.out' }
      );
      gsap.fromTo(
        '.developer-icons-layer',
        { opacity: 0.01 },
        { opacity: 1, duration: 1.0, delay: 0.12, ease: 'power2.out' }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <main ref={containerRef} className="cosmic-intro" aria-label="Portfolio Cosmic Intro">
      <div className="cosmic-canvas-wrapper">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ display: 'block', width: '100%', height: '100%' }}
        />
      </div>

      <CenterIntroSequence onEnter={onEnter} />
      <DeveloperIcons />
    </main>
  );
}
