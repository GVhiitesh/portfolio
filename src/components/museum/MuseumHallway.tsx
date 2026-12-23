import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { type Exhibit, EXHIBITS } from '../../data/exhibits';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useGalleryAudio } from '../../hooks/useGalleryAudio';
import { HallwayScene } from './HallwayScene';
import { PaintingOverlay } from './PaintingOverlay';
import { CatalogueModal } from './CatalogueModal';
import { PortfolioView } from '../portfolio/PortfolioView';

gsap.registerPlugin(ScrollTrigger);

interface MuseumHallwayProps {
  onBackToIntro: () => void;
}

export function MuseumHallway({ onBackToIntro }: MuseumHallwayProps) {
  const containerRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const audio = useGalleryAudio();

  const scrollProgressRef = useRef(0); // 0..1 continuous journey through hallway -> table -> open book -> portfolio!
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [activeExhibit, setActiveExhibit] = useState<Exhibit | null>(null);
  const [catalogueOpen, setCatalogueOpen] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });

  const portfolioOpacity = Math.max(0, Math.min(1, (scrollProgress - 0.90) / 0.06));
  const portfolioInteractive = scrollProgress >= 0.96;

  // Once the visitor scrolls past the open-book threshold, smoothly finish snapping to 100% opaque portfolio
  useEffect(() => {
    if (scrollProgress >= 0.92 && scrollProgress < 1 && !activeExhibit && !catalogueOpen) {
      const tween = gsap.to(scrollProgressRef, {
        current: 1,
        duration: reducedMotion ? 0 : 0.7,
        ease: 'power2.out',
        onUpdate: () => setScrollProgress(scrollProgressRef.current),
      });
      return () => {
        tween.kill();
      };
    }
  }, [scrollProgress >= 0.92, activeExhibit, catalogueOpen, reducedMotion]);

  const setProgress = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(1, next));
    scrollProgressRef.current = clamped;
    setScrollProgress(clamped);
  }, []);

  const clearInspection = useCallback(() => {
    setActiveExhibit(null);
  }, []);

  const handleSelectExhibit = useCallback((exhibit: Exhibit) => {
    setHoveredId(null);
    setActiveExhibit(exhibit);
  }, []);

  const handleNavigate = useCallback(
    (target: 'hallway' | 'horizon' | 'intro') => {
      if (target === 'intro') {
        onBackToIntro();
        return;
      }
      setActiveExhibit(null);
      const next = target === 'horizon' ? 0.71 : 0;
      if (reducedMotion) {
        setProgress(next);
      } else {
        gsap.to(scrollProgressRef, {
          current: next,
          duration: 2.2,
          ease: 'power2.inOut',
          onUpdate: () => setScrollProgress(scrollProgressRef.current),
        });
      }
    },
    [onBackToIntro, reducedMotion, setProgress]
  );

  // Smooth bidirectional return from Portfolio back into the 3D Gallery book view
  const handleReturnFromPortfolio = useCallback(() => {
    if (reducedMotion) {
      setProgress(0.71);
    } else {
      gsap.to(scrollProgressRef, {
        current: 0.71,
        duration: 1.35,
        ease: 'power3.inOut',
        onUpdate: () => setScrollProgress(scrollProgressRef.current),
      });
    }
  }, [reducedMotion, setProgress]);

  // Smooth GSAP entrance fade-in
  useEffect(() => {
    const el = containerRef.current;
    if (!el || reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.75, ease: 'power2.out' });
    }, containerRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  // Smooth wheel, touch, keyboard navigation (hands over to normal scrolling once portfolio is revealed!)
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (catalogueOpen || activeExhibit || portfolioInteractive) return;
      setProgress(scrollProgressRef.current + e.deltaY * 0.00008);
    };

    let touchStartY: number | null = null;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) touchStartY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (catalogueOpen || activeExhibit || portfolioInteractive) return;
      if (touchStartY === null || e.touches.length !== 1) return;
      const dy = touchStartY - e.touches[0].clientY;
      touchStartY = e.touches[0].clientY;
      setProgress(scrollProgressRef.current + dy * 0.00038);
    };
    const onTouchEnd = () => {
      touchStartY = null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (catalogueOpen) {
          setCatalogueOpen(false);
          return;
        }
        clearInspection();
        return;
      }
      if (catalogueOpen || activeExhibit || portfolioInteractive) return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        setProgress(scrollProgressRef.current + 0.025);
      }
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        setProgress(scrollProgressRef.current - 0.025);
      }
      if (e.key >= '1' && e.key <= '6') {
        const idx = parseInt(e.key, 10) - 1;
        if (EXHIBITS[idx]) handleSelectExhibit(EXHIBITS[idx]);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [activeExhibit, catalogueOpen, clearInspection, handleSelectExhibit, portfolioInteractive, setProgress]);

  return (
    <main
      ref={containerRef}
      className="museum-hallway"
      style={{ cursor: hoveredId !== null && !portfolioInteractive ? 'none' : 'default' }}
      aria-label="3D Museum Hallway"
    >
      {/* Real Three.js 3D Architectural Museum Hallway + Orangerie Room + Enchanted Table & Book */}
      <div className="museum-canvas-wrap">
        <Canvas
          camera={{ position: [0, 0.06, 0], fov: 54, near: 0.1, far: 80 }}
          dpr={[1, 2]}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <HallwayScene
            scrollProgressRef={scrollProgressRef}
            hoveredId={hoveredId}
            activeExhibit={activeExhibit}
            onHoverExhibit={setHoveredId}
            onSelectExhibit={handleSelectExhibit}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </div>

      {/* Subtle bottom-center scroll hint at entrance */}
      {!activeExhibit && scrollProgress < 0.08 && !catalogueOpen && (
        <div className="museum-scroll-hint" aria-hidden="true">
          Scroll to explore · Click any frame
        </div>
      )}

      {/* Chrome, Scroll Story Beats, Horizon Caption, Fly-To Wall Typography, Cursor & Sound */}
      {portfolioOpacity < 0.25 && (
        <PaintingOverlay
          activeExhibit={activeExhibit}
          scrollProgress={scrollProgress}
          hovered={hoveredId !== null}
          cursorPos={cursorPos}
          audioEnabled={audio.enabled}
          onToggleAudio={audio.toggle}
          onClose={clearInspection}
          onOpenCatalogue={() => setCatalogueOpen(true)}
          onNavigate={handleNavigate}
        />
      )}

      {/* Minimalist Editorial Portfolio emerging seamlessly from the open book's pages! */}
      <PortfolioView
        revealOpacity={portfolioOpacity}
        interactive={portfolioInteractive}
        onReturnToGallery={handleReturnFromPortfolio}
      />

      {/* All Works Catalogue Drawer */}
      <CatalogueModal
        open={catalogueOpen}
        onClose={() => setCatalogueOpen(false)}
        onSelectExhibit={handleSelectExhibit}
        onGoHorizon={() => handleNavigate('horizon')}
      />
    </main>
  );
}
