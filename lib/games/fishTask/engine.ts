import type { FishSpecies, FishTaskParams } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import { computeStageScore, round2 } from '@/lib/demo/scoring';
import { nextFloat, nextInt, nextRandom, pickOne } from '@/lib/engine/rng';
import type {
  AudioCue,
  EngineContext,
  EngineHudState,
  EngineSummary,
  GameEngine,
} from '@/lib/engine/types';

export type Direction = 'up' | 'down' | 'left' | 'right';
export type FishVariant = 'movement' | 'pointing';
export type FishTaskPhase = 'appear' | 'active' | 'feedback';
export type FishTaskOutcome = 'correct' | 'wrong' | 'miss';

export const DIRECTIONS: readonly Direction[] = ['up', 'down', 'left', 'right'] as const;

export const FISH_APPEAR_MS = 300;
export const FISH_CORRECT_FEEDBACK_MS = 450;
export const FISH_WRONG_FEEDBACK_MS = 650;
export const FISH_MISS_FEEDBACK_MS = 800;
export const FISH_TUTORIAL_WINDOW_MS = 6000;
export const FISH_TUTORIAL_LOCK_MS = 900;
export const FISH_SWITCH_BANNER_MS = 900;
export const FISH_MAX_CONSECUTIVE_VARIANT = 5;

export interface SchoolMember {
  id: string;
  xPct: number;
  yPct: number;
  phaseOffset: number;
  species: FishSpecies;
  scale: number;
}

export interface FishTaskState {
  mode: 'tutorial' | 'practice';
  params: FishTaskParams;
  rngState: number;
  phase: FishTaskPhase;
  variant: FishVariant;
  movementDir: Direction;
  headDir: Direction;
  phaseRemainingMs: number;
  windowDurationMs: number;
  windowMsRemaining: number;
  activeElapsedMs: number;
  elapsedMs: number;
  locked: boolean;
  lastOutcome: FishTaskOutcome | null;
  correct: number;
  wrong: number;
  miss: number;
  streak: number;
  totalCorrectResponseMs: number;
  correctResponseCount: number;
  cueSeq: number;
  lastCue: { seq: number; cue: AudioCue } | null;
  consecutiveVariant: number;
  switchBannerMs: number;
  school: SchoolMember[];
  tutorialStep: number;
  tutorialComplete: boolean;
}

export type FishTaskInput = { type: 'answer'; direction: Direction };

export interface FishTaskTestSnapshot {
  mode: 'tutorial' | 'practice';
  step: number;
  phase: FishTaskPhase;
  variant: FishVariant;
  movementDir: Direction;
  headDir: Direction;
  expected: Direction;
  windowMsRemaining: number;
  locked: boolean;
  counts: { correct: number; wrong: number; miss: number };
  lastOutcome: FishTaskOutcome | null;
}

interface TutorialStepDef {
  variant: FishVariant;
  movementDir: Direction;
  headDir: Direction;
}

const TUTORIAL_STEPS: readonly TutorialStepDef[] = [
  { variant: 'movement', movementDir: 'down', headDir: 'down' },
  { variant: 'movement', movementDir: 'right', headDir: 'right' },
  { variant: 'pointing', movementDir: 'left', headDir: 'up' },
  { variant: 'pointing', movementDir: 'down', headDir: 'right' },
];

export function getExpectedDirection(
  variant: FishVariant,
  movementDir: Direction,
  headDir: Direction,
): Direction {
  return variant === 'movement' ? movementDir : headDir;
}

function generateSchool(
  rngState: number,
  params: FishTaskParams,
): { school: SchoolMember[]; nextRngState: number } {
  let rng = rngState;
  const countStep = nextInt(rng, 14, 18);
  rng = countStep.nextState;
  const count = countStep.value;

  const speciesPool: readonly FishSpecies[] =
    params.species.length > 0 ? params.species : ['fish'];

  // 3 spread-out rows in the upper/mid playfield, safely above controls.
  const rowCount = 3;
  const colCount = Math.ceil(count / rowCount);
  const school: SchoolMember[] = [];

  for (let i = 0; i < count; i += 1) {
    const col = i % colCount;
    const row = Math.floor(i / colCount);
    const colRatio = colCount > 1 ? col / (colCount - 1) : 0.5;

    const jitterXStep = nextFloat(rng, -2.5, 2.5);
    rng = jitterXStep.nextState;
    const jitterYStep = nextFloat(rng, -2.2, 2.2);
    rng = jitterYStep.nextState;
    const phaseStep = nextFloat(rng, 0, 1);
    rng = phaseStep.nextState;

    let species: FishSpecies;
    if (i < speciesPool.length) {
      species = speciesPool[i] ?? 'fish';
    } else {
      const speciesStep = pickOne(rng, speciesPool);
      rng = speciesStep.nextState;
      species = speciesStep.value;
    }

    let scale = 1;
    if (params.sizes) {
      const scaleStep = nextFloat(rng, 0.85, 1.2);
      rng = scaleStep.nextState;
      scale = scaleStep.value;
    }

    school.push({
      id: `creature-${i}`,
      xPct: 12 + colRatio * 72 + jitterXStep.value,
      yPct: 20 + row * 12 + jitterYStep.value,
      phaseOffset: phaseStep.value,
      species,
      scale,
    });
  }

  return { school, nextRngState: rng };
}

function decBanner(bannerMs: number, dtMs: number): number {
  return Math.max(0, bannerMs - dtMs);
}

function baseState(
  mode: 'tutorial' | 'practice',
  params: FishTaskParams,
  rngState: number,
  school: SchoolMember[],
): FishTaskState {
  return {
    mode,
    params,
    rngState,
    phase: 'appear',
    variant: 'movement',
    movementDir: 'down',
    headDir: 'down',
    phaseRemainingMs: FISH_APPEAR_MS,
    windowDurationMs: 0,
    windowMsRemaining: 0,
    activeElapsedMs: 0,
    elapsedMs: 0,
    locked: true,
    lastOutcome: null,
    correct: 0,
    wrong: 0,
    miss: 0,
    streak: 0,
    totalCorrectResponseMs: 0,
    correctResponseCount: 0,
    cueSeq: 0,
    lastCue: null,
    consecutiveVariant: 0,
    switchBannerMs: 0,
    school,
    tutorialStep: 0,
    tutorialComplete: false,
  };
}

function beginPracticeTrial(
  base: FishTaskState,
  rngState: number,
  variant: FishVariant,
  consecutiveVariant: number,
  switchBannerMs: number,
): FishTaskState {
  let rng = rngState;

  const moveStep = nextInt(rng, 0, DIRECTIONS.length - 1);
  rng = moveStep.nextState;
  const movementDir = DIRECTIONS[moveStep.value] ?? 'down';

  const alignStep = nextRandom(rng);
  rng = alignStep.nextState;
  let headDir: Direction;
  if (alignStep.value < base.params.alignProbability) {
    headDir = movementDir;
  } else {
    const others = DIRECTIONS.filter((dir) => dir !== movementDir);
    const otherStep = nextInt(rng, 0, others.length - 1);
    rng = otherStep.nextState;
    headDir = others[otherStep.value] ?? movementDir;
  }

  const windowMs = base.params.responseWindowMs;
  return {
    ...base,
    rngState: rng,
    phase: 'appear',
    phaseRemainingMs: FISH_APPEAR_MS,
    variant,
    movementDir,
    headDir,
    windowDurationMs: windowMs,
    windowMsRemaining: windowMs,
    activeElapsedMs: 0,
    locked: true,
    lastOutcome: null,
    consecutiveVariant,
    switchBannerMs,
  };
}

function createPracticeState(params: FishTaskParams, seed: number): FishTaskState {
  let rng = seed >>> 0;
  const schoolGen = generateSchool(rng, params);
  rng = schoolGen.nextRngState;

  const variantStep = nextRandom(rng);
  rng = variantStep.nextState;
  const variant: FishVariant = variantStep.value < 0.5 ? 'movement' : 'pointing';

  const base = baseState('practice', params, rng, schoolGen.school);
  base.tutorialStep = 4;
  return beginPracticeTrial(base, rng, variant, 1, 0);
}

function beginTutorialStep(state: FishTaskState, step: number): FishTaskState {
  const def = TUTORIAL_STEPS[step] ?? TUTORIAL_STEPS[0]!;
  const windowMs = step === 0 ? 0 : FISH_TUTORIAL_WINDOW_MS;
  return {
    ...state,
    phase: 'appear',
    phaseRemainingMs: FISH_APPEAR_MS,
    variant: def.variant,
    movementDir: def.movementDir,
    headDir: def.headDir,
    windowDurationMs: windowMs,
    windowMsRemaining: windowMs,
    activeElapsedMs: 0,
    locked: true,
    lastOutcome: null,
    tutorialStep: step,
    switchBannerMs: 0,
  };
}

function createTutorialState(params: FishTaskParams, seed: number): FishTaskState {
  const rng = seed >>> 0;
  const schoolGen = generateSchool(rng, params);
  const base = baseState('tutorial', params, schoolGen.nextRngState, schoolGen.school);
  return beginTutorialStep(base, 0);
}

interface VariantChoice {
  variant: FishVariant;
  consecutiveVariant: number;
  switched: boolean;
  rngState: number;
}

function chooseNextVariant(state: FishTaskState): VariantChoice {
  let rng = state.rngState;
  let switched = false;

  if (state.consecutiveVariant >= FISH_MAX_CONSECUTIVE_VARIANT) {
    switched = true;
  } else {
    const step = nextRandom(rng);
    rng = step.nextState;
    if (step.value < state.params.switchProbability) {
      switched = true;
    }
  }

  if (switched) {
    return {
      variant: state.variant === 'movement' ? 'pointing' : 'movement',
      consecutiveVariant: 1,
      switched: true,
      rngState: rng,
    };
  }

  return {
    variant: state.variant,
    consecutiveVariant: state.consecutiveVariant + 1,
    switched: false,
    rngState: rng,
  };
}

function applyOutcome(
  state: FishTaskState,
  outcome: FishTaskOutcome,
): FishTaskState {
  const cueSeq = state.cueSeq + 1;
  const cue: AudioCue =
    outcome === 'correct' ? 'correct' : outcome === 'wrong' ? 'wrong' : 'miss';

  const isTutorial = state.mode === 'tutorial';
  const feedbackMs = isTutorial
    ? outcome === 'correct'
      ? FISH_CORRECT_FEEDBACK_MS
      : FISH_TUTORIAL_LOCK_MS
    : outcome === 'correct'
      ? FISH_CORRECT_FEEDBACK_MS
      : outcome === 'wrong'
        ? FISH_WRONG_FEEDBACK_MS
        : FISH_MISS_FEEDBACK_MS;

  if (isTutorial) {
    return {
      ...state,
      phase: 'feedback',
      phaseRemainingMs: feedbackMs,
      locked: true,
      lastOutcome: outcome,
      cueSeq,
      lastCue: { seq: cueSeq, cue },
    };
  }

  if (outcome === 'correct') {
    return {
      ...state,
      phase: 'feedback',
      phaseRemainingMs: feedbackMs,
      locked: true,
      lastOutcome: 'correct',
      correct: state.correct + 1,
      streak: state.streak + 1,
      totalCorrectResponseMs: state.totalCorrectResponseMs + state.activeElapsedMs,
      correctResponseCount: state.correctResponseCount + 1,
      cueSeq,
      lastCue: { seq: cueSeq, cue },
    };
  }

  return {
    ...state,
    phase: 'feedback',
    phaseRemainingMs: feedbackMs,
    locked: true,
    lastOutcome: outcome,
    wrong: outcome === 'wrong' ? state.wrong + 1 : state.wrong,
    miss: outcome === 'miss' ? state.miss + 1 : state.miss,
    streak: 0,
    cueSeq,
    lastCue: { seq: cueSeq, cue },
  };
}

function tick(state: FishTaskState, dtMs: number): FishTaskState {
  if (!Number.isFinite(dtMs) || dtMs <= 0) return state;
  if (state.tutorialComplete) return state;

  let current = state;
  let remaining = dtMs;
  let guard = 0;

  while (remaining > 0 && guard < 32) {
    guard += 1;

    if (current.tutorialComplete) break;

    switch (current.phase) {
      case 'appear': {
        if (current.phaseRemainingMs > remaining) {
          return {
            ...current,
            phaseRemainingMs: current.phaseRemainingMs - remaining,
            elapsedMs: current.elapsedMs + remaining,
            switchBannerMs: decBanner(current.switchBannerMs, remaining),
          };
        }
        const used = current.phaseRemainingMs;
        remaining -= used;
        current = {
          ...current,
          phase: 'active',
          phaseRemainingMs: 0,
          locked: false,
          activeElapsedMs: 0,
          elapsedMs: current.elapsedMs + used,
          switchBannerMs: decBanner(current.switchBannerMs, used),
        };
        continue;
      }

      case 'active': {
        // Untimed tutorial step: no window expiry.
        if (current.windowDurationMs <= 0) {
          return {
            ...current,
            elapsedMs: current.elapsedMs + remaining,
            switchBannerMs: decBanner(current.switchBannerMs, remaining),
            activeElapsedMs: current.activeElapsedMs + remaining,
          };
        }

        if (current.windowMsRemaining > remaining) {
          return {
            ...current,
            windowMsRemaining: current.windowMsRemaining - remaining,
            activeElapsedMs: current.activeElapsedMs + remaining,
            elapsedMs: current.elapsedMs + remaining,
            switchBannerMs: decBanner(current.switchBannerMs, remaining),
          };
        }

        const used = current.windowMsRemaining;
        remaining -= used;
        current = {
          ...current,
          windowMsRemaining: 0,
          activeElapsedMs: current.activeElapsedMs + used,
          elapsedMs: current.elapsedMs + used,
          switchBannerMs: decBanner(current.switchBannerMs, used),
        };
        current = applyOutcome(current, 'miss');
        continue;
      }

      case 'feedback': {
        if (current.phaseRemainingMs > remaining) {
          return {
            ...current,
            phaseRemainingMs: current.phaseRemainingMs - remaining,
            elapsedMs: current.elapsedMs + remaining,
            switchBannerMs: decBanner(current.switchBannerMs, remaining),
          };
        }
        const used = current.phaseRemainingMs;
        remaining -= used;
        current = {
          ...current,
          phaseRemainingMs: 0,
          elapsedMs: current.elapsedMs + used,
          switchBannerMs: decBanner(current.switchBannerMs, used),
        };

        if (current.mode === 'practice') {
          const choice = chooseNextVariant(current);
          const nextBanner = choice.switched ? FISH_SWITCH_BANNER_MS : current.switchBannerMs;
          current = beginPracticeTrial(
            current,
            choice.rngState,
            choice.variant,
            choice.consecutiveVariant,
            nextBanner,
          );
          continue;
        }

        // Tutorial transitions
        if (current.lastOutcome === 'correct') {
          if (current.tutorialStep >= TUTORIAL_STEPS.length - 1) {
            current = {
              ...current,
              tutorialStep: TUTORIAL_STEPS.length,
              tutorialComplete: true,
              locked: true,
              phaseRemainingMs: 0,
            };
            break;
          }
          current = beginTutorialStep(current, current.tutorialStep + 1);
          continue;
        }

        // Wrong or timeout: retry the same tutorial step with a fresh window.
        current = beginTutorialStep(current, current.tutorialStep);
        continue;
      }

      default:
        return current;
    }
  }

  return current;
}

function input(state: FishTaskState, action: FishTaskInput): FishTaskState {
  if (state.tutorialComplete) return state;
  if (action.type !== 'answer') return state;
  if (state.phase !== 'active' || state.locked) return state;
  if (!DIRECTIONS.includes(action.direction)) return state;

  const expected = getExpectedDirection(state.variant, state.movementDir, state.headDir);
  return applyOutcome(state, action.direction === expected ? 'correct' : 'wrong');
}

function getGuidance(state: FishTaskState): string {
  const copy = COPY.games.fishTask;

  if (state.mode === 'practice') {
    if (state.switchBannerMs > 0) {
      return state.variant === 'movement' ? copy.switchToMovement : copy.switchToPointing;
    }
    if (state.phase === 'feedback') {
      if (state.lastOutcome === 'correct') return COPY.common.correctShort;
      if (state.lastOutcome === 'wrong') return copy.wrongFeedback;
      if (state.lastOutcome === 'miss') return copy.timeoutPractice;
    }
    return copy.practiceGuidance;
  }

  if (state.phase === 'feedback') {
    if (state.lastOutcome === 'correct') return COPY.common.correctShort;
    if (state.lastOutcome === 'wrong') return copy.wrongFeedback;
    return copy.timeoutTutorial;
  }

  switch (state.tutorialStep) {
    case 0:
      return copy.tutorialStep0;
    case 1:
      return copy.tutorialStep1;
    case 2:
      return copy.tutorialStep2;
    case 3:
      return copy.tutorialStep3;
    default:
      return copy.practiceGuidance;
  }
}

function getSummary(state: FishTaskState): EngineSummary {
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

function getHudState(state: FishTaskState): EngineHudState {
  return {
    guidanceText: getGuidance(state),
    hearts: null,
    maxHearts: null,
    streak: state.streak,
    isStageClockActive: state.mode === 'practice',
    lastCue: state.lastCue,
  };
}

export function getTestSnapshot(state: FishTaskState): FishTaskTestSnapshot {
  return {
    mode: state.mode,
    step: state.tutorialStep,
    phase: state.phase,
    variant: state.variant,
    movementDir: state.movementDir,
    headDir: state.headDir,
    expected: getExpectedDirection(state.variant, state.movementDir, state.headDir),
    windowMsRemaining: state.windowMsRemaining,
    locked: state.locked,
    counts: { correct: state.correct, wrong: state.wrong, miss: state.miss },
    lastOutcome: state.lastOutcome,
  };
}

export const fishTaskEngine: GameEngine<FishTaskState, FishTaskInput, FishTaskParams> = {
  init: ({ params, mode, seed }: EngineContext<FishTaskParams>) =>
    mode === 'tutorial'
      ? createTutorialState(params, seed)
      : createPracticeState(params, seed),
  tick,
  input,
  getSummary,
  getHudState,
  getTestSnapshot: (state) => ({ ...getTestSnapshot(state) }),
};
