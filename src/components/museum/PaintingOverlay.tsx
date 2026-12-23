import { type Exhibit } from '../../data/exhibits';

interface PaintingOverlayProps {
  activeExhibit: Exhibit | null;
  scrollProgress: number; // 0..1 scroll down the hallway into the 3D Orangerie room
  hovered: boolean;
  cursorPos: { x: number; y: number };
  audioEnabled: boolean;
  onToggleAudio: () => void;
  onClose: () => void;
  onOpenCatalogue: () => void;
  onNavigate: (target: 'hallway' | 'horizon' | 'intro') => void;
}

function bandOpacity(p: number, enter: number, holdStart: number, holdEnd: number, exit: number) {
  if (p <= enter || p >= exit) return 0;
  if (p < holdStart) return (p - enter) / (holdStart - enter);
  if (p <= holdEnd) return 1;
  return 1 - (p - holdEnd) / (exit - holdEnd);
}

export function PaintingOverlay({
  activeExhibit,
  scrollProgress,
  hovered,
  cursorPos,
  audioEnabled,
  onToggleAudio,
  onClose,
  onOpenCatalogue,
  onNavigate,
}: PaintingOverlayProps) {
  // 3 Sculptural cream-gold editorial beats synced across hallway segment [0.00 -> 0.56]
  const beat1Opacity = activeExhibit ? 0 : bandOpacity(scrollProgress, 0.08, 0.14, 0.21, 0.26);
  const beat2Opacity = activeExhibit ? 0 : bandOpacity(scrollProgress, 0.28, 0.33, 0.39, 0.44);
  const beat3Opacity = activeExhibit ? 0 : bandOpacity(scrollProgress, 0.46, 0.50, 0.55, 0.60);
  // Subtle prompt above the central table & book inviting visitor to scroll into it
  const horizonOpacity = activeExhibit ? 0 : bandOpacity(scrollProgress, 0.64, 0.69, 0.76, 0.82);

  const isHorizonActive = scrollProgress > 0.58;

  return (
    <>
      {/* Minimalist Top Museum Chrome (nav left, stacked serif mark center, All works right!) */}
      {!activeExhibit && (
        <header className="museum-top-nav">
          <nav className="museum-nav-links" aria-label="Gallery navigation">
            <button
              type="button"
              className={`museum-nav-item ${!isHorizonActive ? 'is-active' : ''}`}
              onClick={() => onNavigate('hallway')}
            >
              Gallery
            </button>
            <button
              type="button"
              className={`museum-nav-item ${isHorizonActive ? 'is-active' : ''}`}
              onClick={() => onNavigate('horizon')}
            >
              Horizon
            </button>
          </nav>

          <button
            type="button"
            className="museum-brand-mark"
            onClick={() => onNavigate('intro')}
            title="Return to Cosmic Intro"
          >
            <span className="museum-brand-num">H</span>
            <span className="museum-brand-sub">Portfolio</span>
          </button>

          <div className="museum-nav-right">
            <button type="button" className="museum-nav-item" onClick={onOpenCatalogue}>
              All works
            </button>
          </div>
        </header>
      )}

      {/* Cinematic Scroll Story Beat 1 */}
      {beat1Opacity > 0.01 && (
        <div
          className="museum-story-beat"
          style={{
            opacity: beat1Opacity,
            transform: `translate(-50%, calc(-50% + ${(1 - beat1Opacity) * 18}px))`,
          }}
          aria-hidden="true"
        >
          <h2 className="museum-story-headline">
            CODE, NOT
            <br />
            TEMPLATES.
          </h2>
          <p className="museum-story-sub">Engineering clarity beneath every surface</p>
        </div>
      )}

      {/* Cinematic Scroll Story Beat 2 */}
      {beat2Opacity > 0.01 && (
        <div
          className="museum-story-beat"
          style={{
            opacity: beat2Opacity,
            transform: `translate(-50%, calc(-50% + ${(1 - beat2Opacity) * 18}px))`,
          }}
          aria-hidden="true"
        >
          <h2 className="museum-story-headline">
            ONE SYSTEM,
            <br />
            EVERY LAYER.
          </h2>
          <p className="museum-story-sub">Frontend · Backend · Infrastructure · Cloud</p>
        </div>
      )}

      {/* Cinematic Scroll Story Beat 3 */}
      {beat3Opacity > 0.01 && (
        <div
          className="museum-story-beat"
          style={{
            opacity: beat3Opacity,
            transform: `translate(-50%, calc(-50% + ${(1 - beat3Opacity) * 18}px))`,
          }}
          aria-hidden="true"
        >
          <h2 className="museum-story-headline">
            BUILT FOR
            <br />
            THE LONG RUN.
          </h2>
          <p className="museum-story-sub">Architecture, precision, and stillness</p>
        </div>
      )}

      {/* Real 3D Orangerie Oval Room Closing Caption (floats over the actual 3D room!) */}
      {horizonOpacity > 0.01 && (
        <div
          className="museum-horizon-caption"
          style={{
            opacity: horizonOpacity,
            transform: `translate(-50%, ${(1 - horizonOpacity) * 16}px)`,
          }}
          aria-hidden="true"
        >
          <p className="museum-orangerie-kicker">The Portfolio Book</p>
          <h2 className="museum-orangerie-title">SCROLL TO OPEN</h2>
          <p className="museum-orangerie-desc">
            Step closer to the table and enter the pages to explore the full portfolio.
          </p>
        </div>
      )}

      {/* Custom Ring + Dot Cursor ("Open" in hallway, "Esc" on zoomed painting) */}
      {hovered && (
        <div
          className="museum-hover-reticle"
          style={{
            transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0)`,
          }}
        >
          <span className="museum-reticle-ring">
            <span className="museum-reticle-dot" />
          </span>
          <span className="museum-reticle-label">{activeExhibit ? 'Esc' : 'Open'}</span>
        </div>
      )}

      {/* Transparent Floating Typography Over Real 3D Camera Fly-To Painting View */}
      {activeExhibit && (
        <div className="museum-flyto-overlay" role="dialog" aria-label={`${activeExhibit.title} details`}>
          <button
            type="button"
            className="museum-plaque-close"
            onClick={onClose}
            aria-label="Close artwork view"
          >
            <span className="museum-close-circle">×</span>
          </button>

          <div className="museum-flyto-left">
            <p className="museum-plaque-year">{activeExhibit.year}</p>
            <h2 className="museum-wall-title">{activeExhibit.title}</h2>
            <p className="museum-plaque-meta">{activeExhibit.meta}</p>
          </div>

          <div className="museum-flyto-right">
            <p className="museum-wall-desc">{activeExhibit.note}</p>
            {activeExhibit.details && activeExhibit.details.length > 0 && (
              <ul className="museum-flyto-details">
                {activeExhibit.details.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="museum-portal-prompt">
            <span className="museum-prompt-text">
              {hovered ? 'Esc to return to gallery' : 'Hover the painting to bring it to life · Esc to return'}
            </span>
          </div>
        </div>
      )}

      {/* Bottom-Right Minimal Sound Equalizer Toggle (matches 100yearsmonet.com!) */}
      <button
        type="button"
        className={`museum-sound-toggle ${audioEnabled ? 'is-on' : ''}`}
        onClick={onToggleAudio}
        aria-label={audioEnabled ? 'Mute ambient audio' : 'Play ambient audio'}
        title={audioEnabled ? 'Mute ambient audio' : 'Play ambient audio'}
      >
        <span className="eq-bar b1" />
        <span className="eq-bar b2" />
        <span className="eq-bar b3" />
        <span className="eq-bar b4" />
      </button>
    </>
  );
}
