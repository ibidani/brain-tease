import type { LostInSpaceParams } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import { computeStageScore, round2 } from '@/lib/demo/scoring';
import { nextInt, pickOne, shuffleArray } from '@/lib/engine/rng';
import type {
  AudioCue,
  EngineContext,
  EngineHudState,
  EngineSummary,
  GameEngine,
} from '@/lib/engine/types';
import { SPACE_ITEM_IDS } from './items';
import { computeConstellationLayout, type ItemPosition } from './layout';

export const LOST_APPEAR_MS = 350;
export const LOST_CORRECT_FEEDBACK_MS = 450;
export const LOST_WRONG_FEEDBACK_MS = 600;
export const LOST_MOVE_END_FEEDBACK_MS = 700;
export const LOST_TUTORIAL_WINDOW_MS = 6000;
export const LOST_TUTORIAL_NEED = 3;
export const LOST_MAX_ITEMS_CAP = 15;

/** Fixed tutorial item sets (3 → 4 → 5 items), independent of seed. */
export const LOST_TUTORIAL_P1_ITEMS = [
  'rocket',
  'moon',
  'ringed-planet',
  'satellite',
  'robot',
] as const;
export const LOST_TUTORIAL_P2_ITEMS = [
  'comet',
  'star',
  'astronaut-helmet',
  'ufo',
  'telescope',
] as const;
const TUTORIAL_P1_LAYOUT_SEED = 1301;
const TUTORIAL_P2_LAYOUT_SEED = 2302;

export type LostInSpacePhase = 'tutorial-intro' | 'appear' | 'awaiting' | 'feedback';
export type LostInSpaceOutcome = 'correct' | 'wrong' | 'miss';
export type LostInSpaceStep = 'intro' | 'phase1' | 'phase2' | 'complete' | 'move';

type FeedbackReason =
  | 'practice-correct'
  | 'practice-success'
  | 'practice-wrong'
  | 'practice-fail'
  | 'practice-miss'
  | 'tutorial-correct'
  | 'tutorial-phase-complete'
  | 'tutorial-wrong'
  | 'tutorial-miss';

export interface LostInSpaceState {
  mode: 'tutorial' | 'practice';
  params: LostInSpaceParams;
  rngState: number;
  phase: LostInSpacePhase;
  step: LostInSpaceStep;
  need: number;
  pool: string[];
  clickedIds: string[];
  positions: ItemPosition[];
  layoutSeed: number;
  hearts: number;
  windowMs: number;
  windowMsRemaining: number;
  pickElapsedMs: number;
  phaseRemainingMs: number;
  feedbackReason: FeedbackReason | null;
  feedbackItemId: string | null;
  lastOutcome: LostInSpaceOutcome | null;
  streak: number;
  correct: number;
  wrong: number;
  miss: number;
  totalCorrectResponseMs: number;
  correctPickCount: number;
  cueSeq: number;
  lastCue: { seq: number; cue: AudioCue } | null;
  tutorialComplete: boolean;
}

export type LostInSpaceInput =
  | { type: 'tutorial-continue' }
  | { type: 'select-item'; itemId: string };

export type LostInSpaceTestSnapshot = {
  mode: 'tutorial' | 'practice';
  step: LostInSpaceStep;
  phase: LostInSpacePhase;
  need: number;
  poolIds: string[];
  clickedIds: string[];
  hearts: number;
  windowMsRemaining: number;
  maxItems: number;
  lastOutcome: LostInSpaceOutcome | null;
};

function getMaxItemsForNeed(need: number): number {
  return Math.min(LOST_MAX_ITEMS_CAP, 3 + need - 1);
}

function appendRandomUnclickedItem(
  pool: readonly string[],
  rngState: number,
): { pool: string[]; rngState: number } | null {
  const candidates = SPACE_ITEM_IDS.filter((id) => !pool.includes(id));
  if (candidates.length === 0) return null;
  const step = pickOne(rngState, candidates);
  return { pool: [...pool, step.value], rngState: step.nextState };
}

function createBaseState(
  mode: 'tutorial' | 'practice',
  params: LostInSpaceParams,
  seed: number,
): LostInSpaceState {
  return {
    mode,
    params,
    rngState: seed >>> 0,
    phase: mode === 'tutorial' ? 'tutorial-intro' : 'appear',
    step: mode === 'tutorial' ? 'intro' : 'move',
    need: mode === 'tutorial' ? LOST_TUTORIAL_NEED : params.need,
    pool: [],
    clickedIds: [],
    positions: [],
    layoutSeed: 0,
    hearts: params.lives,
    windowMs: mode === 'tutorial' ? 0 : params.windowPerPickMs,
    windowMsRemaining: mode === 'tutorial' ? 0 : params.windowPerPickMs,
    pickElapsedMs: 0,
    phaseRemainingMs: 0,
    feedbackReason: null,
    feedbackItemId: null,
    lastOutcome: null,
    streak: 0,
    correct: 0,
    wrong: 0,
    miss: 0,
    totalCorrectResponseMs: 0,
    correctPickCount: 0,
    cueSeq: 0,
    lastCue: null,
    tutorialComplete: false,
  };
}

function startPracticeMove(
  state: LostInSpaceState,
  need: number,
  rngState: number,
): LostInSpaceState {
  let nextRng = rngState;

  const layoutStep = nextInt(nextRng, 1, 0x7fffffff);
  nextRng = layoutStep.nextState;
  const layoutSeed = layoutStep.value;

  const shuffled = shuffleArray(nextRng, SPACE_ITEM_IDS);
  nextRng = shuffled.nextState;
  const startCount = Math.max(1, Math.min(SPACE_ITEM_IDS.length, state.params.startItems));
  const pool = shuffled.value.slice(0, startCount);
  const positions = computeConstellationLayout(pool.length, layoutSeed);

  return {
    ...state,
    rngState: nextRng,
    phase: 'appear',
    step: 'move',
    need,
    pool,
    clickedIds: [],
    positions,
    layoutSeed,
    hearts: state.params.lives,
    windowMs: state.params.windowPerPickMs,
    windowMsRemaining: state.params.windowPerPickMs,
    pickElapsedMs: 0,
    phaseRemainingMs: LOST_APPEAR_MS,
    feedbackReason: null,
    feedbackItemId: null,
    lastOutcome: null,
  };
}

function createPracticeState(params: LostInSpaceParams, seed: number): LostInSpaceState {
  const base = createBaseState('practice', params, seed);
  return startPracticeMove(base, params.need, base.rngState);
}

function createTutorialState(params: LostInSpaceParams, seed: number): LostInSpaceState {
  return createBaseState('tutorial', params, seed);
}

function startTutorialPhase(state: LostInSpaceState, phaseNumber: 1 | 2): LostInSpaceState {
  const phaseItems = phaseNumber === 1 ? LOST_TUTORIAL_P1_ITEMS : LOST_TUTORIAL_P2_ITEMS;
  const layoutSeed = phaseNumber === 1 ? TUTORIAL_P1_LAYOUT_SEED : TUTORIAL_P2_LAYOUT_SEED;
  const pool = phaseItems.slice(0, 3);
  const windowMs = phaseNumber === 2 ? LOST_TUTORIAL_WINDOW_MS : 0;
  const positions = computeConstellationLayout(pool.length, layoutSeed);

  return {
    ...state,
    phase: 'appear',
    step: phaseNumber === 1 ? 'phase1' : 'phase2',
    need: LOST_TUTORIAL_NEED,
    pool: [...pool],
    clickedIds: [],
    positions,
    layoutSeed,
    hearts: state.params.lives,
    windowMs,
    windowMsRemaining: windowMs,
    pickElapsedMs: 0,
    phaseRemainingMs: LOST_APPEAR_MS,
    feedbackReason: null,
    feedbackItemId: null,
    lastOutcome: null,
    streak: 0,
    tutorialComplete: false,
  };
}

function enterAwaiting(state: LostInSpaceState): LostInSpaceState {
  return {
    ...state,
    phase: 'awaiting',
    phaseRemainingMs: 0,
    windowMsRemaining: state.windowMs,
    pickElapsedMs: 0,
    lastOutcome: null,
    feedbackReason: null,
    feedbackItemId: null,
  };
}

function handlePracticeSelect(state: LostInSpaceState, itemId: string): LostInSpaceState {
  const alreadyClicked = state.clickedIds.includes(itemId);
  const cueSeq = state.cueSeq + 1;

  if (!alreadyClicked) {
    const clickedIds = [...state.clickedIds, itemId];
    const isMoveComplete = clickedIds.length >= state.need;
    const totalCorrectResponseMs = state.totalCorrectResponseMs + state.pickElapsedMs;
    const correctPickCount = state.correctPickCount + 1;

    if (isMoveComplete) {
      const nextNeed = Math.min(state.need + 1, state.params.maxNeed);
      return {
        ...state,
        phase: 'feedback',
        phaseRemainingMs: LOST_MOVE_END_FEEDBACK_MS,
        clickedIds,
        need: nextNeed,
        streak: state.streak + 1,
        correct: state.correct + 1,
        totalCorrectResponseMs,
        correctPickCount,
        feedbackReason: 'practice-success',
        feedbackItemId: itemId,
        lastOutcome: 'correct',
        cueSeq,
        lastCue: { seq: cueSeq, cue: 'correct' },
      };
    }

    const maxItems = getMaxItemsForNeed(state.need);
    let pool = state.pool;
    let rngState = state.rngState;
    let positions = state.positions;

    if (pool.length < maxItems) {
      const grown = appendRandomUnclickedItem(pool, rngState);
      if (grown) {
        pool = grown.pool;
        rngState = grown.rngState;
        positions = computeConstellationLayout(pool.length, state.layoutSeed);
      }
    }

    return {
      ...state,
      rngState,
      phase: 'feedback',
      phaseRemainingMs: LOST_CORRECT_FEEDBACK_MS,
      pool,
      positions,
      clickedIds,
      streak: state.streak + 1,
      totalCorrectResponseMs,
      correctPickCount,
      feedbackReason: 'practice-correct',
      feedbackItemId: itemId,
      lastOutcome: 'correct',
      cueSeq,
      lastCue: { seq: cueSeq, cue: 'correct' },
    };
  }

  const nextHearts = Math.max(0, state.hearts - 1);
  const failed = nextHearts === 0;
  return {
    ...state,
    phase: 'feedback',
    phaseRemainingMs: failed ? LOST_MOVE_END_FEEDBACK_MS : LOST_WRONG_FEEDBACK_MS,
    hearts: nextHearts,
    streak: 0,
    wrong: failed ? state.wrong + 1 : state.wrong,
    feedbackReason: failed ? 'practice-fail' : 'practice-wrong',
    feedbackItemId: itemId,
    lastOutcome: 'wrong',
    cueSeq,
    lastCue: { seq: cueSeq, cue: 'wrong' },
  };
}

function handleTutorialSelect(state: LostInSpaceState, itemId: string): LostInSpaceState {
  const alreadyClicked = state.clickedIds.includes(itemId);
  const cueSeq = state.cueSeq + 1;

  if (!alreadyClicked) {
    const clickedIds = [...state.clickedIds, itemId];
    const isPhaseComplete = clickedIds.length >= state.need;

    if (isPhaseComplete) {
      return {
        ...state,
        phase: 'feedback',
        phaseRemainingMs: LOST_CORRECT_FEEDBACK_MS,
        clickedIds,
        streak: state.streak + 1,
        feedbackReason: 'tutorial-phase-complete',
        feedbackItemId: itemId,
        lastOutcome: 'correct',
        cueSeq,
        lastCue: { seq: cueSeq, cue: 'correct' },
      };
    }

    const phaseItems =
      state.step === 'phase1' ? LOST_TUTORIAL_P1_ITEMS : LOST_TUTORIAL_P2_ITEMS;
    const nextItem = phaseItems[state.pool.length];
    let pool = state.pool;
    let positions = state.positions;

    if (nextItem !== undefined && pool.length < 5) {
      pool = [...pool, nextItem];
      positions = computeConstellationLayout(pool.length, state.layoutSeed);
    }

    return {
      ...state,
      phase: 'feedback',
      phaseRemainingMs: LOST_CORRECT_FEEDBACK_MS,
      pool,
      positions,
      clickedIds,
      streak: state.streak + 1,
      feedbackReason: 'tutorial-correct',
      feedbackItemId: itemId,
      lastOutcome: 'correct',
      cueSeq,
      lastCue: { seq: cueSeq, cue: 'correct' },
    };
  }

  const isPhase2 = state.step === 'phase2';
  return {
    ...state,
    phase: 'feedback',
    phaseRemainingMs: LOST_MOVE_END_FEEDBACK_MS,
    hearts: isPhase2 ? Math.max(0, state.hearts - 1) : state.hearts,
    streak: 0,
    feedbackReason: 'tutorial-wrong',
    feedbackItemId: itemId,
    lastOutcome: 'wrong',
    cueSeq,
    lastCue: { seq: cueSeq, cue: 'wrong' },
  };
}

function handleTimeout(state: LostInSpaceState): LostInSpaceState {
  const cueSeq = state.cueSeq + 1;
  if (state.mode === 'practice') {
    return {
      ...state,
      phase: 'feedback',
      phaseRemainingMs: LOST_MOVE_END_FEEDBACK_MS,
      miss: state.miss + 1,
      streak: 0,
      feedbackReason: 'practice-miss',
      feedbackItemId: null,
      lastOutcome: 'miss',
      cueSeq,
      lastCue: { seq: cueSeq, cue: 'miss' },
    };
  }

  return {
    ...state,
    phase: 'feedback',
    phaseRemainingMs: LOST_MOVE_END_FEEDBACK_MS,
    streak: 0,
    feedbackReason: 'tutorial-miss',
    feedbackItemId: null,
    lastOutcome: 'miss',
    cueSeq,
    lastCue: { seq: cueSeq, cue: 'miss' },
  };
}

function finishFeedback(state: LostInSpaceState): LostInSpaceState {
  const reason = state.feedbackReason;

  if (state.mode === 'practice') {
    switch (reason) {
      case 'practice-success':
      case 'practice-fail':
      case 'practice-miss':
        return startPracticeMove(state, state.need, state.rngState);
      case 'practice-correct':
      case 'practice-wrong':
      default:
        return enterAwaiting(state);
    }
  }

  switch (reason) {
    case 'tutorial-correct':
      return enterAwaiting(state);
    case 'tutorial-phase-complete':
      if (state.step === 'phase1') {
        return startTutorialPhase(state, 2);
      }
      return {
        ...state,
        tutorialComplete: true,
        step: 'complete',
        phase: 'feedback',
        phaseRemainingMs: 0,
        feedbackReason: null,
        feedbackItemId: null,
        lastOutcome: 'correct',
      };
    case 'tutorial-wrong':
      return startTutorialPhase(state, state.step === 'phase2' ? 2 : 1);
    case 'tutorial-miss':
      return startTutorialPhase(state, 2);
    default:
      return state;
  }
}

function tick(state: LostInSpaceState, dtMs: number): LostInSpaceState {
  if (!Number.isFinite(dtMs) || dtMs <= 0) return state;
  if (state.phase === 'tutorial-intro' || state.tutorialComplete) return state;

  let current = state;
  let remaining = dtMs;
  let guard = 0;

  while (remaining > 0 && guard < 256) {
    guard += 1;

    if (current.phase === 'tutorial-intro' || current.tutorialComplete) {
      return current;
    }

    if (current.phase === 'appear') {
      const nextRemaining = Math.max(0, current.phaseRemainingMs - remaining);
      const used = current.phaseRemainingMs - nextRemaining;
      remaining -= used;
      if (nextRemaining > 0) {
        return { ...current, phaseRemainingMs: nextRemaining };
      }
      current = enterAwaiting(current);
      continue;
    }

    if (current.phase === 'awaiting') {
      if (current.windowMs <= 0) return current;
      const nextRemaining = Math.max(0, current.windowMsRemaining - remaining);
      const used = current.windowMsRemaining - nextRemaining;
      remaining -= used;
      const nextElapsed = current.pickElapsedMs + used;
      if (nextRemaining > 0) {
        return { ...current, windowMsRemaining: nextRemaining, pickElapsedMs: nextElapsed };
      }
      current = handleTimeout({
        ...current,
        windowMsRemaining: 0,
        pickElapsedMs: nextElapsed,
      });
      continue;
    }

    if (current.phase === 'feedback') {
      const nextRemaining = Math.max(0, current.phaseRemainingMs - remaining);
      const used = current.phaseRemainingMs - nextRemaining;
      remaining -= used;
      if (nextRemaining > 0) {
        return { ...current, phaseRemainingMs: nextRemaining };
      }
      const next = finishFeedback(current);
      if (next === current) return current;
      current = next;
      continue;
    }

    return current;
  }

  return current;
}

function input(state: LostInSpaceState, action: LostInSpaceInput): LostInSpaceState {
  if (state.tutorialComplete) return state;

  if (action.type === 'tutorial-continue') {
    if (state.mode !== 'tutorial') return state;
    if (state.phase !== 'tutorial-intro' || state.step !== 'intro') return state;
    return startTutorialPhase(state, 1);
  }

  if (state.phase !== 'awaiting') return state;
  if (!state.pool.includes(action.itemId)) return state;

  return state.mode === 'practice'
    ? handlePracticeSelect(state, action.itemId)
    : handleTutorialSelect(state, action.itemId);
}

function getPracticeGuidance(state: LostInSpaceState): string {
  const copy = COPY.games.lostInSpace;
  if (state.phase === 'feedback') {
    switch (state.feedbackReason) {
      case 'practice-success':
        return COPY.common.greatShort;
      case 'practice-correct':
        return COPY.common.correctShort;
      case 'practice-wrong':
      case 'practice-fail':
        return copy.wrongPick;
      case 'practice-miss':
        return copy.timeoutMiss;
      default:
        break;
    }
  }
  return state.clickedIds.length === 0 ? copy.practiceFirstPick : copy.practiceGuidance;
}

function getTutorialCaption(state: LostInSpaceState): string {
  const copy = COPY.games.lostInSpace;
  if (state.step === 'intro') return copy.tutorialIntro;
  if (state.step === 'complete') return COPY.common.greatShort;
  const stepIndex = Math.min(2, state.clickedIds.length);
  if (state.step === 'phase1') {
    if (stepIndex === 0) return copy.tutorialP1Step1;
    if (stepIndex === 1) return copy.tutorialP1Step2;
    return copy.tutorialP1Step3;
  }
  if (stepIndex === 0) return copy.tutorialP2Step1;
  if (stepIndex === 1) return copy.tutorialP2Step2;
  return copy.tutorialP2Step3;
}

function getTutorialGuidance(state: LostInSpaceState): string {
  const copy = COPY.games.lostInSpace;
  if (state.phase === 'feedback') {
    switch (state.feedbackReason) {
      case 'tutorial-correct':
      case 'tutorial-phase-complete':
        return COPY.common.correctShort;
      case 'tutorial-wrong':
        return copy.tutorialWrongRestart;
      case 'tutorial-miss':
        return copy.timeoutMiss;
      default:
        break;
    }
  }
  return getTutorialCaption(state);
}

function getSummary(state: LostInSpaceState): EngineSummary {
  const avgResponseMs =
    state.correctPickCount > 0
      ? round2(state.totalCorrectResponseMs / state.correctPickCount)
      : null;
  return {
    score: computeStageScore(state.correct, state.wrong, state.miss),
    avgResponseMs,
    correct: state.correct,
    wrong: state.wrong,
    miss: state.miss,
    tutorialComplete: state.tutorialComplete,
  };
}

function getHudState(state: LostInSpaceState): EngineHudState {
  return {
    guidanceText:
      state.mode === 'practice' ? getPracticeGuidance(state) : getTutorialGuidance(state),
    hearts: state.hearts,
    maxHearts: state.params.lives,
    streak: state.streak,
    isStageClockActive: state.mode === 'practice',
    lastCue: state.lastCue,
  };
}

export function getTestSnapshot(state: LostInSpaceState): LostInSpaceTestSnapshot {
  return {
    mode: state.mode,
    step: state.step,
    phase: state.phase,
    need: state.need,
    poolIds: [...state.pool],
    clickedIds: [...state.clickedIds],
    hearts: state.hearts,
    windowMsRemaining: state.windowMsRemaining,
    maxItems: getMaxItemsForNeed(state.need),
    lastOutcome: state.lastOutcome,
  };
}

export const lostInSpaceEngine: GameEngine<
  LostInSpaceState,
  LostInSpaceInput,
  LostInSpaceParams
> = {
  init: ({ params, mode, seed }: EngineContext<LostInSpaceParams>) =>
    mode === 'tutorial'
      ? createTutorialState(params, seed)
      : createPracticeState(params, seed),
  tick,
  input,
  getSummary,
  getHudState,
  getTestSnapshot: (state) => ({ ...getTestSnapshot(state) }),
};
