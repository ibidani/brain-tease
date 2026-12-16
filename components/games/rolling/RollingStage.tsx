'use client';

import { useEffect, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { Check, Megaphone, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import type { RollingParams } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import { isInteractiveElementFocused } from '@/lib/engine/keyboard';
import type { GameStageProps } from '@/lib/engine/types';
import {
  COLOR_FADE_MS,
  FEEDBACK_MS,
  POP_HIDE_MS,
  RESPAWN_MS,
  TARGET_PALETTE,
  ZONE_PULSE_MS,
  type RollingBall,
  type RollingInput,
  type RollingState,
} from '@/lib/games/rolling/engine';
import {
  BALL_RADIUS,
  OUTER_RING_RADIUS,
  STATIONS,
  STRICT_ZONE_RADIUS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '@/lib/games/rolling/track';
import { cn } from '@/lib/utils';

// ---------------------------------------------------------------------------
// Track geometry constants (mirrors lib/games/rolling/track.ts)
// ---------------------------------------------------------------------------
const TRACK_X = 180;
const TRACK_Y = 155;
const TRACK_W = 920;
const TRACK_H = 410;
const TRACK_R = 140;

function isTutorialPausedStep(step: RollingState['step']): boolean {
  return step === 'T2' || step === 'T3' || step === 'T5';
}

function isModalStep(step: RollingState['step']): boolean {
  return step === 'T1' || step === 'complete';
}

function TutorialIntroModal({ dispatch }: { dispatch: (action: RollingInput) => void }) {
  return (
    <Modal
      open
      title={COPY.common.newChallengeBadge}
      maxWidthClass="max-w-[640px]"
      badge={
        <span className="inline-flex items-center gap-2 rounded-full bg-[#2151C7] px-4 py-1.5 text-sm font-bold text-white">
          <Megaphone aria-hidden="true" className="h-4 w-4" />
          {COPY.common.newChallengeBadge}
        </span>
      }
    >
      <p className="text-center font-medium leading-relaxed text-[var(--ink-on-light)]">
        {COPY.games.rolling.tutorialT1}
      </p>
      <div className="mt-7 flex justify-center">
        <Button
          size="lg"
          className="min-w-[140px]"
          onClick={() => dispatch({ type: 'tutorial-next' })}
        >
          {COPY.common.continueCta}
        </Button>
      </div>
    </Modal>
  );
}

function TargetBall({
  ball,
  targetColor,
  prevTargetColor,
  fadeRatio,
  tutorialMode,
}: {
  ball: RollingBall;
  targetColor: string;
  prevTargetColor: string | null;
  fadeRatio: number;
  tutorialMode: boolean;
}) {
  if (ball.caught) {
    if (tutorialMode) {
      return (
        <g
          transform={`translate(${ball.x} ${ball.y})`}
          data-ball-kind="target"
          data-ball-id={ball.id}
          data-caught="true"
        >
          <circle r={24} fill="#0E5228" fillOpacity={0.55} stroke="#5CE08A" strokeWidth={4} />
          <path
            d="M -9 0 L -3 6 L 9 -7"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );
    }
    if (ball.respawnInMs <= POP_HIDE_MS) return null;
    const progress = 1 - (ball.respawnInMs - POP_HIDE_MS) / (RESPAWN_MS - POP_HIDE_MS);
    return (
      <g aria-hidden="true" data-ball-kind="target-pop" data-ball-id={ball.id}>
        <circle
          cx={ball.x}
          cy={ball.y}
          r={BALL_RADIUS + progress * 20}
          fill="none"
          stroke={targetColor}
          strokeWidth={4}
          opacity={Math.max(0, 1 - progress)}
        />
      </g>
    );
  }

  return (
    <g
      transform={`translate(${ball.x} ${ball.y})`}
      data-ball-kind="target"
      data-ball-id={ball.id}
    >
      <circle r={BALL_RADIUS} fill={targetColor} stroke="#FFFFFF" strokeWidth={2.4} />
      {fadeRatio > 0 && prevTargetColor ? (
        <circle r={BALL_RADIUS - 1.4} fill={prevTargetColor} opacity={fadeRatio} />
      ) : null}
      <ellipse
        cx={-5}
        cy={-6.5}
        rx={5.4}
        ry={3.2}
        fill="#FFFFFF"
        opacity={0.34}
        transform="rotate(-28 -5 -6.5)"
      />
      <path
        d="M 0 -8.5 L 2.4 -2.4 L 8.5 0 L 2.4 2.4 L 0 8.5 L -2.4 2.4 L -8.5 0 L -2.4 -2.4 Z"
        fill="#FFFFFF"
        opacity={0.97}
      />
    </g>
  );
}

function DistractorBall({ ball }: { ball: RollingBall }) {
  return (
    <g
      transform={`translate(${ball.x} ${ball.y})`}
      data-ball-kind="distractor"
      data-ball-id={ball.id}
    >
      <circle r={BALL_RADIUS} fill="#4F7CFF" stroke="#FFFFFF" strokeWidth={2.4} />
      <ellipse
        cx={-5}
        cy={-6.5}
        rx={5.4}
        ry={3.2}
        fill="#FFFFFF"
        opacity={0.3}
        transform="rotate(-28 -5 -6.5)"
      />
      <circle r={6.2} fill="none" stroke="#FFFFFF" strokeWidth={2.6} />
    </g>
  );
}

function NogoBall({
  ball,
  targetColor,
  reducedMotion,
}: {
  ball: RollingBall;
  targetColor: string;
  reducedMotion: boolean;
}) {
  return (
    <g
      transform={`translate(${ball.x} ${ball.y})`}
      data-ball-kind="nogo"
      data-ball-id={ball.id}
    >
      <circle
        r={26}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={2.4}
        strokeDasharray="5 5"
        opacity={0.92}
        className={reducedMotion ? undefined : 'animate-pulse'}
      />
      <circle r={BALL_RADIUS} fill={targetColor} stroke="#FFFFFF" strokeWidth={2.4} />
      <rect x={-1.9} y={-9} width={3.8} height={10.5} rx={1.9} fill="#FFFFFF" />
      <circle cy={6.2} r={2.2} fill="#FFFFFF" />
    </g>
  );
}

export function RollingStage({
  state,
  isPaused,
  activeFeedback,
  reducedMotion,
  dispatch,
}: GameStageProps<RollingState, RollingInput, RollingParams>) {
  const tutorialModal = state.mode === 'tutorial' && state.step === 'T1';
  const tutorialComplete = state.tutorialComplete || state.step === 'complete';
  const pausedTutorialStep =
    state.mode === 'tutorial' && isTutorialPausedStep(state.step);

  // Keyboard: Space presses (single dispatcher ignores repeats / focused controls).
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' && event.key !== ' ') return;
      if (event.repeat) return;
      if (isPaused || tutorialComplete) return;
      if (isInteractiveElementFocused(event.target)) return;
      if (
        state.mode === 'tutorial' &&
        (isModalStep(state.step) || isTutorialPausedStep(state.step))
      ) {
        if (!isModalStep(state.step)) event.preventDefault();
        return;
      }
      event.preventDefault();
      dispatch({ type: 'press' });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch, isPaused, state.mode, state.step, tutorialComplete]);

  if (tutorialModal) {
    return <TutorialIntroModal dispatch={dispatch} />;
  }

  const station = STATIONS[state.activeZoneIndex] ?? STATIONS[0]!;
  const fadeRatio =
    !reducedMotion && state.colorFadeMs > 0 && state.prevTargetColor
      ? state.colorFadeMs / COLOR_FADE_MS
      : 0;
  const pulseRatio =
    state.zonePulseMs > 0 ? 1 - state.zonePulseMs / ZONE_PULSE_MS : 1;
  const wrongFlash =
    state.mode === 'practice' && state.lastOutcome === 'wrong' && state.feedbackMs > 0
      ? state.feedbackMs / FEEDBACK_MS
      : 0;
  const highlightZone = state.mode === 'tutorial' && state.step === 'T3';

  const wrongActive =
    state.mode === 'practice' && state.lastOutcome === 'wrong' && state.feedbackMs > 0;
  const tutorialGreatActive =
    state.mode === 'tutorial' &&
    state.step === 'T4' &&
    state.tutorialCatchPending &&
    state.feedbackMs > 0;
  const missActive =
    state.mode === 'practice' && state.missIndicatorMs > 0 && state.lastOutcome === 'miss';

  const showTapButton =
    !tutorialComplete && (state.mode === 'practice' || state.step === 'T4' || state.step === 'T6');
  const showNextButton = pausedTutorialStep;
  const showFirework =
    state.mode === 'practice' &&
    state.showFireworks &&
    !reducedMotion &&
    state.activeFirework !== null;

  // Firework seeds stable per burst id.
  const firework = state.activeFirework;
  const fireworkProgress = firework
    ? Math.max(0, Math.min(1, 1 - firework.remainingMs / firework.durationMs))
    : 0;
  const fireworkColor = firework?.color ?? TARGET_PALETTE[0];

  const handlePlayfieldPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (isPaused || tutorialComplete) return;
    if (state.mode === 'tutorial') {
      if (state.step !== 'T4' && state.step !== 'T6') return;
      if (state.step === 'T4' && state.tutorialCatchPending) return;
    }
    dispatch({ type: 'press' });
  };

  const handleTapPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    event.preventDefault();
    if (isPaused || tutorialComplete) return;
    dispatch({ type: 'press' });
  };

  const handleTapClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    // Pointer presses are handled on pointerdown; keyboard activation has detail 0.
    if (event.detail === 0 && !isPaused && !tutorialComplete) {
      dispatch({ type: 'press' });
    }
  };

  return (
    <div
      dir="rtl"
      data-testid="g2-stage"
      data-step={state.step}
      data-phase={state.phase}
      className="relative h-full w-full touch-manipulation overflow-hidden select-none"
      onPointerDown={handlePlayfieldPointerDown}
    >
      {/* World layer: 1280×720 viewBox scaled to fit the playfield */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <svg
          viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`}
          preserveAspectRatio="xMidYMid meet"
          className="h-full w-full"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <radialGradient id="g2-field" cx="50%" cy="48%" r="66%">
              <stop offset="0%" stopColor="#2E1C86" />
              <stop offset="58%" stopColor="#1B0B5E" />
              <stop offset="100%" stopColor="#11063E" />
            </radialGradient>
            <radialGradient id="g2-pad-gloss" cx="36%" cy="28%" r="78%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
              <stop offset="42%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.2" />
            </radialGradient>
          </defs>

          <rect
            x={20}
            y={14}
            width={WORLD_WIDTH - 40}
            height={WORLD_HEIGHT - 28}
            rx={28}
            fill="url(#g2-field)"
          />

          {/* Track loop: rounded rect x∈[180,1100], y∈[155,565], r=140 */}
          <rect
            x={TRACK_X}
            y={TRACK_Y}
            width={TRACK_W}
            height={TRACK_H}
            rx={TRACK_R}
            ry={TRACK_R}
            fill="none"
            stroke="#0D0736"
            strokeWidth={60}
          />
          <rect
            x={TRACK_X}
            y={TRACK_Y}
            width={TRACK_W}
            height={TRACK_H}
            rx={TRACK_R}
            ry={TRACK_R}
            fill="none"
            stroke="#3A2AA6"
            strokeWidth={46}
          />
          <rect
            x={TRACK_X}
            y={TRACK_Y}
            width={TRACK_W}
            height={TRACK_H}
            rx={TRACK_R}
            ry={TRACK_R}
            fill="none"
            stroke="#7C66F0"
            strokeWidth={34}
            opacity={0.18}
          />
          <rect
            x={TRACK_X}
            y={TRACK_Y}
            width={TRACK_W}
            height={TRACK_H}
            rx={TRACK_R}
            ry={TRACK_R}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2.5}
            strokeDasharray="12 18"
            opacity={0.28}
          />

          {/* Inactive station pads */}
          {STATIONS.map((s) =>
            s.index === state.activeZoneIndex ? null : (
              <g key={`inactive-${s.index}`}>
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={STRICT_ZONE_RADIUS}
                  fill="#170C4C"
                  fillOpacity={0.6}
                  stroke="#FFFFFF"
                  strokeOpacity={0.14}
                  strokeWidth={2}
                />
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={OUTER_RING_RADIUS}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity={0.08}
                  strokeWidth={2}
                  strokeDasharray="6 10"
                />
              </g>
            ),
          )}

          {/* Active target zone */}
          <g data-testid="g2-zone">
            <circle
              cx={station.x}
              cy={station.y}
              r={OUTER_RING_RADIUS}
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity={0.18}
              strokeWidth={2.4}
              strokeDasharray="6 10"
            />
            <circle
              cx={station.x}
              cy={station.y}
              r={STRICT_ZONE_RADIUS}
              fill={state.targetColor}
            />
            {fadeRatio > 0 && state.prevTargetColor ? (
              <circle
                cx={station.x}
                cy={station.y}
                r={STRICT_ZONE_RADIUS}
                fill={state.prevTargetColor}
                opacity={fadeRatio}
              />
            ) : null}
            <circle
              cx={station.x}
              cy={station.y}
              r={STRICT_ZONE_RADIUS}
              fill="url(#g2-pad-gloss)"
            />
            <circle
              cx={station.x}
              cy={station.y}
              r={STRICT_ZONE_RADIUS}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={4}
            />
            <circle
              cx={station.x}
              cy={station.y}
              r={STRICT_ZONE_RADIUS - 8}
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity={0.35}
              strokeWidth={1.5}
            />
            {!reducedMotion && state.zonePulseMs > 0 ? (
              <circle
                cx={station.x}
                cy={station.y}
                r={STRICT_ZONE_RADIUS + (1 - pulseRatio) * 40}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={4}
                opacity={Math.max(0, pulseRatio * 0.8)}
              />
            ) : null}
            {wrongFlash > 0 ? (
              <circle
                cx={station.x}
                cy={station.y}
                r={STRICT_ZONE_RADIUS + 7}
                fill="none"
                stroke="#FF6B6B"
                strokeWidth={5}
                opacity={Math.max(0.25, wrongFlash)}
              />
            ) : null}
            {highlightZone ? (
              <circle
                cx={station.x}
                cy={station.y}
                r={72}
                fill="none"
                stroke="#FFE08A"
                strokeWidth={5}
                className={reducedMotion ? undefined : 'animate-pulse'}
              />
            ) : null}
            <text
              x={station.x}
              y={station.y + 85}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize={22}
              fontWeight={800}
              stroke="#140A45"
              strokeWidth={4}
              paintOrder="stroke"
              style={{ fontFamily: 'var(--font-rubik), Rubik, system-ui, sans-serif' }}
            >
              {COPY.games.rolling.zoneLabel}
            </text>
          </g>

          {/* Balls */}
          {state.distractors.map((ball) => (
            <DistractorBall key={`d-${ball.id}`} ball={ball} />
          ))}
          {state.targets.map((ball) => (
            <TargetBall
              key={`t-${ball.id}`}
              ball={ball}
              targetColor={state.targetColor}
              prevTargetColor={state.prevTargetColor}
              fadeRatio={fadeRatio}
              tutorialMode={state.mode === 'tutorial'}
            />
          ))}
          {state.nogoBalls.map((ball) => (
            <NogoBall
              key={`n-${ball.id}`}
              ball={ball}
              targetColor={state.targetColor}
              reducedMotion={reducedMotion}
            />
          ))}

          {/* Decorative corner firework (Advanced/Difficult, never under reduced motion) */}
          {showFirework && firework ? (
            <g
              aria-hidden="true"
              data-testid="g2-firework"
              transform={`translate(${firework.x} ${firework.y})`}
              opacity={Math.max(0, Math.min(1, (1 - fireworkProgress) * 1.5))}
            >
              {Array.from({ length: 10 }, (_, index) => {
                const angle = (index / 10) * Math.PI * 2;
                const inner = 8 + fireworkProgress * 20;
                const outer = 18 + fireworkProgress * 46;
                return (
                  <line
                    key={index}
                    x1={Math.cos(angle) * inner}
                    y1={Math.sin(angle) * inner}
                    x2={Math.cos(angle) * outer}
                    y2={Math.sin(angle) * outer}
                    stroke={fireworkColor}
                    strokeWidth={4}
                    strokeLinecap="round"
                  />
                );
              })}
              <circle r={5} fill="#FFFFFF" />
            </g>
          ) : null}
        </svg>
      </div>

      {/* Text / icon feedback banner (text suppressed when activeFeedback is off) */}
      {wrongActive || tutorialGreatActive || (missActive && activeFeedback) ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[clamp(58px,12vh,108px)] z-20 flex justify-center px-4"
        >
          {wrongActive ? (
            <div
              className={cn(
                'bt-scaled-sm inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-extrabold shadow-[0_8px_24px_rgba(8,4,32,0.4)]',
                'border-[#FF7A78] bg-[#3B0F1A]/92 text-[#FFE1E1]',
              )}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E5484D] text-white">
                <X className="h-4 w-4" strokeWidth={3.2} />
              </span>
              {activeFeedback && state.feedbackText ? (
                <span>{state.feedbackText}</span>
              ) : null}
            </div>
          ) : null}

          {tutorialGreatActive ? (
            <div className="bt-scaled-sm inline-flex items-center gap-2 rounded-full border border-[#5CE08A] bg-[#0E5228]/92 px-4 py-1.5 font-extrabold text-white shadow-[0_8px_24px_rgba(8,4,32,0.4)]">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#21B35B] text-white">
                <Check className="h-4 w-4" strokeWidth={3.2} />
              </span>
              {activeFeedback ? <span>{state.feedbackText}</span> : null}
            </div>
          ) : null}

          {missActive && activeFeedback && !wrongActive && !tutorialGreatActive ? (
            <div className="inline-flex items-center rounded-full border border-white/15 bg-[#120A3F]/80 px-3.5 py-1 text-xs font-bold text-white/75 shadow-sm">
              {COPY.common.missShort}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Centered green Next button for paused tutorial steps (T2/T3/T5) */}
      {showNextButton ? (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
          <Button
            data-testid="g2-next-button"
            size="lg"
            className="pointer-events-auto min-h-[54px] min-w-[140px] shadow-[0_10px_28px_rgba(8,4,32,0.45)]"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => dispatch({ type: 'tutorial-next' })}
          >
            {COPY.common.nextCta}
          </Button>
        </div>
      ) : null}

      {/* Fixed CSS-pixel bottom-center tap button (≥44×44 at all viewports) */}
      {showTapButton ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-[clamp(8px,2vh,16px)] z-30 flex justify-center px-4">
          <Button
            data-testid="g2-tap-button"
            variant="orange"
            size="lg"
            className="pointer-events-auto min-h-[54px] w-[min(260px,76vw)] rounded-[18px] px-8 text-lg font-extrabold shadow-[0_8px_24px_rgba(8,4,32,0.45)] sm:min-h-[48px] sm:w-auto sm:min-w-[160px]"
            onPointerDown={handleTapPointerDown}
            onClick={handleTapClick}
          >
            {COPY.games.rolling.tapHereBtn}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
