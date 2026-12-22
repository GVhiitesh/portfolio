import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

type Stage = 'dot' | 'card' | 'designTilt' | 'designSquare' | 'build' | 'ship' | 'greenDot' | 'smiley' | 'final';

const STAGE_STYLES: Record<
  Stage,
  { width: string; height: string; borderRadius: string; background: string; boxShadow: string; transform: string }
> = {
  dot: {
    width: '18px',
    height: '18px',
    borderRadius: '9999px',
    background: '#1D4ED8',
    boxShadow: '0 0 22px rgba(46, 123, 255, 0.78)',
    transform: 'scale(1) rotate(0deg)',
  },
  card: {
    width: '92px',
    height: '52px',
    borderRadius: '12px',
    background: '#4338CA',
    boxShadow: '0 0 32px rgba(91, 76, 245, 0.55)',
    transform: 'scale(1) rotate(0deg)',
  },
  designTilt: {
    width: '42px',
    height: '58px',
    borderRadius: '10px',
    background: '#1D4ED8',
    boxShadow: '0 0 28px rgba(37, 99, 235, 0.72)',
    transform: 'scale(1) rotate(-26deg)',
  },
  designSquare: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    background: '#1D4ED8',
    boxShadow: '0 0 28px rgba(37, 99, 235, 0.72)',
    transform: 'scale(1) rotate(0deg)',
  },
  build: {
    width: '88px',
    height: '32px',
    borderRadius: '9999px',
    background: '#EF4444',
    boxShadow: '0 0 28px rgba(239, 68, 68, 0.6)',
    transform: 'scale(1) rotate(0deg)',
  },
  ship: {
    width: '44px',
    height: '44px',
    borderRadius: '9999px',
    background: '#6366F1',
    boxShadow: '0 0 28px rgba(99, 102, 241, 0.68)',
    transform: 'scale(1) rotate(0deg)',
  },
  greenDot: {
    width: '38px',
    height: '38px',
    borderRadius: '9999px',
    background: '#22C55E',
    boxShadow: '0 0 26px rgba(34, 197, 94, 0.62)',
    transform: 'scale(1) rotate(0deg)',
  },
  smiley: {
    width: '44px',
    height: '44px',
    borderRadius: '9999px',
    background: '#22C55E',
    boxShadow: '0 0 28px rgba(34, 197, 94, 0.58)',
    transform: 'scale(1) rotate(0deg)',
  },
  final: {
    width: '44px',
    height: '44px',
    borderRadius: '9999px',
    background: '#22C55E',
    boxShadow: '0 0 28px rgba(34, 197, 94, 0.58)',
    transform: 'scale(1) rotate(0deg)',
  },
};

interface CenterIntroSequenceProps {
  onEnter: () => void;
}

export function CenterIntroSequence({ onEnter }: CenterIntroSequenceProps) {
  const reducedMotion = useReducedMotion();
  const [stage, setStage] = useState<Stage>(reducedMotion ? 'final' : 'dot');
  const [captionText, setCaptionText] = useState<string>(reducedMotion ? 'i build and solve them' : 'hey !');
  const [captionVisible, setCaptionVisible] = useState<boolean>(true);
  const [captionBlurred, setCaptionBlurred] = useState<boolean>(false);
  const [showSubcaption, setShowSubcaption] = useState<boolean>(reducedMotion);
  const [showHalo, setShowHalo] = useState<boolean>(reducedMotion);
  const [showCta, setShowCta] = useState<boolean>(reducedMotion);
  const [runId, setRunId] = useState<number>(0);

  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  const transitionCaption = useCallback(
    (text: string, blurred: boolean) => {
      setCaptionVisible(false);
      schedule(() => {
        setCaptionText(text);
        setCaptionBlurred(blurred);
        setCaptionVisible(true);
      }, 160);
    },
    [schedule]
  );

  useEffect(() => {
    clearTimers();

    if (reducedMotion) {
      setStage('final');
      setCaptionText('i build and solve them');
      setCaptionBlurred(false);
      setCaptionVisible(true);
      setShowSubcaption(true);
      setShowHalo(true);
      setShowCta(true);
      return;
    }

    // Reset to Stage 1
    setStage('dot');
    setCaptionText('hey !');
    setCaptionBlurred(false);
    setCaptionVisible(true);
    setShowSubcaption(false);
    setShowHalo(false);
    setShowCta(false);

    // Stage 2 (1.1s): Purple-blue geometric card + "I'm Hiitesh"
    schedule(() => {
      setStage('card');
      transitionCaption("I'm Hiitesh", false);
    }, 1100);

    // Stage 3a (2.7s): Tilted electric-blue rounded rectangle + "i design"
    schedule(() => {
      setStage('designTilt');
      transitionCaption('i design', true);
    }, 2700);

    // Stage 3b (3.45s): Upright glowing blue rounded square
    schedule(() => {
      setStage('designSquare');
    }, 3450);

    // Stage 4 (4.4s): Coral-red horizontal pill + "i build."
    schedule(() => {
      setStage('build');
      transitionCaption('i build.', false);
    }, 4400);

    // Stage 5 (5.75s): Electric-purple circle + "i ship."
    schedule(() => {
      setStage('ship');
      transitionCaption('i ship.', false);
    }, 5750);

    // Stage 6 (7.05s): Emerald-green circle -> smiley character + subtitle
    schedule(() => {
      setStage('greenDot');
    }, 7050);

    schedule(() => {
      setStage('smiley');
      transitionCaption('i build and solve them', false);
      setShowSubcaption(true);
    }, 7650);

    // Stage 7 (8.35s): Outer halo ring sweeps in + "come on in ▸" pill button
    schedule(() => {
      setStage('final');
      setShowHalo(true);
      setShowCta(true);
    }, 8350);

    return clearTimers;
  }, [runId, reducedMotion, clearTimers, schedule, transitionCaption]);

  const handleReplay = () => {
    setRunId((prev) => prev + 1);
  };

  const coreStyle = STAGE_STYLES[stage];
  const showCard = stage === 'card';
  const showSmiley = stage === 'smiley' || stage === 'final';

  return (
    <>
      <div className="center-intro-layer">
        <div className="center-intro-stack">
          {/* Outer circular gradient halo ring (Stage 7) */}
          <svg
            viewBox="0 0 240 240"
            aria-hidden="true"
            className={`center-halo-svg ${showHalo ? 'is-visible' : ''}`}
          >
            <defs>
              <linearGradient id="haloGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#22C55E" stopOpacity="0.72" />
                <stop offset="50%" stopColor="#2E7BFF" stopOpacity="0.58" />
                <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.72" />
              </linearGradient>
            </defs>
            <circle
              key={`halo-${runId}`}
              cx="120"
              cy="120"
              r="98"
              fill="none"
              stroke="url(#haloGrad)"
              strokeWidth="1.4"
              strokeDasharray="628"
              strokeDashoffset={reducedMotion && showHalo ? 0 : 628}
              strokeLinecap="round"
              className={showHalo && !reducedMotion ? 'halo-ring-active' : ''}
            />
          </svg>

          {/* Morphing Geometric Core */}
          <div className="morph-core" style={coreStyle}>
            {/* Stage 2: Purple-Blue Geometric Card Artwork */}
            <div className={`stage-layer ${showCard ? 'is-visible' : ''}`}>
              <svg viewBox="0 0 96 56" className="stage-svg" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="cardBg" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#5B4CF5" />
                    <stop offset="55%" stopColor="#4338CA" />
                    <stop offset="100%" stopColor="#2E7BFF" />
                  </linearGradient>
                </defs>
                <rect width="96" height="56" fill="url(#cardBg)" />
                <circle cx="24" cy="24" r="18" fill="#131629" />
                <line x1="48" y1="0" x2="48" y2="56" stroke="#818CF8" strokeOpacity="0.35" strokeWidth="1" />
                <circle cx="71" cy="21" r="11" fill="#00E5FF" />
                <path d="M52 56 C58 40, 78 38, 96 46 L96 56 Z" fill="#F97316" />
              </svg>
            </div>

            {/* Stage 6 & 7: Green Circular Character / Smiley Logo */}
            <div className={`stage-layer ${showSmiley ? 'is-visible' : ''}`}>
              <svg viewBox="0 0 48 48" className="stage-svg">
                <defs>
                  <radialGradient id="greenOrb" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#4ADE80" />
                    <stop offset="60%" stopColor="#22C55E" />
                    <stop offset="100%" stopColor="#15803D" />
                  </radialGradient>
                </defs>
                <circle cx="24" cy="24" r="24" fill="url(#greenOrb)" />
                <ellipse cx="17" cy="13" rx="7" ry="3.5" transform="rotate(-25 17 13)" fill="#FFFFFF" fillOpacity="0.28" />
                <ellipse cx="18.2" cy="20.5" rx="2.1" ry="3.0" fill="#052E16" />
                <ellipse cx="29.8" cy="20.5" rx="2.1" ry="3.0" fill="#052E16" />
                <path d="M16.5 28.5 C19 33, 29 33, 31.5 28.5" fill="none" stroke="#052E16" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </div>
          </div>

          {/* Primary Morphing Caption */}
          <p
            className={`intro-caption ${captionVisible ? 'is-visible' : ''} ${captionBlurred ? 'is-blurred' : ''}`}
          >
            {captionText}
          </p>

          {/* Secondary Subtitle */}
          <p className={`intro-subcaption ${showSubcaption ? 'is-visible' : ''}`}>
            full-stack, devops, cloud
          </p>

          {/* Final CTA Pill Button */}
          <div className={`intro-cta-wrap ${showCta ? 'is-visible' : ''}`}>
            <button type="button" className="intro-cta-btn" onClick={onEnter}>
              <span>come on in</span>
              <span aria-hidden="true">▸</span>
            </button>
          </div>
        </div>
      </div>

      {/* Subtle Bottom Replay Control */}
      <div className="replay-intro-wrap">
        <button type="button" className="replay-intro-btn" onClick={handleReplay}>
          replay intro
        </button>
      </div>
    </>
  );
}
