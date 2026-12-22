import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface IconDefinition {
  id: string;
  label: string;
  width: string;
  initX: number; // 0..1 viewport fraction
  initY: number; // 0..1 viewport fraction
  vx: number; // initial px/s drift
  vy: number;
  vRot: number; // deg/s gentle tumble
  initRot: number;
  svg: React.ReactNode;
}

// Reduced to 5 clean, iconic developer symbols floating independently in open space
const DEVELOPER_ICONS: IconDefinition[] = [
  {
    id: 'code-brackets',
    label: 'Code Brackets',
    width: 'clamp(28px, 2.7vw, 42px)',
    initX: 0.18,
    initY: 0.18,
    vx: 14,
    vy: 9,
    vRot: 4.2,
    initRot: -8,
    svg: (
      <svg viewBox="0 0 36 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="11 5 3 12 11 19" />
        <polyline points="25 5 33 12 25 19" />
        <line x1="20.5" y1="4" x2="15.5" y2="20" />
      </svg>
    ),
  },
  {
    id: 'terminal',
    label: 'Terminal Window',
    width: 'clamp(26px, 2.5vw, 38px)',
    initX: 0.11,
    initY: 0.56,
    vx: -11,
    vy: -13,
    vRot: -3.5,
    initRot: -6,
    svg: (
      <svg viewBox="0 0 32 26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="28" height="22" rx="2.5" />
        <line x1="2" y1="7.5" x2="30" y2="7.5" />
        <circle cx="5.5" cy="4.8" r="0.8" fill="currentColor" stroke="none" />
        <circle cx="8.2" cy="4.8" r="0.8" fill="currentColor" stroke="none" />
        <circle cx="10.9" cy="4.8" r="0.8" fill="currentColor" stroke="none" />
        <polyline points="7.5 12.5 12 15.5 7.5 18.5" />
        <line x1="14.5" y1="18.5" x2="20.5" y2="18.5" />
      </svg>
    ),
  },
  {
    id: 'github',
    label: 'GitHub',
    width: 'clamp(26px, 2.4vw, 38px)',
    initX: 0.21,
    initY: 0.80,
    vx: 12,
    vy: -10,
    vRot: 3.1,
    initRot: 4,
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
        />
      </svg>
    ),
  },
  {
    id: 'git-branch',
    label: 'Branching Diagram',
    width: 'clamp(24px, 2.3vw, 36px)',
    initX: 0.86,
    initY: 0.24,
    vx: -13,
    vy: 11,
    vRot: -4.0,
    initRot: 10,
    svg: (
      <svg viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="7" cy="6" r="2.5" />
        <circle cx="7" cy="20" r="2.5" />
        <circle cx="19" cy="10" r="2.5" />
        <line x1="7" y1="8.5" x2="7" y2="17.5" />
        <path d="M7 15c0-3 3-5 9.5-5" />
      </svg>
    ),
  },
  {
    id: 'laptop-code',
    label: 'Laptop with Code',
    width: 'clamp(28px, 2.7vw, 42px)',
    initX: 0.84,
    initY: 0.72,
    vx: -12,
    vy: -9,
    vRot: 3.4,
    initRot: -5,
    svg: (
      <svg viewBox="0 0 36 26" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="3" width="26" height="16" rx="2" />
        <path d="M2 22h32l-2-3H4l-2 3Z" />
        <polyline points="13.5 9 10.5 11.2 13.5 13.4" />
        <polyline points="22.5 9 25.5 11.2 22.5 13.4" />
        <line x1="19.2" y1="8.3" x2="16.8" y2="14.1" />
      </svg>
    ),
  },
];

interface BodyState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  scale: number;
  glow: number;
  hovered: boolean;
  dragging: boolean;
}

export function DeveloperIcons() {
  const iconRefs = useRef<Array<HTMLDivElement | null>>([]);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const w0 = window.innerWidth || 1280;
    const h0 = window.innerHeight || 720;

    // Independent free-floating zero-gravity physics body per symbol
    const bodies: BodyState[] = DEVELOPER_ICONS.map((icon) => ({
      x: icon.initX * w0,
      y: icon.initY * h0,
      vx: icon.vx,
      vy: icon.vy,
      rot: icon.initRot,
      vRot: icon.vRot,
      scale: 1,
      glow: 0.32,
      hovered: false,
      dragging: false,
    }));

    const applyBody = (index: number, b: BodyState) => {
      const el = iconRefs.current[index];
      if (!el) return;
      el.style.transform = `translate3d(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${b.rot.toFixed(2)}deg) scale(${b.scale.toFixed(3)})`;
      el.style.filter = `drop-shadow(0 0 ${(5 + b.glow * 12).toFixed(1)}px rgba(130, 215, 255, ${b.glow.toFixed(2)}))`;
    };

    if (reducedMotion) {
      bodies.forEach((b, i) => applyBody(i, b));
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let dragIndex: number | null = null;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let dragVelX = 0;
    let dragVelY = 0;

    const cursor = { x: -9999, y: -9999, active: false };

    const onPointerMove = (e: PointerEvent) => {
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      cursor.x = e.clientX;
      cursor.y = e.clientY;
      cursor.active = true;

      if (dragIndex !== null) {
        const b = bodies[dragIndex];
        b.x = e.clientX;
        b.y = e.clientY;
        dragVelX = dx * 32;
        dragVelY = dy * 32;
        b.vx = dragVelX;
        b.vy = dragVelY;
        b.vRot = Math.max(-60, Math.min(60, dx * 2.2));
      }

      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };

    const onPointerUp = () => {
      if (dragIndex !== null) {
        const b = bodies[dragIndex];
        b.dragging = false;
        // Clamp throw velocity so it glides gracefully
        const speed = Math.hypot(b.vx, b.vy);
        const maxThrow = 220;
        if (speed > maxThrow) {
          b.vx = (b.vx / speed) * maxThrow;
          b.vy = (b.vy / speed) * maxThrow;
        }
        dragIndex = null;
      }
    };

    const onPointerLeave = () => {
      cursor.active = false;
    };

    // Per-icon drag listeners so each symbol can be grabbed & tossed individually
    const cleanups: Array<() => void> = [];
    DEVELOPER_ICONS.forEach((_, i) => {
      const el = iconRefs.current[i];
      if (!el) return;

      const onDown = (e: PointerEvent) => {
        e.preventDefault();
        dragIndex = i;
        bodies[i].dragging = true;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        dragVelX = 0;
        dragVelY = 0;
      };
      const onEnter = () => {
        bodies[i].hovered = true;
      };
      const onLeave = () => {
        bodies[i].hovered = false;
      };

      el.addEventListener('pointerdown', onDown);
      el.addEventListener('pointerenter', onEnter);
      el.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        el.removeEventListener('pointerdown', onDown);
        el.removeEventListener('pointerenter', onEnter);
        el.removeEventListener('pointerleave', onLeave);
      });
    });

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    document.addEventListener('pointerleave', onPointerLeave);

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 720;
      const margin = 44;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const minDim = Math.min(w, h);
      const ringKeepOut = minDim * 0.36;

      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];

        if (!b.dragging) {
          // 1. Soft zero-gravity cursor push when hovering near an individual symbol
          if (cursor.active) {
            const dx = b.x - cursor.x;
            const dy = b.y - cursor.y;
            const dist = Math.hypot(dx, dy);
            const pushRadius = 140;
            if (dist < pushRadius && dist > 1) {
              const force = (1 - dist / pushRadius) * 260;
              b.vx += (dx / dist) * force * dt;
              b.vy += (dy / dist) * force * dt;
              b.vRot += (dx > 0 ? 1 : -1) * (1 - dist / pushRadius) * 14 * dt;
            }
          }

          // 2. Gentle soft repulsion from the glowing 7-ring center so symbols float around it
          const rx = b.x - cx;
          const ry = b.y - cy;
          const rDist = Math.hypot(rx, ry);
          if (rDist < ringKeepOut && rDist > 1) {
            const push = (1 - rDist / ringKeepOut) * 120;
            b.vx += (rx / rDist) * push * dt;
            b.vy += (ry / rDist) * push * dt;
          }

          // 3. Soft velocity damping + minimum gentle ambient drift so they never freeze
          const speed = Math.hypot(b.vx, b.vy);
          if (speed > 24) {
            const drag = Math.pow(0.45, dt);
            b.vx *= drag;
            b.vy *= drag;
          } else if (speed < 8) {
            // Subtle organic nudge in space
            const angle = Math.atan2(b.vy || 0.3, b.vx || 0.5) + Math.sin(now * 0.0005 + i) * 0.2;
            b.vx += Math.cos(angle) * 6 * dt;
            b.vy += Math.sin(angle) * 6 * dt;
          }

          b.x += b.vx * dt;
          b.y += b.vy * dt;

          // Gentle rotational damping toward slow cosmic tumble
          if (Math.abs(b.vRot) > 6) {
            b.vRot *= Math.pow(0.5, dt);
          }
          b.rot += b.vRot * dt;

          // 4. Soft elastic bounce off viewport edges so symbols stay in frame
          if (b.x < margin) {
            b.x = margin;
            b.vx = Math.abs(b.vx) * 0.92 + 4;
          } else if (b.x > w - margin) {
            b.x = w - margin;
            b.vx = -Math.abs(b.vx) * 0.92 - 4;
          }
          if (b.y < margin) {
            b.y = margin;
            b.vy = Math.abs(b.vy) * 0.92 + 4;
          } else if (b.y > h - margin) {
            b.y = h - margin;
            b.vy = -Math.abs(b.vy) * 0.92 - 4;
          }
        }

        // Smooth hover / drag scale & glow
        const targetScale = b.dragging ? 1.24 : b.hovered ? 1.15 : 1.0;
        const targetGlow = b.dragging ? 1.0 : b.hovered ? 0.85 : 0.34;
        b.scale += (targetScale - b.scale) * 0.14;
        b.glow += (targetGlow - b.glow) * 0.12;

        applyBody(i, b);
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointerleave', onPointerLeave);
      cleanups.forEach((fn) => fn());
    };
  }, [reducedMotion]);

  return (
    <div className="developer-icons-layer">
      {DEVELOPER_ICONS.map((icon, index) => (
        <div
          key={icon.id}
          ref={(el) => {
            iconRefs.current[index] = el;
          }}
          className="dev-icon dev-icon--floating"
          title={`${icon.label} — drag or hover to float`}
          style={{
            left: 0,
            top: 0,
            width: icon.width,
          }}
        >
          {icon.svg}
        </div>
      ))}
    </div>
  );
}
