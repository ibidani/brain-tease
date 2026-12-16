import type { BusFacesParams } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import { computeStageScore, round2 } from '@/lib/demo/scoring';
import { shuffleArray } from '@/lib/engine/rng';
import type {
  AudioCue,
  EngineContext,
  EngineHudState,
  EngineSummary,
  GameEngine,
} from '@/lib/engine/types';
import { FACE_IDS, type FaceVariant } from './faces';

export const WORLD_WIDTH = 1280;
export const BUS_BASE_WIDTH = 260;
export const BUS_REAR_OFFSET = 120;
export const SEAT_SPACING = 230;
export const SEAT_HALF_WIDTH = 115;
export const VARIANT_CYCLE_MS = 500;

export const FOUND_ALL_HOLD_MS = 500;
export const RESULT_PAUSE_MS = 700;
export const WRONG_FEEDBACK_MS = 900;
export const MISS_FEEDBACK_MS = 900;
export const CORRECT_FEEDBACK_MS = 600;

export const TUTORIAL_ROUND1_FEEDBACK_MS = 1200;
export const TUTORIAL_ROUND2_FEEDBACK_MS = 700;
export const TUTORIAL_RETRY_MS = 700;
export const TUTORIAL_SPEED_ROUND1 = 260;
export const TUTORIAL_SPEED_ROUND2 = 300;
export const TUTORIAL_TARGET_ROUND1 = 'f01';
export const TUTORIAL_TARGET_ROUND2 = 'f02';
export const TUTORIAL_ROUND1_FACES = ['f01', 'f05', 'f12', 'f19'] as const;
export const TUTORIAL_ROUND2_FACES = ['f02', 'f07', 'f14', 'f21', 'f28', 'f35'] as const;

export type BusFacesPhase =
  | 'intro1'
  | 'intro2'
  | 'remember'
  | 'bus'
  | 'found-all'
  | 'result-pause'
  | 'tutorial-feedback';

export type BusFacesOutcome =
  | 'correct'
  | 'wrong'
  | 'miss'
  | 'exit'
  | 'no-lives'
  | 'found-all'
  | 'retry';

export interface BusPassenger {
  id: string;
  seatIndex: number;
  faceId: string;
  isTarget: boolean;
  found: boolean;
  missed: boolean;
}

export interface BusFacesFeedback {
  kind: 'correct' | 'wrong' | 'miss';
  seatIndex: number | null;
  remainingMs: number;
  durationMs: number;
}

export interface BusFacesState {
  mode: 'tutorial' | 'practice';
  params: BusFacesParams;
  rngState: number;
  phase: BusFacesPhase;
  step: number;
  targets: string[];
  passengers: BusPassenger[];
  busX: number;
  busWidth: number;
  busElapsedMs: number;
  phaseRemainingMs: number;
  hearts: number;
  streak: number;
  found: number;
  missed: number;
  wrong: number;
  totalCorrectResponseMs: number;
  correctResponseCount: number;
  lastOutcome: BusFacesOutcome | null;
  feedback: BusFacesFeedback | null;
  cueSeq: number;
  lastCue: { seq: number; cue: AudioCue } | null;
  bag: string[];
  tutorialRound: 1 | 2;
  tutorialComplete: boolean;
}

export type BusFacesInput =
  | { type: 'tutorial-continue' }
  | { type: 'confirm-remember' }
  | { type: 'click-seat'; seatIndex: number };

export interface BusFacesPassengerSnapshot {
  id: string;
  seatIndex: number;
  faceId: string;
  isTarget: boolean;
  found: boolean;
  missed: boolean;
  visible: boolean;
  worldX: number;
  variant: FaceVariant;
}

export interface BusFacesTestSnapshot {
  mode: 'tutorial' | 'practice';
  step: number;
  phase: BusFacesPhase;
  targets: string[];
  rememberedFaces: string[];
  hearts: number;
  busX: number;
  busWidth: number;
  crossingMsRemaining: number;
  passengers: BusFacesPassengerSnapshot[];
  visibleTargets: number[];
  visibleSeats: number[];
  counts: { found: number; missed: number; wrong: number };
  lastOutcome: BusFacesOutcome | null;
}

export function computeBusWidth(totalPassengers: number): number {
  return BUS_BASE_WIDTH + SEAT_SPACING * Math.max(0, totalPassengers) + BUS_REAR_OFFSET;
}

export function seatWorldX(busX: number, seatIndex: number): number {
  return busX + BUS_BASE_WIDTH + SEAT_HALF_WIDTH + (seatIndex - 1) * SEAT_SPACING;
}

export function computeCrossingMs(
  totalPassengers: number,
  speedPxPerSec: number,
): number {
  const speed = speedPxPerSec > 0 ? speedPxPerSec : 1;
  return Math.round(((WORLD_WIDTH + computeBusWidth(totalPassengers)) / speed) * 1000);
}

export function getBusSpeedPxPerSec(state: BusFacesState): number {
  if (state.mode === 'tutorial') {
    return state.tutorialRound === 1 ? TUTORIAL_SPEED_ROUND1 : TUTORIAL_SPEED_ROUND2;
  }
  return state.params.busSpeedPxPerSec;
}

function variantForElapsed(busElapsedMs: number): FaceVariant {
  return (Math.floor(Math.max(0, busElapsedMs) / VARIANT_CYCLE_MS) % 3) as FaceVariant;
}

function createBaseState(
  mode: 'tutorial' | 'practice',
  params: BusFacesParams,
  seed: number,
  initialTotalPassengers: number,
): BusFacesState {
  return {
    mode,
    params,
    rngState: seed >>> 0,
    phase: mode === 'tutorial' ? 'intro1' : 'remember',
    step: 0,
    targets: [],
    passengers: [],
    busX: WORLD_WIDTH,
    busWidth: computeBusWidth(initialTotalPassengers),
    busElapsedMs: 0,
    phaseRemainingMs: 0,
    hearts: params.lives,
    streak: 0,
    found: 0,
    missed: 0,
    wrong: 0,
    totalCorrectResponseMs: 0,
    correctResponseCount: 0,
    lastOutcome: null,
    feedback: null,
    cueSeq: 0,
    lastCue: null,
    bag: [],
    tutorialRound: 1,
    tutorialComplete: false,
  };
}

function pickPracticeTargets(
  rngState: number,
  bag: readonly string[],
  count: number,
): { targets: string[]; bag: string[]; rngState: number } {
  let state = rngState;
  let pool = [...bag];
  const targets: string[] = [];
  const wanted = Math.max(0, count);

  let guard = 0;
  while (targets.length < wanted && guard < 256) {
    guard += 1;
    if (pool.length === 0) {
      const shuffled = shuffleArray(state, FACE_IDS);
      state = shuffled.nextState;
      pool = shuffled.value.filter((id) => !targets.includes(id));
    }
    const next = pool.shift();
    if (next === undefined) break;
    if (!targets.includes(next)) targets.push(next);
  }

  return { targets, bag: pool, rngState: state };
}

function pickPracticeDistractors(
  rngState: number,
  targets: readonly string[],
  count: number,
): { distractors: string[]; rngState: number } {
  const pool = FACE_IDS.filter((id) => !targets.includes(id));
  const shuffled = shuffleArray(rngState, pool);
  return {
    distractors: shuffled.value.slice(0, Math.max(0, count)),
    rngState: shuffled.nextState,
  };
}

function buildPassengers(
  faceIds: readonly string[],
  targets: readonly string[],
): BusPassenger[] {
  return faceIds.map((faceId, index) => ({
    id: `p${index + 1}`,
    seatIndex: index + 1,
    faceId,
    isTarget: targets.includes(faceId),
    found: false,
    missed: false,
  }));
}

function startPracticeRemember(
  state: BusFacesState,
  step: number,
  rngState: number,
  bag: readonly string[],
): BusFacesState {
  const picked = pickPracticeTargets(rngState, bag, state.params.targets);
  const total = state.params.targets + state.params.distractors;
  return {
    ...state,
    phase: 'remember',
    step,
    rngState: picked.rngState,
    bag: picked.bag,
    targets: picked.targets,
    passengers: [],
    busX: WORLD_WIDTH,
    busWidth: computeBusWidth(total),
    busElapsedMs: 0,
    phaseRemainingMs: 0,
    hearts: state.params.lives,
    lastOutcome: null,
    feedback: null,
  };
}

function startPracticeBus(state: BusFacesState): BusFacesState {
  const picked = pickPracticeDistractors(
    state.rngState,
    state.targets,
    state.params.distractors,
  );
  const shuffled = shuffleArray(picked.rngState, [
    ...state.targets,
    ...picked.distractors,
  ]);
  const passengers = buildPassengers(shuffled.value, state.targets);
  return {
    ...state,
    phase: 'bus',
    rngState: shuffled.nextState,
    passengers,
    busX: WORLD_WIDTH,
    busWidth: computeBusWidth(passengers.length),
    busElapsedMs: 0,
    phaseRemainingMs: 0,
    lastOutcome: null,
    feedback: null,
  };
}

function startTutorialRemember(
  state: BusFacesState,
  round: 1 | 2,
): BusFacesState {
  const target = round === 1 ? TUTORIAL_TARGET_ROUND1 : TUTORIAL_TARGET_ROUND2;
  const total = round === 1 ? TUTORIAL_ROUND1_FACES.length : TUTORIAL_ROUND2_FACES.length;
  return {
    ...state,
    phase: 'remember',
    step: round,
    tutorialRound: round,
    targets: [target],
    passengers: [],
    busX: WORLD_WIDTH,
    busWidth: computeBusWidth(total),
    busElapsedMs: 0,
    phaseRemainingMs: 0,
    hearts: 3,
    streak: 0,
    lastOutcome: null,
    feedback: null,
  };
}

function startTutorialBus(state: BusFacesState): BusFacesState {
  const round = state.tutorialRound;
  const pool: readonly string[] =
    round === 1 ? TUTORIAL_ROUND1_FACES : TUTORIAL_ROUND2_FACES;
  const target = round === 1 ? TUTORIAL_TARGET_ROUND1 : TUTORIAL_TARGET_ROUND2;
  const shuffled = shuffleArray(state.rngState, pool);
  const passengers = buildPassengers(shuffled.value, [target]);
  return {
    ...state,
    phase: 'bus',
    rngState: shuffled.nextState,
    targets: [target],
    passengers,
    busX: WORLD_WIDTH,
    busWidth: computeBusWidth(passengers.length),
    busElapsedMs: 0,
    phaseRemainingMs: 0,
    hearts: 3,
    lastOutcome: null,
    feedback: null,
  };
}

function eliminatePracticeStep(state: BusFacesState): BusFacesState {
  let extraMissed = 0;
  const passengers = state.passengers.map((passenger) => {
    if (passenger.isTarget && !passenger.found && !passenger.missed) {
      extraMissed += 1;
      return { ...passenger, missed: true };
    }
    return passenger;
  });
  return {
    ...state,
    passengers,
    missed: state.missed + extraMissed,
    phase: 'result-pause',
    phaseRemainingMs: RESULT_PAUSE_MS,
    lastOutcome: 'no-lives',
  };
}

function triggerPracticeMiss(
  state: BusFacesState,
  seatIndex: number,
): BusFacesState {
  const passengers = state.passengers.map((passenger) =>
    passenger.seatIndex === seatIndex ? { ...passenger, missed: true } : passenger,
  );
  const cueSeq = state.cueSeq + 1;
  const hearts = state.hearts - 1;
  const next: BusFacesState = {
    ...state,
    passengers,
    hearts,
    missed: state.missed + 1,
    streak: 0,
    lastOutcome: 'miss',
    feedback: {
      kind: 'miss',
      seatIndex: null,
      remainingMs: MISS_FEEDBACK_MS,
      durationMs: MISS_FEEDBACK_MS,
    },
    cueSeq,
    lastCue: { seq: cueSeq, cue: 'miss' },
  };
  if (next.hearts <= 0) {
    return eliminatePracticeStep(next);
  }
  return next;
}

function enterTutorialRetry(
  state: BusFacesState,
  missedSeat: number | null,
): BusFacesState {
  const cueSeq = state.cueSeq + 1;
  const passengers =
    missedSeat === null
      ? state.passengers
      : state.passengers.map((passenger) =>
          passenger.seatIndex === missedSeat
            ? { ...passenger, missed: true }
            : passenger,
        );
  return {
    ...state,
    passengers,
    phase: 'tutorial-feedback',
    phaseRemainingMs: TUTORIAL_RETRY_MS,
    lastOutcome: 'retry',
    feedback: {
      kind: 'miss',
      seatIndex: null,
      remainingMs: TUTORIAL_RETRY_MS,
      durationMs: TUTORIAL_RETRY_MS,
    },
    cueSeq,
    lastCue: { seq: cueSeq, cue: 'miss' },
  };
}

function handlePracticeSeat(
  state: BusFacesState,
  passenger: BusPassenger,
): BusFacesState {
  const cueSeq = state.cueSeq + 1;

  if (passenger.isTarget) {
    const passengers = state.passengers.map((p) =>
      p.seatIndex === passenger.seatIndex ? { ...p, found: true } : p,
    );
    const allFound = passengers.every((p) => !p.isTarget || p.found);
    const base: BusFacesState = {
      ...state,
      passengers,
      found: state.found + 1,
      streak: state.streak + 1,
      totalCorrectResponseMs: state.totalCorrectResponseMs + state.busElapsedMs,
      correctResponseCount: state.correctResponseCount + 1,
      lastOutcome: 'correct',
      feedback: {
        kind: 'correct',
        seatIndex: passenger.seatIndex,
        remainingMs: CORRECT_FEEDBACK_MS,
        durationMs: CORRECT_FEEDBACK_MS,
      },
      cueSeq,
      lastCue: { seq: cueSeq, cue: 'correct' },
    };
    if (allFound) {
      return {
        ...base,
        phase: 'found-all',
        phaseRemainingMs: FOUND_ALL_HOLD_MS,
        lastOutcome: 'found-all',
      };
    }
    return base;
  }

  const hearts = state.hearts - 1;
  const next: BusFacesState = {
    ...state,
    wrong: state.wrong + 1,
    hearts,
    streak: 0,
    lastOutcome: 'wrong',
    feedback: {
      kind: 'wrong',
      seatIndex: passenger.seatIndex,
      remainingMs: WRONG_FEEDBACK_MS,
      durationMs: WRONG_FEEDBACK_MS,
    },
    cueSeq,
    lastCue: { seq: cueSeq, cue: 'wrong' },
  };
  if (hearts <= 0) {
    return eliminatePracticeStep(next);
  }
  return next;
}

function handleTutorialSeat(
  state: BusFacesState,
  passenger: BusPassenger,
): BusFacesState {
  const cueSeq = state.cueSeq + 1;

  if (passenger.isTarget) {
    const feedbackMs =
      state.tutorialRound === 1
        ? TUTORIAL_ROUND1_FEEDBACK_MS
        : TUTORIAL_ROUND2_FEEDBACK_MS;
    const passengers = state.passengers.map((p) =>
      p.seatIndex === passenger.seatIndex ? { ...p, found: true } : p,
    );
    return {
      ...state,
      passengers,
      phase: 'tutorial-feedback',
      phaseRemainingMs: feedbackMs,
      lastOutcome: 'correct',
      feedback: {
        kind: 'correct',
        seatIndex: passenger.seatIndex,
        remainingMs: feedbackMs,
        durationMs: feedbackMs,
      },
      cueSeq,
      lastCue: { seq: cueSeq, cue: 'correct' },
    };
  }

  // Tutorial wrong clicks show feedback and restart the current round with 3 hearts intact.
  return {
    ...state,
    phase: 'tutorial-feedback',
    phaseRemainingMs: WRONG_FEEDBACK_MS,
    lastOutcome: 'wrong',
    feedback: {
      kind: 'wrong',
      seatIndex: passenger.seatIndex,
      remainingMs: WRONG_FEEDBACK_MS,
      durationMs: WRONG_FEEDBACK_MS,
    },
    cueSeq,
    lastCue: { seq: cueSeq, cue: 'wrong' },
  };
}

function moveBus(state: BusFacesState, ms: number): BusFacesState {
  if (ms <= 0) return state;
  const speed = getBusSpeedPxPerSec(state);
  const dx = (speed * ms) / 1000;
  let feedback = state.feedback;
  if (feedback) {
    const left = feedback.remainingMs - ms;
    feedback = left > 0 ? { ...feedback, remainingMs: left } : null;
  }
  return {
    ...state,
    busX: state.busX - dx,
    busElapsedMs: state.busElapsedMs + ms,
    feedback,
  };
}

function advanceBusSegment(
  state: BusFacesState,
  dtMs: number,
): { state: BusFacesState; remaining: number } {
  let cur = state;
  let remaining = dtMs;
  let guard = 0;

  while (remaining > 0 && guard < 48) {
    guard += 1;
    if (cur.phase !== 'bus') break;

    const speed = getBusSpeedPxPerSec(cur);
    if (!Number.isFinite(speed) || speed <= 0) {
      return { state: cur, remaining: 0 };
    }

    let nextTime = Infinity;
    let nextKind: 'exit' | 'miss' | null = null;
    let nextSeat: number | null = null;

    const consider = (time: number, kind: 'exit' | 'miss', seat: number | null) => {
      if (time < nextTime) {
        nextTime = time;
        nextKind = kind;
        nextSeat = seat;
      }
    };

    const busRight = cur.busX + cur.busWidth;
    if (busRight <= 0) {
      consider(0, 'exit', null);
    } else {
      consider((busRight / speed) * 1000, 'exit', null);
    }

    if (cur.mode === 'practice') {
      for (const passenger of cur.passengers) {
        if (!passenger.isTarget || passenger.found || passenger.missed) continue;
        const slotRight = seatWorldX(cur.busX, passenger.seatIndex) + SEAT_HALF_WIDTH;
        if (slotRight <= 0) {
          consider(0, 'miss', passenger.seatIndex);
        } else {
          consider((slotRight / speed) * 1000, 'miss', passenger.seatIndex);
        }
      }
    }

    if (nextKind === null || !Number.isFinite(nextTime)) {
      return { state: moveBus(cur, remaining), remaining: 0 };
    }

    if (remaining <= nextTime) {
      return { state: moveBus(cur, remaining), remaining: 0 };
    }

    const moved = moveBus(cur, Math.max(0, nextTime));
    remaining -= nextTime;

    if (nextKind === 'exit') {
      if (cur.mode === 'tutorial') {
        return { state: enterTutorialRetry(moved, null), remaining };
      }
      return {
        state: {
          ...moved,
          phase: 'result-pause',
          phaseRemainingMs: RESULT_PAUSE_MS,
          lastOutcome: 'exit',
        },
        remaining,
      };
    }

    if (nextSeat === null) {
      return { state: moved, remaining };
    }

    if (cur.mode === 'tutorial') {
      return { state: enterTutorialRetry(moved, nextSeat), remaining };
    }

    cur = triggerPracticeMiss(moved, nextSeat);
    if (cur.phase !== 'bus') {
      return { state: cur, remaining };
    }
  }

  return { state: cur, remaining: 0 };
}

function tick(state: BusFacesState, dtMs: number): BusFacesState {
  if (!Number.isFinite(dtMs) || dtMs <= 0) return state;
  if (state.tutorialComplete) return state;

  let cur = state;
  let remaining = dtMs;
  let guard = 0;

  while (remaining > 0 && guard < 64) {
    guard += 1;

    switch (cur.phase) {
      case 'intro1':
      case 'intro2':
      case 'remember':
        return cur;

      case 'found-all': {
        const left = cur.phaseRemainingMs - remaining;
        if (left > 0) return { ...cur, phaseRemainingMs: left };
        remaining = -left;
        cur = {
          ...cur,
          phase: 'result-pause',
          phaseRemainingMs: RESULT_PAUSE_MS,
        };
        continue;
      }

      case 'result-pause': {
        const left = cur.phaseRemainingMs - remaining;
        if (left > 0) return { ...cur, phaseRemainingMs: left };
        if (cur.mode === 'tutorial') return cur;
        return startPracticeRemember(cur, cur.step + 1, cur.rngState, cur.bag);
      }

      case 'tutorial-feedback': {
        const left = cur.phaseRemainingMs - remaining;
        if (left > 0) return { ...cur, phaseRemainingMs: left };
        if (cur.lastOutcome === 'correct') {
          if (cur.tutorialRound === 1) {
            return startTutorialRemember(cur, 2);
          }
          return { ...cur, phaseRemainingMs: 0, tutorialComplete: true };
        }
        return startTutorialRemember(cur, cur.tutorialRound);
      }

      case 'bus': {
        const segment = advanceBusSegment(cur, remaining);
        cur = segment.state;
        remaining = segment.remaining;
        if (remaining <= 0) return cur;
        continue;
      }

      default:
        return cur;
    }
  }

  return cur;
}

function input(state: BusFacesState, action: BusFacesInput): BusFacesState {
  if (state.tutorialComplete) return state;

  switch (action.type) {
    case 'tutorial-continue': {
      if (state.mode !== 'tutorial') return state;
      if (state.phase === 'intro1') return { ...state, phase: 'intro2' };
      if (state.phase === 'intro2') return startTutorialRemember(state, 1);
      return state;
    }

    case 'confirm-remember': {
      if (state.phase !== 'remember') return state;
      return state.mode === 'tutorial'
        ? startTutorialBus(state)
        : startPracticeBus(state);
    }

    case 'click-seat': {
      if (state.phase !== 'bus') return state;
      const seatIndex = action.seatIndex;
      if (!Number.isInteger(seatIndex) || seatIndex < 1) return state;
      const passenger = state.passengers.find((p) => p.seatIndex === seatIndex);
      if (!passenger) return state;
      if (passenger.found || passenger.missed) return state;
      const worldX = seatWorldX(state.busX, passenger.seatIndex);
      if (worldX < 0 || worldX > WORLD_WIDTH) return state;
      return state.mode === 'tutorial'
        ? handleTutorialSeat(state, passenger)
        : handlePracticeSeat(state, passenger);
    }

    default:
      return state;
  }
}

function hasTransientFeedback(state: BusFacesState): boolean {
  return state.feedback !== null && state.feedback.remainingMs > 0;
}

function getGuidance(state: BusFacesState): string {
  const copy = COPY.games.busFaces;
  const common = COPY.common;

  if (state.mode === 'tutorial') {
    switch (state.phase) {
      case 'intro1':
        return copy.tutorialIntro1;
      case 'intro2':
        return copy.tutorialIntro2;
      case 'remember':
        return copy.rememberTitle;
      case 'bus':
        if (hasTransientFeedback(state)) {
          if (state.feedback?.kind === 'wrong') return copy.wrongDistractor;
          if (state.feedback?.kind === 'miss') return common.tryAgainShort;
        }
        return copy.busGuidance;
      case 'tutorial-feedback':
        if (state.lastOutcome === 'correct') {
          return state.tutorialRound === 1 ? common.greatShort : common.correctShort;
        }
        return common.tryAgainShort;
      default:
        return copy.busGuidance;
    }
  }

  switch (state.phase) {
    case 'remember':
      return copy.rememberTitle;
    case 'bus':
      if (hasTransientFeedback(state)) {
        if (state.feedback?.kind === 'wrong') return copy.wrongDistractor;
        if (state.feedback?.kind === 'miss') return common.missShort;
      }
      return copy.busGuidance;
    case 'found-all':
      return common.correctShort;
    case 'result-pause':
      if (state.lastOutcome === 'found-all') return common.correctShort;
      if (state.lastOutcome === 'no-lives') {
        return state.feedback?.kind === 'wrong' ? copy.wrongDistractor : common.missShort;
      }
      return copy.busGuidance;
    default:
      return copy.busGuidance;
  }
}

function getSummary(state: BusFacesState): EngineSummary {
  const avgResponseMs =
    state.correctResponseCount > 0
      ? round2(state.totalCorrectResponseMs / state.correctResponseCount)
      : null;
  return {
    score: computeStageScore(state.found, state.wrong, state.missed),
    avgResponseMs,
    correct: state.found,
    wrong: state.wrong,
    miss: state.missed,
    tutorialComplete: state.tutorialComplete,
  };
}

function getHudState(state: BusFacesState): EngineHudState {
  return {
    guidanceText: getGuidance(state),
    hearts: state.hearts,
    maxHearts: state.mode === 'tutorial' ? 3 : state.params.lives,
    streak: state.streak,
    isStageClockActive: state.mode === 'practice' && state.phase === 'bus',
    lastCue: state.lastCue,
  };
}

export function getTestSnapshot(state: BusFacesState): BusFacesTestSnapshot {
  const variant = variantForElapsed(state.busElapsedMs);
  const passengers: BusFacesPassengerSnapshot[] = state.passengers.map((p) => {
    const worldX = seatWorldX(state.busX, p.seatIndex);
    const visible = worldX >= 0 && worldX <= WORLD_WIDTH && !p.found;
    return {
      id: p.id,
      seatIndex: p.seatIndex,
      faceId: p.faceId,
      isTarget: p.isTarget,
      found: p.found,
      missed: p.missed,
      visible,
      worldX,
      variant,
    };
  });

  const speed = getBusSpeedPxPerSec(state);
  const crossingMsRemaining =
    state.phase === 'bus' && speed > 0
      ? Math.max(0, Math.round(((state.busX + state.busWidth) / speed) * 1000))
      : 0;

  return {
    mode: state.mode,
    step: state.step,
    phase: state.phase,
    targets: [...state.targets],
    rememberedFaces: [...state.targets],
    hearts: state.hearts,
    busX: state.busX,
    busWidth: state.busWidth,
    crossingMsRemaining,
    passengers,
    visibleTargets: passengers
      .filter((p) => p.isTarget && !p.found && !p.missed && p.visible)
      .map((p) => p.seatIndex),
    visibleSeats: passengers.filter((p) => p.visible).map((p) => p.seatIndex),
    counts: {
      found: state.found,
      missed: state.missed,
      wrong: state.wrong,
    },
    lastOutcome: state.lastOutcome,
  };
}

export const busFacesEngine: GameEngine<
  BusFacesState,
  BusFacesInput,
  BusFacesParams
> = {
  init: ({ params, mode, seed }: EngineContext<BusFacesParams>) => {
    if (mode === 'tutorial') {
      const base = createBaseState('tutorial', params, seed, TUTORIAL_ROUND1_FACES.length);
      return { ...base, phase: 'intro1', hearts: 3 };
    }
    const initialTotal = params.targets + params.distractors;
    const base = createBaseState('practice', params, seed, initialTotal);
    return startPracticeRemember(base, 1, base.rngState, []);
  },
  tick,
  input,
  getSummary,
  getHudState,
  getTestSnapshot: (state) => ({ ...getTestSnapshot(state) }),
};
