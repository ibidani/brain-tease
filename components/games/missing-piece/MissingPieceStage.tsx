'use client';

import { Check, Megaphone, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import type { MissingPieceParams } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import type { GameStageProps } from '@/lib/engine/types';
import {
  G1_CURTAIN_MS,
  type MissingPieceInput,
  type MissingPieceState,
} from '@/lib/games/missingPiece/engine';
import { getItemById, type GameItem } from '@/lib/games/items';
import { useTrainingStore } from '@/lib/store/trainingStore';
import { cn } from '@/lib/utils';
import { ItemArtwork } from './ItemGraphic';

function resolveItems(ids: readonly string[]): GameItem[] {
  const resolved: GameItem[] = [];
  for (const id of ids) {
    const item = getItemById(id);
    if (item !== undefined) resolved.push(item);
  }
  return resolved;
}

function ItemTile({
  item,
  color,
  variant,
}: {
  item: GameItem;
  color: string | undefined;
  variant: 'card' | 'option';
}) {
  const background = color ?? item.color;
  return (
    <div
      className={cn(
        'relative flex items-center justify-center overflow-hidden border border-white/25 shadow-[0_10px_24px_rgba(10,4,40,0.35)]',
        variant === 'card'
          ? 'h-[clamp(74px,19vw,116px)] w-[clamp(74px,19vw,116px)] sm:h-[clamp(88px,11vw,116px)] sm:w-[clamp(88px,11vw,116px)] rounded-[18px] sm:rounded-[20px]'
          : 'h-full w-full rounded-[18px]',
      )}
      style={{
        backgroundColor: background,
        backgroundImage:
          'linear-gradient(150deg, rgba(255,255,255,0.24), rgba(255,255,255,0.02) 45%, rgba(10,4,40,0.22))',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none flex h-[80%] w-[80%] items-center justify-center drop-shadow-[0_2px_2px_rgba(10,4,40,0.25)]"
      >
        <ItemArtwork item={item} />
      </div>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/20"
      />
    </div>
  );
}

function ItemCard({ item, color }: { item: GameItem; color: string | undefined }) {
  return (
    <div
      data-card-id={item.id}
      role="img"
      aria-label={COPY.games.missingPiece.cardAria(item.label)}
      className="shrink-0"
    >
      <ItemTile item={item} color={color} variant="card" />
    </div>
  );
}

function TutorialIntroModal({
  dispatch,
}: {
  dispatch: (action: MissingPieceInput) => void;
}) {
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
        {COPY.games.missingPiece.tutorialIntro}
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

function ExposureView({
  state,
  dispatch,
}: {
  state: MissingPieceState;
  dispatch: (action: MissingPieceInput) => void;
}) {
  const items = resolveItems(state.shownIds);
  const isTutorial = state.mode === 'tutorial';

  return (
    <div
      data-testid="g1-exposure"
      className={cn(
        'flex h-full w-full flex-col items-center justify-center gap-[clamp(12px,2vh,22px)] px-3 pb-3',
        isTutorial ? 'pt-28 sm:pt-24' : 'pt-20 sm:pt-16',
      )}
    >
      <div className="flex flex-wrap items-center justify-center gap-[clamp(10px,1.8vw,22px)]">
        {items.map((item) => (
          <ItemCard key={item.id} item={item} color={state.colorOverrides[item.id]} />
        ))}
      </div>
      {isTutorial ? (
        <div className="flex h-14 items-center justify-center">
          {state.canConfirmRemember ? (
            <Button
              size="lg"
              className="min-w-[150px]"
              onClick={() => dispatch({ type: 'confirm-remember' })}
            >
              {COPY.games.missingPiece.rememberedBtn}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function CurtainView({
  state,
  reducedMotion,
}: {
  state: MissingPieceState;
  reducedMotion: boolean;
}) {
  const clampedRemaining = Math.max(0, Math.min(G1_CURTAIN_MS, state.phaseRemainingMs));
  const progress = G1_CURTAIN_MS > 0 ? 1 - clampedRemaining / G1_CURTAIN_MS : 1;

  if (reducedMotion) {
    return (
      <div className="flex h-full w-full p-3" aria-hidden="true">
        <div className="h-full w-full rounded-[22px] bg-[#2A1A7A]/85" />
      </div>
    );
  }

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-[#1B0B5E]/55" />
      <div
        className="absolute -inset-y-12 w-[170%] shadow-[0_0_60px_rgba(10,4,40,0.55)]"
        style={{
          left: '-35%',
          backgroundImage:
            'repeating-linear-gradient(115deg, #24137A 0 46px, #3B2AA0 46px 92px, #1B0B5E 92px 138px)',
          transform: `translateX(${(progress - 1) * 100}%)`,
          transition: 'transform 80ms linear',
        }}
      />
    </div>
  );
}

function RecallView({
  state,
  activeFeedback,
  dispatch,
}: {
  state: MissingPieceState;
  activeFeedback: boolean;
  dispatch: (action: MissingPieceInput) => void;
}) {
  const isFeedback = state.phase === 'feedback';
  const locked = state.phase !== 'recall';
  const remainingItems = resolveItems(
    state.shownIds.filter((id) => id !== state.targetId),
  );
  const optionItems = resolveItems(state.optionIds);
  const timerRatio =
    state.params.answerWindowMs > 0
      ? Math.max(0, Math.min(1, state.phaseRemainingMs / state.params.answerWindowMs))
      : 0;

  return (
    <div
      data-testid="g1-recall"
      className="flex h-full w-full flex-col items-center justify-center gap-[clamp(10px,1.8vh,20px)] px-3 pb-3 pt-20 sm:pb-4 sm:pt-16"
    >
      <div className="flex flex-wrap items-center justify-center gap-[clamp(10px,1.8vw,22px)]">
        {remainingItems.map((item) => (
          <ItemCard key={item.id} item={item} color={state.colorOverrides[item.id]} />
        ))}
      </div>

      <div className="flex flex-col items-center gap-1.5 sm:gap-2">
        {state.mode === 'practice' && state.phase === 'recall' ? (
          <div
            className="h-1.5 w-32 overflow-hidden rounded-full bg-white/15 sm:w-40"
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full bg-[var(--orange-soft)] transition-[width] duration-100 ease-linear"
              style={{ width: `${timerRatio * 100}%` }}
            />
          </div>
        ) : null}

        <p className="bt-scaled-sm max-w-[92%] text-center text-xs font-medium text-[var(--ink-muted)] sm:text-sm">
          {COPY.games.missingPiece.recallHelper}
        </p>

        <div className="flex min-w-[230px] items-center justify-center gap-[clamp(10px,1.6vw,18px)] rounded-[22px] border border-white/15 bg-[#2A1A7A]/80 px-4 py-2.5 shadow-[0_14px_32px_rgba(10,4,40,0.38)] sm:min-w-[300px]">
          {optionItems.map((item) => {
            const isSelected = state.selectedOptionId === item.id;
            const showCorrect =
              isFeedback && state.lastOutcome === 'correct' && isSelected;
            const showWrong = isFeedback && state.lastOutcome === 'wrong' && isSelected;
            const showMissReveal =
              isFeedback &&
              state.lastOutcome === 'miss' &&
              activeFeedback &&
              item.id === state.targetId;
            const showCheck = showCorrect || showMissReveal;
            const subtleCheck = showMissReveal && !showCorrect;

            return (
              <button
                key={item.id}
                type="button"
                data-option-id={item.id}
                aria-label={COPY.games.missingPiece.optionAria(item.label)}
                disabled={locked}
                onClick={() => dispatch({ type: 'select-option', optionId: item.id })}
                className={cn(
                  'relative h-[clamp(60px,7vw,88px)] w-[clamp(60px,7vw,88px)] min-h-[56px] min-w-[56px] shrink-0 rounded-[18px] transition duration-150',
                  locked
                    ? 'cursor-default'
                    : 'cursor-pointer hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 active:brightness-95',
                  showCorrect &&
                    'ring-[3px] ring-[#5CE08A] ring-offset-2 ring-offset-[#2A1A7A]',
                  showWrong &&
                    'ring-[3px] ring-[#FF7A78] ring-offset-2 ring-offset-[#2A1A7A]',
                  showMissReveal && 'ring-2 ring-[#5CE08A]/90 ring-offset-2 ring-offset-[#2A1A7A]',
                  isFeedback && !isSelected && !showMissReveal && 'opacity-75',
                )}
              >
                <ItemTile
                  item={item}
                  color={state.colorOverrides[item.id]}
                  variant="option"
                />

                {showCheck ? (
                  <span
                    className={cn(
                      'pointer-events-none absolute -end-1.5 -top-1.5 z-10 flex items-center justify-center rounded-full border-2 border-white bg-[#1BA94C] text-white shadow-lg',
                      subtleCheck ? 'h-6 w-6' : 'h-8 w-8',
                    )}
                  >
                    <Check
                      aria-hidden="true"
                      className={subtleCheck ? 'h-3.5 w-3.5' : 'h-5 w-5'}
                      strokeWidth={3.5}
                    />
                  </span>
                ) : null}

                {showWrong ? (
                  <span className="pointer-events-none absolute -end-1.5 -top-1.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#E5484D] text-white shadow-lg">
                    <X aria-hidden="true" className="h-5 w-5" strokeWidth={3.5} />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function MissingPieceStage({
  state,
  activeFeedback,
  reducedMotion,
  dispatch,
}: GameStageProps<MissingPieceState, MissingPieceInput, MissingPieceParams>) {
  if (state.phase === 'tutorial-intro') {
    return <TutorialIntroModal dispatch={dispatch} />;
  }

  if (state.phase === 'curtain') {
    return <CurtainView state={state} reducedMotion={reducedMotion} />;
  }

  if (state.phase === 'exposure') {
    return <ExposureView state={state} dispatch={dispatch} />;
  }

  return <RecallView state={state} activeFeedback={activeFeedback} dispatch={dispatch} />;
}
