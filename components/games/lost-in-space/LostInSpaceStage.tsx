'use client';

import { Check, Megaphone, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import type { LostInSpaceParams } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import { round2 } from '@/lib/demo/scoring';
import type { GameStageProps } from '@/lib/engine/types';
import type { LostInSpaceInput, LostInSpaceState } from '@/lib/games/lostInSpace/engine';
import { getSpaceItemById, type SpaceItem } from '@/lib/games/lostInSpace/items';
import { useTrainingStore } from '@/lib/store/trainingStore';
import { cn } from '@/lib/utils';
import { SpaceItemIcon } from './SpaceItemIcon';

const STAGE_CSS = `
@keyframes bt-g3-breathe {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.04); }
}
@keyframes bt-g3-pop-in {
  0% { opacity: 0; transform: scale(0.82); }
  100% { opacity: 1; transform: scale(1); }
}
.bt-g3-breathe { animation: bt-g3-breathe 4s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .bt-g3-breathe { animation: none; }
}
`;

function resolvePoolItems(ids: readonly string[]): SpaceItem[] {
  const resolved: SpaceItem[] = [];
  for (const id of ids) {
    const item = getSpaceItemById(id);
    if (item !== undefined) resolved.push(item);
  }
  return resolved;
}

function TutorialIntroModal({
  dispatch,
}: {
  dispatch: (action: LostInSpaceInput) => void;
}) {
  return (
    <Modal
      open
      title={COPY.common.newChallengeBadge}
      maxWidthClass="max-w-[660px]"
      badge={
        <span className="inline-flex items-center gap-2 rounded-full bg-[#2151C7] px-4 py-1.5 text-sm font-bold text-white">
          <Megaphone aria-hidden="true" className="h-4 w-4" />
          {COPY.common.newChallengeBadge}
        </span>
      }
    >
      <p className="text-center font-medium leading-relaxed text-[var(--ink-on-light)]">
        {COPY.games.lostInSpace.tutorialIntro}
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Button size="lg" onClick={() => dispatch({ type: 'tutorial-continue' })}>
          {COPY.common.continueCta}
        </Button>
        <Button
          variant="blue"
          size="lg"
          onClick={() => useTrainingStore.getState().skipTutorialToPractice()}
        >
          {COPY.hud.skipTutorial}
        </Button>
      </div>
    </Modal>
  );
}

function BlackHoleBackdrop({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, #05020F 0%, #170A45 24%, #2A1678 46%, #1B0B5E 72%, #0E0636 100%)',
        }}
      />
      <div className="bt-starfield absolute inset-0 opacity-80" />
      <div
        className="absolute inset-0 opacity-65"
        style={{
          backgroundImage:
            'radial-gradient(2px 2px at 8% 16%, rgba(255,255,255,0.7) 50%, transparent 100%), radial-gradient(1.5px 1.5px at 21% 46%, rgba(190,220,255,0.6) 50%, transparent 100%), radial-gradient(2px 2px at 35% 84%, rgba(255,255,255,0.55) 50%, transparent 100%), radial-gradient(1.5px 1.5px at 59% 12%, rgba(255,230,160,0.65) 50%, transparent 100%), radial-gradient(2px 2px at 78% 32%, rgba(255,255,255,0.6) 50%, transparent 100%), radial-gradient(1.5px 1.5px at 92% 78%, rgba(190,220,255,0.55) 50%, transparent 100%), radial-gradient(2px 2px at 66% 92%, rgba(255,255,255,0.5) 50%, transparent 100%), radial-gradient(1.5px 1.5px at 46% 62%, rgba(255,230,160,0.45) 50%, transparent 100%)',
        }}
      />

      {/* Central breathing black hole with concentric blurred rings */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div
          className={cn(
            'relative',
            reducedMotion ? undefined : 'bt-g3-breathe',
          )}
          style={{
            width: 'clamp(112px, 21vmin, 230px)',
            height: 'clamp(112px, 21vmin, 230px)',
          }}
        >
          <div
            className="absolute -inset-[46%] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(140,111,232,0) 33%, rgba(140,111,232,0.22) 50%, rgba(74,43,181,0.12) 66%, rgba(27,11,94,0) 80%)',
            }}
          />
          <div className="absolute inset-0 rounded-full border border-[#B49CFF]/25 shadow-[0_0_46px_rgba(140,111,232,0.4)]" />
          <div className="absolute inset-[13%] rounded-full border border-[#8C6FE8]/35" />
          <div
            className="absolute inset-[22%] rounded-full opacity-80"
            style={{
              background:
                'conic-gradient(from 200deg, #FF9F43, #FFD166 70deg, #B18CFF 170deg, #5B3BE0 250deg, #FF9F43)',
              filter: 'blur(2px)',
            }}
          />
          <div className="absolute inset-[31%] rounded-full bg-[#04010C] shadow-[inset_0_0_18px_rgba(140,111,232,0.55),0_0_24px_rgba(5,2,15,0.95)]" />
          <div className="absolute inset-[31%] rounded-full ring-2 ring-[#FFD166]/30" />
        </div>
      </div>
    </div>
  );
}

export function LostInSpaceStage({
  state,
  params,
  mode,
  activeFeedback,
  reducedMotion,
  dispatch,
}: GameStageProps<LostInSpaceState, LostInSpaceInput, LostInSpaceParams>) {
  if (state.phase === 'tutorial-intro') {
    return <TutorialIntroModal dispatch={dispatch} />;
  }

  const items = resolvePoolItems(state.pool);
  const locked = state.phase !== 'awaiting';
  const isFeedback = state.phase === 'feedback';

  // Tint is computed in TypeScript and applied to the item art only (never the tile).
  const effectiveTint = mode === 'tutorial' ? 0 : params.tintPercent;
  const tintFilter = `grayscale(${effectiveTint}%) saturate(${round2(1 - effectiveTint / 100)})`;

  const isTimed = state.windowMs > 0;
  const windowRatio = isTimed
    ? Math.max(0, Math.min(1, state.windowMsRemaining / state.windowMs))
    : 0;

  return (
    <div
      data-testid="g3-stage"
      className="relative h-full w-full select-none overflow-hidden"
    >
      <style>{STAGE_CSS}</style>
      <BlackHoleBackdrop reducedMotion={reducedMotion} />

      {/* Constellation of items around the black hole */}
      <div className="absolute inset-0 z-10">
        {items.map((item, index) => {
          const position = state.positions[index];
          if (position === undefined) return null;

          const isFeedbackTarget = isFeedback && state.feedbackItemId === item.id;
          const showCheck = isFeedbackTarget && state.lastOutcome === 'correct';
          const showWrong = isFeedbackTarget && state.lastOutcome === 'wrong';

          return (
            <button
              key={item.id}
              type="button"
              data-item-id={item.id}
              aria-label={COPY.games.lostInSpace.itemAria(item.label)}
              disabled={locked}
              onClick={() => dispatch({ type: 'select-item', itemId: item.id })}
              className={cn(
                'absolute z-10 flex -translate-x-1/2 -translate-y-1/2 touch-manipulation items-center justify-center rounded-[24%] border p-0 shadow-[0_10px_24px_rgba(4,1,26,0.5)] backdrop-blur-[1px] transition-[box-shadow,border-color,scale] duration-150',
                'bg-gradient-to-br from-white/20 via-white/8 to-[#0B0824]/35',
                locked ? 'cursor-default' : 'cursor-pointer hover:scale-[1.06] active:scale-95',
                showCheck && 'border-[#6BFF9E]/90 ring-4 ring-[#5CE08A]/35',
                showWrong && 'border-[#FF8A88]/90 ring-4 ring-[#FF6B6B]/35',
                !showCheck && !showWrong && 'border-white/25',
              )}
              style={{
                left: `${position.xPct}%`,
                top: `${position.yPct}%`,
                minWidth: '44px',
                minHeight: '44px',
                width: 'clamp(44px, 6.6vmin, 84px)',
                aspectRatio: '1 / 1',
                opacity: state.phase === 'appear' ? 0.84 : 1,
              }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none flex h-[82%] w-[82%] items-center justify-center"
                style={{
                  filter: tintFilter,
                  animation: reducedMotion
                    ? undefined
                    : 'bt-g3-pop-in 280ms ease-out both',
                }}
              >
                <SpaceItemIcon
                  item={item}
                  className="drop-shadow-[0_2px_6px_rgba(4,1,26,0.55)]"
                />
              </span>

              {showCheck && (activeFeedback || mode === 'tutorial') ? (
                <span className="pointer-events-none absolute -end-1.5 -top-1.5 z-20 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#1BA94C] text-white shadow-lg">
                  <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={3.5} />
                </span>
              ) : null}

              {showWrong && (activeFeedback || mode === 'tutorial') ? (
                <span className="pointer-events-none absolute -end-1.5 -top-1.5 z-20 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#E5484D] text-white shadow-lg">
                  <X aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={3.5} />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Linear response-window bar (practice + tutorial phase 2) */}
      {isTimed ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-6">
          <div
            aria-hidden="true"
            className="h-2 w-[min(46%,300px)] min-w-[140px] overflow-hidden rounded-full bg-white/15 shadow-[0_2px_10px_rgba(4,1,26,0.45)]"
          >
            <div
              data-testid="g3-window-progress"
              className={cn(
                'h-full rounded-full transition-[width] duration-100 ease-linear',
                windowRatio <= 0.28 ? 'bg-[#FF7A78]' : 'bg-[var(--orange-soft)]',
              )}
              style={{ width: `${windowRatio * 100}%` }}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
