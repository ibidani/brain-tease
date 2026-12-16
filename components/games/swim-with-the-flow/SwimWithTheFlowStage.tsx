'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, X } from 'lucide-react';
import type { FishTaskParams } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import type { GameStageProps } from '@/lib/engine/types';
import type {
  Direction,
  FishTaskInput,
  FishTaskState,
  FishVariant,
} from '@/lib/games/fishTask/engine';
import { cn } from '@/lib/utils';
import { SeaCreatureSvg } from './SeaCreatureSvg';

const ARROW_LAYOUT: readonly { direction: Direction; row: number; col: number }[] = [
  { direction: 'up', row: 0, col: 1 },
  { direction: 'left', row: 1, col: 0 },
  { direction: 'down', row: 1, col: 1 },
  { direction: 'right', row: 1, col: 2 },
];

const ARROW_ICONS: Record<Direction, typeof ArrowUp> = {
  up: ArrowUp,
  down: ArrowDown,
  left: ArrowLeft,
  right: ArrowRight,
};

// Screen-space angle (CSS clockwise) so a right-facing drawing points along the direction.
const DIRECTION_ANGLE: Record<Direction, number> = {
  right: 0,
  down: 90,
  left: 180,
  up: -90,
};

const DIRECTION_VECTOR: Record<Direction, { x: number; y: number }> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const KEY_DIRECTION: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};

const BUBBLES: readonly {
  left: number;
  size: number;
  duration: number;
  delay: number;
  bottom: number;
}[] = [
  { left: 6, size: 10, duration: 12, delay: 0, bottom: 6 },
  { left: 15, size: 5, duration: 9, delay: 2.2, bottom: 24 },
  { left: 27, size: 12, duration: 14, delay: 4.5, bottom: 4 },
  { left: 39, size: 6, duration: 10, delay: 1.1, bottom: 18 },
  { left: 51, size: 8, duration: 13, delay: 5.6, bottom: 10 },
  { left: 63, size: 5, duration: 8.5, delay: 3.1, bottom: 26 },
  { left: 74, size: 11, duration: 15, delay: 1.8, bottom: 6 },
  { left: 84, size: 7, duration: 11, delay: 6.4, bottom: 20 },
  { left: 92, size: 9, duration: 12.5, delay: 0.7, bottom: 12 },
];

interface StageDims {
  width: number;
  height: number;
  size: number;
  reserve: number;
  topReserve: number;
}

const INITIAL_DIMS: StageDims = {
  width: 0,
  height: 0,
  size: 44,
  reserve: 146,
  topReserve: 62,
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function Seaweed({ mirrored }: { mirrored?: boolean }) {
  return (
    <svg
      viewBox="0 0 120 140"
      preserveAspectRatio="none"
      className={cn('h-full w-full', mirrored && 'scale-x-[-1]')}
      aria-hidden="true"
    >
      <path
        d="M18 140 C12 108 30 92 20 62 C12 38 28 24 24 4"
        stroke="#2BB3A3"
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M48 140 C42 112 62 98 52 70 C44 48 60 34 56 16"
        stroke="#1E948C"
        strokeWidth="10"
        fill="none"
        strokeLinecap="round"
        opacity="0.6"
      />
      <path
        d="M80 140 C74 116 92 102 84 78 C78 58 94 46 90 30"
        stroke="#2BB3A3"
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

function CreatureTrail({
  id,
  size,
  direction,
}: {
  id: string;
  size: number;
  direction: Direction;
}) {
  const moveVec = DIRECTION_VECTOR[direction];
  const gradientId = `bt-trail-${id}`;
  const trailWidth = size * 0.95;
  const trailHeight = size * 0.52;
  return (
    <div
      aria-hidden="true"
      data-trail-dir={direction}
      className="pointer-events-none absolute left-1/2 top-1/2 z-0"
      style={{
        width: trailWidth,
        height: trailHeight,
        transform: `translate(-50%, -50%) translate(${(-moveVec.x * size * 0.58).toFixed(1)}px, ${(-moveVec.y * size * 0.58).toFixed(1)}px) rotate(${DIRECTION_ANGLE[direction]}deg)`,
      }}
    >
      <svg viewBox="0 0 80 40" className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="55%" stopColor="#CFF4FF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <path
          d="M4 20 H46"
          stroke={`url(#${gradientId})`}
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M19 12 L29 20 L19 28"
          stroke="#D9F6FF"
          strokeWidth="3.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.9"
        />
        <path
          d="M35 12 L45 20 L35 28"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.92"
        />
        <circle cx="9" cy="13" r="2.3" fill="#E6FAFF" opacity="0.85" />
        <circle cx="5.5" cy="26" r="1.7" fill="#E6FAFF" opacity="0.75" />
        <circle cx="15" cy="31" r="1.5" fill="#E6FAFF" opacity="0.65" />
      </svg>
    </div>
  );
}

export function SwimWithTheFlowStage({
  state,
  params,
  isPaused,
  activeFeedback,
  reducedMotion,
  dispatch,
}: GameStageProps<FishTaskState, FishTaskInput, FishTaskParams>) {
  const worldRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState<StageDims>(INITIAL_DIMS);

  useEffect(() => {
    const el = worldRef.current;
    if (!el) return;

    const measure = () => {
      const width = el.clientWidth;
      const height = el.clientHeight;
      const vmin = Math.min(window.innerWidth, window.innerHeight);
      const isNarrow = width < 640;
      const arrowSize = Math.max(52, Math.min(76, vmin * 0.085));
      const size = Math.max(44, Math.min(88, vmin * 0.095));
      // Reserve bottom band for timer bar + arrow cluster (+ centered task pill on narrow portrait).
      const reserve = arrowSize * 2 + 24 + 8 + 12 + (isNarrow ? 50 : 0);
      const topReserve = Math.max(isNarrow ? 88 : 62, Math.min(112, height * 0.16));
      setDims({ width, height, size, reserve, topReserve });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      const direction = KEY_DIRECTION[event.key];
      if (!direction) return;
      if (isPaused) return;
      event.preventDefault();
      if (state.locked || state.tutorialComplete) return;
      dispatch({ type: 'answer', direction });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch, isPaused, state.locked, state.tutorialComplete]);

  const variant: FishVariant = state.variant;
  const isMovement = variant === 'movement';
  const measured = dims.width > 0 && dims.height > 0;
  const period = Math.min(1600, Math.max(600, 1800 - params.speed * 4));
  const driftAmp =
    reducedMotion || !measured
      ? 0
      : Math.min(56, dims.width * 0.055, dims.height * 0.09);
  const moveVec = DIRECTION_VECTOR[state.movementDir];
  const size = measured ? dims.size : 44;
  const half = size * 0.62;

  const hasTimer = state.windowDurationMs > 0 && state.phase !== 'feedback';
  const timerRatio =
    state.windowDurationMs > 0
      ? clamp(state.windowMsRemaining / state.windowDurationMs, 0, 1)
      : 0;
  const timerLow = timerRatio < 0.3;
  const showFeedback =
    state.phase === 'feedback' && activeFeedback && state.lastOutcome !== null;
  const appearOpacity = state.phase === 'appear' ? 0.92 : 1;

  return (
    <div
      dir="rtl"
      data-testid="swim-with-the-flow-stage"
      data-variant={variant}
      data-phase={state.phase}
      data-step={state.tutorialStep}
      className="relative h-full w-full overflow-hidden"
      style={
        {
          background:
            'linear-gradient(160deg, #190A5C 0%, #241A82 24%, #163D86 54%, #0C5C7C 82%, #0A4A63 100%)',
          '--bt-arrow-size': 'clamp(52px, 8.5vmin, 76px)',
        } as CSSProperties
      }
    >
      <style>{`
        @keyframes bt-swim-bubble {
          0% { transform: translateY(0) scale(0.9); opacity: 0; }
          12% { opacity: 0.55; }
          100% { transform: translateY(-70vh) scale(1.1); opacity: 0; }
        }
        @keyframes bt-swim-seaweed {
          0%, 100% { transform: rotate(-2.5deg); }
          50% { transform: rotate(3deg); }
        }
      `}</style>

      {/* Background: glow, light rays, bubbles, seaweed */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[10%] top-[8%] h-[62%] w-[58%] rounded-full opacity-50"
        style={{
          background:
            'radial-gradient(circle, rgba(125,211,252,0.32) 0%, rgba(125,211,252,0) 68%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[8%] top-[35%] h-[55%] w-[50%] rounded-full opacity-40"
        style={{
          background:
            'radial-gradient(circle, rgba(64,224,208,0.28) 0%, rgba(64,224,208,0) 70%)',
        }}
      />

      <svg
        viewBox="0 0 1000 420"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[74%] w-full"
      >
        <defs>
          <linearGradient id="bt-sea-rays" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C6EEFF" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#C6EEFF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points="70,0 190,0 430,420 245,420" fill="url(#bt-sea-rays)" />
        <polygon
          points="380,0 450,0 650,420 540,420"
          fill="url(#bt-sea-rays)"
          opacity="0.75"
        />
        <polygon
          points="520,0 570,0 765,420 690,420"
          fill="url(#bt-sea-rays)"
          opacity="0.5"
        />
        <polygon
          points="710,0 835,0 1030,420 855,420"
          fill="url(#bt-sea-rays)"
          opacity="0.7"
        />
      </svg>

      {BUBBLES.map((bubble, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="pointer-events-none absolute z-0 rounded-full border border-white/45 bg-white/10"
          style={{
            left: `${bubble.left}%`,
            bottom: `${bubble.bottom}%`,
            width: bubble.size,
            height: bubble.size,
            animation: reducedMotion
              ? undefined
              : `bt-swim-bubble ${bubble.duration}s linear ${bubble.delay}s infinite`,
            opacity: reducedMotion ? 0.28 : undefined,
          }}
        />
      ))}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 z-0 h-[clamp(84px,20vh,150px)] w-[clamp(84px,15vw,180px)]"
        style={{
          transformOrigin: 'bottom center',
          animation: reducedMotion
            ? undefined
            : 'bt-swim-seaweed 5.5s ease-in-out infinite',
        }}
      >
        <Seaweed />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 z-0 h-[clamp(84px,20vh,150px)] w-[clamp(84px,15vw,180px)]"
        style={{
          transformOrigin: 'bottom center',
          animation: reducedMotion
            ? undefined
            : 'bt-swim-seaweed 6.5s ease-in-out 0.8s infinite',
        }}
      >
        <Seaweed mirrored />
      </div>

      {/* School world layer */}
      <div
        ref={worldRef}
        data-testid="ocean-world"
        className="absolute inset-0 z-10 overflow-hidden"
      >
        {state.school.map((member) => {
          const oscillation =
            driftAmp > 0
              ? Math.sin(
                  (state.elapsedMs / period) * Math.PI * 2 +
                    member.phaseOffset * Math.PI * 2,
                )
              : 0;
          const driftX = moveVec.x * oscillation * driftAmp;
          const driftY = moveVec.y * oscillation * driftAmp;

          let leftStyle: string;
          let topStyle: string;
          if (measured) {
            const minCX = half;
            const maxCX = Math.max(minCX, dims.width - half);
            const minCY = dims.topReserve + half;
            const maxCY = Math.max(minCY, dims.height - dims.reserve - half);
            const baseX = clamp((member.xPct / 100) * dims.width, minCX, maxCX);
            const baseY = clamp((member.yPct / 100) * dims.height, minCY, maxCY);
            leftStyle = `${clamp(baseX + driftX, minCX, maxCX).toFixed(2)}px`;
            topStyle = `${clamp(baseY + driftY, minCY, maxCY).toFixed(2)}px`;
          } else {
            leftStyle = `${member.xPct}%`;
            topStyle = `${member.yPct}%`;
          }

          return (
            <div
              key={member.id}
              data-creature-id={member.id}
              className="pointer-events-none absolute select-none"
              style={{
                left: leftStyle,
                top: topStyle,
                width: size,
                height: size,
                transform: 'translate(-50%, -50%)',
                opacity: appearOpacity,
              }}
            >
              <CreatureTrail
                id={member.id}
                size={size}
                direction={state.movementDir}
              />
              <div
                data-head-dir={state.headDir}
                data-movement-dir={state.movementDir}
                data-species={member.species}
                className="relative z-10 h-full w-full"
                style={{
                  transform: `rotate(${DIRECTION_ANGLE[state.headDir]}deg) scale(${member.scale})`,
                }}
              >
                <div
                  className="h-full w-full"
                  style={{
                    filter: 'drop-shadow(0 4px 5px rgba(7,4,30,0.38))',
                    transition: reducedMotion ? undefined : 'filter 300ms ease',
                  }}
                >
                  <SeaCreatureSvg
                    species={member.species}
                    variant={variant}
                    reducedMotion={reducedMotion}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Transient feedback indicator (respects activeFeedback setting) */}
      {showFeedback ? (
        <div
          data-testid="feedback-indicator"
          data-outcome={state.lastOutcome ?? ''}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[46%] z-30 -translate-x-1/2 -translate-y-1/2"
        >
          <span
            className={cn(
              'flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-white text-white shadow-[0_10px_28px_rgba(5,3,28,0.45)] min-[901px]:h-20 min-[901px]:w-20',
              state.lastOutcome === 'correct' ? 'bg-[#1BA94C]' : 'bg-[#E5484D]',
            )}
          >
            {state.lastOutcome === 'correct' ? (
              <Check
                aria-hidden="true"
                className="h-9 w-9 min-[901px]:h-11 min-[901px]:w-11"
                strokeWidth={4}
              />
            ) : (
              <X
                aria-hidden="true"
                className="h-9 w-9 min-[901px]:h-11 min-[901px]:w-11"
                strokeWidth={4}
              />
            )}
          </span>
        </div>
      ) : null}

      {/* Linear response timer bar (CSS-px overlay above arrows) */}
      {hasTimer ? (
        <div
          className="pointer-events-none absolute left-1/2 z-20 -translate-x-1/2"
          style={{
            bottom: 'calc(var(--bt-arrow-size) * 2 + 24px)',
            width: 'min(260px, 56vw)',
          }}
        >
          <div
            data-testid="response-timer"
            data-low={timerLow ? 'true' : 'false'}
            aria-hidden="true"
            className="h-2 w-full overflow-hidden rounded-full bg-white/15 shadow-[0_2px_8px_rgba(5,3,28,0.35)]"
          >
            <div
              className="h-full rounded-full"
              style={{
                width: `${(timerRatio * 100).toFixed(2)}%`,
                backgroundColor: timerLow ? '#FF8A3D' : '#7DD3FC',
                transition: reducedMotion
                  ? 'none'
                  : 'background-color 150ms linear',
              }}
            />
          </div>
        </div>
      ) : null}

      {/* Task pill — bottom-left on wide screens; centered above timer+arrows on narrow portrait phones */}
      <div
        id="task-pill"
        data-testid="task-pill"
        data-variant={variant}
        className={cn(
          'absolute z-20 flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-sm font-extrabold shadow-[0_10px_24px_rgba(5,3,28,0.4)] min-[901px]:px-5 min-[901px]:py-2.5 min-[901px]:text-base',
          dims.width < 640
            ? 'left-1/2 -translate-x-1/2 whitespace-nowrap'
            : 'left-3 bottom-3',
        )}
        style={{
          bottom:
            dims.width < 640
              ? 'calc(var(--bt-arrow-size) * 2 + 40px)'
              : undefined,
          backgroundColor: isMovement ? '#1A63D8' : '#F39200',
          color: isMovement ? '#FFFFFF' : '#1B0B5E',
          transition: reducedMotion
            ? undefined
            : 'background-color 300ms ease, color 300ms ease',
        }}
      >
        <span
          aria-hidden="true"
          className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: isMovement ? '#BDE7FF' : '#1B0B5E' }}
        />
        <span>
          {isMovement
            ? COPY.games.fishTask.pillMovement
            : COPY.games.fishTask.pillPointing}
        </span>
      </div>

      {/* Fixed CSS-pixel inverted-T arrow controls (never world-scaled) */}
      <div
        dir="ltr"
        role="group"
        aria-label={COPY.games.fishTask.arrowGroupAria}
        aria-describedby="task-pill"
        data-testid="arrow-controls"
        className="absolute left-1/2 z-30 grid -translate-x-1/2"
        style={{
          bottom: 8,
          gap: 6,
          gridTemplateColumns: 'repeat(3, var(--bt-arrow-size))',
          gridTemplateRows: 'repeat(2, var(--bt-arrow-size))',
        }}
      >
        {ARROW_LAYOUT.map(({ direction, row, col }) => {
          const Icon = ARROW_ICONS[direction];
          const locked = state.locked || state.tutorialComplete;
          return (
            <button
              key={direction}
              type="button"
              data-arrow={direction}
              aria-label={COPY.games.fishTask.arrows[direction]}
              disabled={locked}
              onClick={() => dispatch({ type: 'answer', direction })}
              className={cn(
                'flex items-center justify-center rounded-[18px] border-2 shadow-[0_6px_16px_rgba(5,3,28,0.45)] transition duration-100',
                locked
                  ? 'cursor-default border-white/25 bg-white/70 text-[#1B0B5E]/55'
                  : 'cursor-pointer border-white bg-white text-[#1B0B5E] hover:brightness-105 active:scale-95',
              )}
              style={{
                width: 'var(--bt-arrow-size)',
                height: 'var(--bt-arrow-size)',
                gridRow: row + 1,
                gridColumn: col + 1,
              }}
            >
              <Icon
                aria-hidden="true"
                style={{ width: '44%', height: '44%' }}
                strokeWidth={3.2}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
