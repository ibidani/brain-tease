'use client';

import { Fragment } from 'react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/Button';
import type { StageConfig } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import { LEVEL_META } from '@/lib/demo/levels';
import { formatPercent } from '@/lib/demo/scoring';
import type { Level } from '@/lib/engine/types';
import { cn } from '@/lib/utils';
import { CheckIcon, FlagIcon, PinIcon, PlayTriangleIcon } from './icons';
import { STAGE_MEDALLION_BG, StageMedallionArt } from './stageArt';

export type JourneyPhase = 'overview' | 'overview-between' | 'final-overview';

export interface JourneyOverviewProps {
  phase: JourneyPhase;
  level: Level;
  stages: readonly StageConfig[];
  stageIndex: number;
  stageScores: readonly (number | null)[];
  overallScore: number | null;
  reducedMotion: boolean;
  onPrimary: () => void;
}

type StageNodeState = 'todo' | 'current' | 'done';

function Connector() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 32 16"
      className="h-3.5 w-3 shrink-0 self-center text-white/45 min-[480px]:h-4 min-[480px]:w-4 min-[901px]:w-8"
      fill="none"
    >
      <path d="M28 8H6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M11 3 5 8l6 5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StageNode({
  stage,
  state,
  score,
  reducedMotion,
}: {
  stage: StageConfig;
  state: StageNodeState;
  score: number | null;
  reducedMotion: boolean;
}) {
  const isFifth = stage.order === 5;

  return (
    <div
      data-stage={stage.order}
      data-state={state}
      role="img"
      aria-label={COPY.overview.stageAriaLabel(stage.order)}
      className="relative flex shrink-0 flex-col items-center"
    >
      {/* Marker row: pin for current, check for done, flag over stage 5 */}
      <div className="relative flex h-6 w-full items-end justify-center min-[901px]:h-8">
        {state === 'current' ? (
          <PinIcon className="relative z-10 h-5 w-5 min-[901px]:h-7 min-[901px]:w-7" />
        ) : null}
        {state === 'done' ? (
          <span className="relative z-10 inline-flex h-5 w-5 translate-y-1.5 items-center justify-center rounded-full border-2 border-white bg-[#21B35B] text-white shadow-sm min-[901px]:h-6 min-[901px]:w-6">
            <CheckIcon className="h-3 w-3 min-[901px]:h-3.5 min-[901px]:w-3.5" />
          </span>
        ) : null}
        {isFifth ? (
          <FlagIcon className="absolute -top-0.5 end-0 h-5 w-5 min-[901px]:h-6 min-[901px]:w-6" />
        ) : null}
      </div>

      <div className="relative mt-1">
        {state === 'current' ? (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1.5 rounded-full border-2 border-[#FF7425]"
            initial={false}
            animate={
              reducedMotion
                ? { opacity: 0.55 }
                : { scale: [1, 1.08, 1], opacity: [0.65, 0.2, 0.65] }
            }
            transition={
              reducedMotion
                ? undefined
                : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
            }
          />
        ) : null}

        <div
          className={cn(
            'relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-[3px] shadow-[0_8px_20px_rgba(8,4,32,0.32)] min-[480px]:h-14 min-[480px]:w-14 min-[901px]:h-[76px] min-[901px]:w-[76px]',
            state === 'todo' &&
              'border-white/25 opacity-65 saturate-[0.25] brightness-[0.82]',
            state === 'current' && 'border-[#FF7425]',
            state === 'done' && 'border-[#21B35B]',
          )}
          style={{ backgroundColor: STAGE_MEDALLION_BG[stage.id] }}
        >
          <StageMedallionArt stageId={stage.id} className="h-full w-full" />
        </div>

        <span
          className={cn(
            'absolute -bottom-1 -end-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[var(--hud)] px-1 text-[11px] font-extrabold tabular-nums shadow-sm min-[901px]:h-6 min-[901px]:min-w-6 min-[901px]:text-xs',
            state === 'todo' && 'bg-[#B8B3D6] text-[#2C2554]',
            state === 'current' && 'bg-[#FF7425] text-white',
            state === 'done' && 'bg-[#17783C] text-white',
          )}
        >
          {stage.order}
        </span>
      </div>

      {/* Score slot under medallion (rounded integer percent) */}
      <div className="mt-1.5 flex h-5 items-center justify-center min-[901px]:mt-2 min-[901px]:h-6">
        {state === 'done' && score !== null ? (
          <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-extrabold text-[#1B3FD0] tabular-nums shadow-sm min-[901px]:px-2.5 min-[901px]:text-xs">
            {`${Math.round(score)}%`}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function JourneyOverview({
  phase,
  level,
  stages,
  stageIndex,
  stageScores,
  overallScore,
  reducedMotion,
  onPrimary,
}: JourneyOverviewProps) {
  const isInitial = phase === 'overview';
  const isFinal = phase === 'final-overview';
  const title = isInitial
    ? COPY.overview.titleWithMinutes(LEVEL_META[level].estimatedMinutes)
    : COPY.overview.shortTitle;

  return (
    <div className="flex h-full w-full items-center justify-center overflow-y-auto px-3 py-3 min-[901px]:px-6 min-[901px]:py-5">
      <div className="my-auto flex w-full max-w-[1080px] flex-col items-center text-center">
        <h1 className="bt-scaled-xl leading-tight font-extrabold text-white drop-shadow-[0_4px_18px_rgba(10,4,40,0.4)]">
          {title}
        </h1>

        <p className="mt-1.5 flex items-center justify-center gap-2 text-[13px] font-bold text-[var(--ink-muted)] min-[901px]:mt-2 min-[901px]:text-base">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--teal)] shadow-[0_0_10px_rgba(62,150,175,0.8)] min-[901px]:h-2.5 min-[901px]:w-2.5"
          />
          <span>{COPY.overview.subline}</span>
        </p>

        {isFinal ? (
          <div className="mt-3 flex flex-col items-center gap-1.5 rounded-[20px] bg-white px-5 py-2.5 text-[var(--ink-on-light)] shadow-[0_12px_30px_rgba(8,4,32,0.3)] min-[901px]:mt-5 min-[901px]:px-7 min-[901px]:py-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#E3F8EB] px-3.5 py-1 text-xs font-extrabold text-[#116230] min-[901px]:px-4 min-[901px]:text-sm">
              <span
                aria-hidden="true"
                className="inline-block h-2 w-2 rounded-full bg-[#21B35B]"
              />
              {COPY.overview.finalRibbon}
            </span>
            <span className="bt-scaled-text font-extrabold text-[#1B3FD0]">
              {COPY.overview.finalAverage(formatPercent(overallScore ?? 0))}
            </span>
          </div>
        ) : null}

        <div
          dir="rtl"
          data-testid="stage-map"
          className="mt-4 flex w-full items-center justify-center gap-0.5 min-[901px]:mt-8 min-[901px]:gap-1"
        >
          {/* Decorative play circle at journey start (rightmost in RTL) */}
          <span
            aria-hidden="true"
            className="me-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-white/55 text-white/85 min-[480px]:inline-flex min-[901px]:me-1 min-[901px]:h-11 min-[901px]:w-11"
          >
            <PlayTriangleIcon className="me-0.5 h-3 w-3 rotate-180 min-[901px]:h-4 min-[901px]:w-4" />
          </span>

          {stages.map((stage, idx) => {
            const score = stageScores[idx] ?? null;
            const state: StageNodeState =
              score !== null ? 'done' : idx === stageIndex ? 'current' : 'todo';

            return (
              <Fragment key={stage.id}>
                {idx > 0 ? <Connector /> : null}
                <StageNode
                  stage={stage}
                  state={state}
                  score={score}
                  reducedMotion={reducedMotion}
                />
              </Fragment>
            );
          })}
        </div>

        <Button
          size="lg"
          onClick={onPrimary}
          className="mt-4 min-h-[46px] px-8 text-base min-[901px]:mt-7 min-[901px]:min-h-[54px] min-[901px]:px-10 min-[901px]:text-lg"
        >
          {isInitial ? COPY.overview.startCta : COPY.overview.continueCta}
        </Button>
      </div>
    </div>
  );
}
