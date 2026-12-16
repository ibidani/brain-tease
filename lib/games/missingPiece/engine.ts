import type { MissingPieceDomain, MissingPieceParams } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import { computeStageScore, round2 } from '@/lib/demo/scoring';
import { nextInt, shuffleArray } from '@/lib/engine/rng';
import type {
  AudioCue,
  EngineContext,
  EngineHudState,
  EngineSummary,
  GameEngine,
} from '@/lib/engine/types';
import { getItemsForDomain } from '@/lib/games/items';

export const G1_CURTAIN_MS = 500;
export const G1_FEEDBACK_MS = 700;
export const G1_TUTORIAL_REMEMBER_DELAY_MS = 1200;

export type MissingPiecePhase =
  | 'tutorial-intro'
  | 'exposure'
  | 'curtain'
  | 'recall'
  | 'feedback';

export type MissingPieceOutcome = 'correct' | 'wrong' | 'miss';

export type TutorialStep = 'intro' | 'trial-a' | 'trial-b' | 'complete';

export interface MissingPieceState {
  mode: 'tutorial' | 'practice';
  params: MissingPieceParams;
  rngState: number;
  phase: MissingPiecePhase;
  quantity: number;
  shownIds: string[];
  targetId: string;
  optionIds: string[];
  phaseRemainingMs: number;
  exposureElapsedMs: number;
  canConfirmRemember: boolean;
  recallElapsedMs: number;
  selectedOptionId: string | null;
  lastOutcome: MissingPieceOutcome | null;
  correct: number;
  wrong: number;
  miss: number;
  streak: number;
  consecutiveCorrect: number;
  totalCorrectResponseMs: number;
  correctResponseCount: number;
  cueSeq: number;
  lastCue: { seq: number; cue: AudioCue } | null;
  bag: string[];
  tutorialStep: TutorialStep;
  tutorialComplete: boolean;
  colorOverrides: Record<string, string>;
}

export type MissingPieceInput =
  | { type: 'tutorial-continue' }
  | { type: 'confirm-remember' }
  | { type: 'select-option'; optionId: string };

export type MissingPieceTestSnapshot = {
  mode: 'tutorial' | 'practice';
  phase: MissingPiecePhase;
  quantity: number;
  shownIds: string[];
  targetId: string;
  optionIds: string[];
  phaseRemainingMs: number;
  lastOutcome: MissingPieceOutcome | null;
};

interface TutorialTrialDef {
  quantity: number;
  shownIds: readonly string[];
  targetId: string;
  optionIds: readonly string[];
  colorOverrides: Readonly<Record<string, string>>;
}

const TUTORIAL_TRIAL_A: TutorialTrialDef = {
  quantity: 2,
  shownIds: ['digit-6', 'digit-8'],
  targetId: 'digit-8',
  optionIds: ['latin-N', 'digit-8'],
  colorOverrides: {
    'digit-6': '#2C8CA8',
    'digit-8': '#3B6FD9',
  },
};

const TUTORIAL_TRIAL_B: TutorialTrialDef = {
  quantity: 3,
  shownIds: ['digit-8', 'latin-B', 'latin-L'],
  targetId: 'digit-8',
  optionIds: ['digit-8', 'digit-1', 'digit-3'],
  colorOverrides: {
    'digit-8': '#F39200',
    'latin-B': '#3B6FD9',
    'latin-L': '#2C8CA8',
  },
};

function getDomainIds(domain: MissingPieceDomain): string[] {
  return getItemsForDomain(domain).map((item) => item.id);
}

interface TrialGeneration {
  rngState: number;
  bag: string[];
  shownIds: string[];
  targetId: string;
  optionIds: string[];
}

function generatePracticeTrial(
  rngState: number,
  bag: readonly string[],
  domain: MissingPieceDomain,
  requestedQuantity: number,
): TrialGeneration {
  const domainIds = getDomainIds(domain);
  const quantity = Math.max(1, Math.min(requestedQuantity, domainIds.length));

  let state = rngState;
  let pool = [...bag];
  const shownIds: string[] = [];

  while (shownIds.length < quantity) {
    if (pool.length === 0) {
      const shuffled = shuffleArray(state, domainIds);
      state = shuffled.nextState;
      // Refill at cycle boundary without repeating items already shown this trial.
      pool = shuffled.value.filter((id) => !shownIds.includes(id));
    }
    const next = pool.shift();
    if (next === undefined) break;
    if (!shownIds.includes(next)) shownIds.push(next);
  }

  const targetStep = nextInt(state, 0, Math.max(0, shownIds.length - 1));
  state = targetStep.nextState;
  const targetId = shownIds[targetStep.value] ?? shownIds[0] ?? '';

  const distractorCount = shownIds.length === 2 ? 1 : 2;
  const distractorPool = domainIds.filter((id) => !shownIds.includes(id));
  const shuffledDistractors = shuffleArray(state, distractorPool);
  state = shuffledDistractors.nextState;
  const distractorIds = shuffledDistractors.value.slice(0, distractorCount);

  const shufflingOptions = shuffleArray(state, [targetId, ...distractorIds]);
  state = shufflingOptions.nextState;

  return {
    rngState: state,
    bag: pool,
    shownIds,
    targetId,
    optionIds: shufflingOptions.value,
  };
}

function startPracticeTrial(
  state: MissingPieceState,
  quantity: number,
  rngState: number,
  bag: readonly string[],
): MissingPieceState {
  const trial = generatePracticeTrial(rngState, bag, state.params.domain, quantity);
  return {
    ...state,
    phase: 'exposure',
    quantity: trial.shownIds.length,
    shownIds: trial.shownIds,
    targetId: trial.targetId,
    optionIds: trial.optionIds,
    rngState: trial.rngState,
    bag: trial.bag,
    phaseRemainingMs: state.params.exposureMs,
    exposureElapsedMs: 0,
    canConfirmRemember: false,
    recallElapsedMs: 0,
    selectedOptionId: null,
    lastOutcome: null,
    colorOverrides: {},
  };
}

function createPracticeState(params: MissingPieceParams, seed: number): MissingPieceState {
  const rngState = seed >>> 0;
  const base: MissingPieceState = {
    mode: 'practice',
    params,
    rngState,
    phase: 'exposure',
    quantity: params.startQuantity,
    shownIds: [],
    targetId: '',
    optionIds: [],
    phaseRemainingMs: params.exposureMs,
    exposureElapsedMs: 0,
    canConfirmRemember: false,
    recallElapsedMs: 0,
    selectedOptionId: null,
    lastOutcome: null,
    correct: 0,
    wrong: 0,
    miss: 0,
    streak: 0,
    consecutiveCorrect: 0,
    totalCorrectResponseMs: 0,
    correctResponseCount: 0,
    cueSeq: 0,
    lastCue: null,
    bag: [],
    tutorialStep: 'complete',
    tutorialComplete: false,
    colorOverrides: {},
  };
  return startPracticeTrial(base, params.startQuantity, rngState, []);
}

function createTutorialState(params: MissingPieceParams, seed: number): MissingPieceState {
  return {
    mode: 'tutorial',
    params,
    rngState: seed >>> 0,
    phase: 'tutorial-intro',
    quantity: 2,
    shownIds: [],
    targetId: '',
    optionIds: [],
    phaseRemainingMs: 0,
    exposureElapsedMs: 0,
    canConfirmRemember: false,
    recallElapsedMs: 0,
    selectedOptionId: null,
    lastOutcome: null,
    correct: 0,
    wrong: 0,
    miss: 0,
    streak: 0,
    consecutiveCorrect: 0,
    totalCorrectResponseMs: 0,
    correctResponseCount: 0,
    cueSeq: 0,
    lastCue: null,
    bag: [],
    tutorialStep: 'intro',
    tutorialComplete: false,
    colorOverrides: {},
  };
}

function startTutorialTrial(
  state: MissingPieceState,
  step: 'trial-a' | 'trial-b',
): MissingPieceState {
  const def = step === 'trial-a' ? TUTORIAL_TRIAL_A : TUTORIAL_TRIAL_B;
  return {
    ...state,
    phase: 'exposure',
    tutorialStep: step,
    quantity: def.quantity,
    shownIds: [...def.shownIds],
    targetId: def.targetId,
    optionIds: [...def.optionIds],
    colorOverrides: { ...def.colorOverrides },
    phaseRemainingMs: G1_TUTORIAL_REMEMBER_DELAY_MS,
    exposureElapsedMs: 0,
    canConfirmRemember: false,
    recallElapsedMs: 0,
    selectedOptionId: null,
    lastOutcome: null,
  };
}

function nextPracticeTrialAfterFeedback(state: MissingPieceState): MissingPieceState {
  const shouldIncrease = state.consecutiveCorrect >= 2;
  const nextQuantity = shouldIncrease
    ? Math.min(state.quantity + 1, state.params.maxQuantity)
    : state.quantity;
  const nextConsecutive = shouldIncrease ? 0 : state.consecutiveCorrect;
  return startPracticeTrial(
    { ...state, consecutiveCorrect: nextConsecutive },
    nextQuantity,
    state.rngState,
    state.bag,
  );
}

function handlePracticeOption(state: MissingPieceState, optionId: string): MissingPieceState {
  if (state.phase !== 'recall' || state.selectedOptionId !== null) return state;
  if (!state.optionIds.includes(optionId)) return state;

  const isCorrect = optionId === state.targetId;
  const cueSeq = state.cueSeq + 1;

  if (isCorrect) {
    return {
      ...state,
      phase: 'feedback',
      phaseRemainingMs: G1_FEEDBACK_MS,
      selectedOptionId: optionId,
      lastOutcome: 'correct',
      correct: state.correct + 1,
      streak: state.streak + 1,
      consecutiveCorrect: state.consecutiveCorrect + 1,
      totalCorrectResponseMs: state.totalCorrectResponseMs + state.recallElapsedMs,
      correctResponseCount: state.correctResponseCount + 1,
      cueSeq,
      lastCue: { seq: cueSeq, cue: 'correct' },
    };
  }

  return {
    ...state,
    phase: 'feedback',
    phaseRemainingMs: G1_FEEDBACK_MS,
    selectedOptionId: optionId,
    lastOutcome: 'wrong',
    wrong: state.wrong + 1,
    streak: 0,
    consecutiveCorrect: 0,
    cueSeq,
    lastCue: { seq: cueSeq, cue: 'wrong' },
  };
}

function handleTutorialOption(state: MissingPieceState, optionId: string): MissingPieceState {
  if (state.phase !== 'recall' || state.selectedOptionId !== null) return state;
  if (!state.optionIds.includes(optionId)) return state;

  const isCorrect = optionId === state.targetId;
  const cueSeq = state.cueSeq + 1;

  return {
    ...state,
    phase: 'feedback',
    phaseRemainingMs: G1_FEEDBACK_MS,
    selectedOptionId: optionId,
    lastOutcome: isCorrect ? 'correct' : 'wrong',
    cueSeq,
    lastCue: { seq: cueSeq, cue: isCorrect ? 'correct' : 'wrong' },
  };
}

function tick(state: MissingPieceState, dtMs: number): MissingPieceState {
  if (!Number.isFinite(dtMs) || dtMs <= 0) return state;
  if (state.phase === 'tutorial-intro' || state.tutorialComplete) return state;

  let current = state;
  let remaining = dtMs;
  let guard = 0;

  while (remaining > 0 && guard < 16) {
    guard += 1;

    if (current.tutorialComplete || current.phase === 'tutorial-intro') {
      return current;
    }

    if (current.phase === 'exposure' && current.mode === 'tutorial') {
      const elapsed = current.exposureElapsedMs + remaining;
      return {
        ...current,
        exposureElapsedMs: elapsed,
        canConfirmRemember: elapsed >= G1_TUTORIAL_REMEMBER_DELAY_MS,
        phaseRemainingMs: Math.max(0, G1_TUTORIAL_REMEMBER_DELAY_MS - elapsed),
      };
    }

    if (current.phase === 'recall' && current.mode === 'tutorial') {
      return {
        ...current,
        recallElapsedMs: current.recallElapsedMs + remaining,
        phaseRemainingMs: Math.max(0, current.phaseRemainingMs - remaining),
      };
    }

    switch (current.phase) {
      case 'exposure': {
        const nextRemaining = Math.max(0, current.phaseRemainingMs - remaining);
        const used = current.phaseRemainingMs - nextRemaining;
        remaining -= used;
        const elapsed = current.exposureElapsedMs + used;
        if (nextRemaining > 0) {
          return {
            ...current,
            phaseRemainingMs: nextRemaining,
            exposureElapsedMs: elapsed,
          };
        }
        current = {
          ...current,
          phase: 'curtain',
          phaseRemainingMs: G1_CURTAIN_MS,
          exposureElapsedMs: elapsed,
        };
        continue;
      }

      case 'curtain': {
        const nextRemaining = Math.max(0, current.phaseRemainingMs - remaining);
        const used = current.phaseRemainingMs - nextRemaining;
        remaining -= used;
        if (nextRemaining > 0) {
          return { ...current, phaseRemainingMs: nextRemaining };
        }
        current = {
          ...current,
          phase: 'recall',
          phaseRemainingMs: current.params.answerWindowMs,
          recallElapsedMs: 0,
          selectedOptionId: null,
          lastOutcome: null,
        };
        continue;
      }

      case 'recall': {
        const nextRemaining = Math.max(0, current.phaseRemainingMs - remaining);
        const used = current.phaseRemainingMs - nextRemaining;
        remaining -= used;
        const nextElapsed = current.recallElapsedMs + used;
        if (nextRemaining > 0) {
          return {
            ...current,
            phaseRemainingMs: nextRemaining,
            recallElapsedMs: nextElapsed,
          };
        }
        const cueSeq = current.cueSeq + 1;
        current = {
          ...current,
          phase: 'feedback',
          phaseRemainingMs: G1_FEEDBACK_MS,
          recallElapsedMs: nextElapsed,
          selectedOptionId: null,
          lastOutcome: 'miss',
          miss: current.miss + 1,
          streak: 0,
          consecutiveCorrect: 0,
          cueSeq,
          lastCue: { seq: cueSeq, cue: 'miss' },
        };
        continue;
      }

      case 'feedback': {
        const nextRemaining = Math.max(0, current.phaseRemainingMs - remaining);
        const used = current.phaseRemainingMs - nextRemaining;
        remaining -= used;
        if (nextRemaining > 0) {
          return { ...current, phaseRemainingMs: nextRemaining };
        }

        if (current.mode === 'practice') {
          current = nextPracticeTrialAfterFeedback(current);
          continue;
        }

        if (current.lastOutcome === 'correct') {
          if (current.tutorialStep === 'trial-a') {
            current = startTutorialTrial(current, 'trial-b');
            continue;
          }
          return {
            ...current,
            tutorialComplete: true,
            tutorialStep: 'complete',
            phaseRemainingMs: 0,
          };
        }

        const retryStep: 'trial-a' | 'trial-b' =
          current.tutorialStep === 'trial-b' ? 'trial-b' : 'trial-a';
        current = startTutorialTrial(current, retryStep);
        continue;
      }

      default:
        return current;
    }
  }

  return current;
}

function input(state: MissingPieceState, action: MissingPieceInput): MissingPieceState {
  if (state.tutorialComplete) return state;

  if (state.mode === 'practice') {
    if (action.type === 'select-option') {
      return handlePracticeOption(state, action.optionId);
    }
    return state;
  }

  if (action.type === 'tutorial-continue') {
    if (state.phase !== 'tutorial-intro') return state;
    return startTutorialTrial(state, 'trial-a');
  }

  if (action.type === 'confirm-remember') {
    if (state.phase !== 'exposure' || !state.canConfirmRemember) return state;
    return {
      ...state,
      phase: 'curtain',
      phaseRemainingMs: G1_CURTAIN_MS,
    };
  }

  if (action.type === 'select-option') {
    return handleTutorialOption(state, action.optionId);
  }

  return state;
}

function getGuidance(state: MissingPieceState): string {
  const copy = COPY.games.missingPiece;
  switch (state.phase) {
    case 'tutorial-intro':
      return copy.tutorialIntro;
    case 'exposure':
    case 'curtain':
      if (state.mode === 'tutorial') {
        return state.tutorialStep === 'trial-b'
          ? copy.tutorialTrialBGuidance
          : copy.tutorialIntro;
      }
      return copy.exposureGuidance;
    case 'recall':
      return copy.recallGuidance;
    case 'feedback':
      if (state.lastOutcome === 'correct') return COPY.common.correctShort;
      if (state.lastOutcome === 'wrong') return COPY.common.tryAgainShort;
      if (state.lastOutcome === 'miss') return COPY.common.missShort;
      return state.mode === 'practice' ? copy.recallGuidance : copy.tutorialIntro;
    default:
      return copy.recallGuidance;
  }
}

function getSummary(state: MissingPieceState): EngineSummary {
  const avgResponseMs =
    state.correctResponseCount > 0
      ? round2(state.totalCorrectResponseMs / state.correctResponseCount)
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

function getHudState(state: MissingPieceState): EngineHudState {
  return {
    guidanceText: getGuidance(state),
    hearts: null,
    maxHearts: null,
    streak: state.streak,
    isStageClockActive: state.mode === 'practice',
    lastCue: state.lastCue,
  };
}

export function getTestSnapshot(state: MissingPieceState): MissingPieceTestSnapshot {
  return {
    mode: state.mode,
    phase: state.phase,
    quantity: state.quantity,
    shownIds: [...state.shownIds],
    targetId: state.targetId,
    optionIds: [...state.optionIds],
    phaseRemainingMs: state.phaseRemainingMs,
    lastOutcome: state.lastOutcome,
  };
}

export const missingPieceEngine: GameEngine<
  MissingPieceState,
  MissingPieceInput,
  MissingPieceParams
> = {
  init: ({ params, mode, seed }: EngineContext<MissingPieceParams>) =>
    mode === 'tutorial'
      ? createTutorialState(params, seed)
      : createPracticeState(params, seed),
  tick,
  input,
  getSummary,
  getHudState,
  getTestSnapshot: (state) => ({ ...getTestSnapshot(state) }),
};
