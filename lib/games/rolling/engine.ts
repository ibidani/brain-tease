import type { RollingParams } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import { computeStageScore } from '@/lib/demo/scoring';
import { nextFloat, nextInt, pickOne } from '@/lib/engine/rng';
import type {
  AudioCue,
  EngineContext,
  EngineHudState,
  EngineSummary,
  GameEngine,
} from '@/lib/engine/types';
import {
  OUTER_RING_RADIUS,
  STATIONS,
  STRICT_ZONE_RADIUS,
  TRACK_LENGTH,
  distanceToStation,
  normalizeTrackS,
  sampleTrackAt,
} from './track';

export const TARGET_ORANGE = '#F39200';
export const DISTRACTOR_BLUE = '#4F7CFF';
export const TARGET_PALETTE = ['#22B8CF', '#9B6BFF', '#F25F9A'] as const;

export const PRESS_LOCK_MS = 200;
export const FEEDBACK_MS = 900;
export const RESPAWN_MS = 1000;
export const POP_HIDE_MS = 500;
export const ZONE_PULSE_MS = 350;
export const COLOR_FADE_MS = 300;
export const TUTORIAL_SPEED_PX_PER_SEC = 160;
export const FIREWORK_MIN_MS = 6000;
export const FIREWORK_MAX_MS = 8000;
export const FIREWORK_BURST_MS = 900;
export const TUTORIAL_START_OFFSET_PX = 180;
export const TUTORIAL_RETRY_BACKTRACK_FRACTION = 0.25;

const SUBSTEP_MS = 25;
const EPSILON = 1e-6;
const TOP_ZONE_S = STATIONS[0]?.s ?? 320;
const FIREWORK_CORNERS = [
  { x: 150, y: 92 },
  { x: 1130, y: 92 },
  { x: 150, y: 632 },
  { x: 1130, y: 632 },
] as const;

export type RollingOutcome = 'correct' | 'wrong' | 'miss';
export type RollingWrongReason = 'too-early' | 'distractor' | 'nogo' | 'empty';
export type RollingTutorialStep = 'T1' | 'T2' | 'T3' | 'T4' | 'T5' | 'T6' | 'complete';
export type RollingStep = RollingTutorialStep | 'practice';
export type RollingPhase = 'modal' | 'paused' | 'running' | 'practice' | 'complete';

export interface RollingBall {
  id: number;
  /** Arc-length position along the loop (wrapped mod TRACK_LENGTH). */
  s: number;
  x: number;
  y: number;
  /** Catchable targets only: hidden/pop state after a catch. */
  caught: boolean;
  /** Catchable targets only: countdown (ms) until respawn at s=0. */
  respawnInMs: number;
  /** Catchable targets only: entered the strict zone during this pass. */
  wasInZone: boolean;
}

export interface RollingFirework {
  id: number;
  x: number;
  y: number;
  color: string;
  remainingMs: number;
  durationMs: number;
}

export interface RollingState {
  mode: 'tutorial' | 'practice';
  params: RollingParams;
  durationMs: number;
  rngState: number;
  step: RollingStep;
  phase: RollingPhase;
  elapsedMs: number;
  targetColor: string;
  prevTargetColor: string | null;
  colorFadeMs: number;
  activeZoneIndex: number;
  zonePulseMs: number;
  zoneSchedule: number[];
  zonesSwitchedDone: number;
  colorSchedule: string[];
  colorSwitchesDone: number;
  targets: RollingBall[];
  distractors: RollingBall[];
  nogoBalls: RollingBall[];
  nextBallId: number;
  pressLockMs: number;
  feedbackMs: number;
  feedbackText: string | null;
  missIndicatorMs: number;
  lastOutcome: RollingOutcome | null;
  wrongReason: RollingWrongReason | null;
  correct: number;
  wrong: number;
  miss: number;
  streak: number;
  cueSeq: number;
  lastCue: { seq: number; cue: AudioCue } | null;
  tutorialRetryHint: boolean;
  tutorialCatchPending: boolean;
  tutorialComplete: boolean;
  showFireworks: boolean;
  fireworkTimerMs: number;
  activeFirework: RollingFirework | null;
  nextFireworkId: number;
}

export type RollingInput = { type: 'press' } | { type: 'tutorial-next' };

export interface RollingBallSnapshot {
  id: number;
  x: number;
  y: number;
  inZone: boolean;
  inOuter: boolean;
  caught: boolean;
  respawnInMs: number;
}

export interface RollingTestSnapshot {
  mode: 'tutorial' | 'practice';
  step: RollingStep;
  phase: RollingPhase;
  canCatchNow: boolean;
  targetColor: string;
  colorSwitchesDone: number;
  zonesSwitchedDone: number;
  activeZoneIndex: number;
  targetBalls: RollingBallSnapshot[];
  distractorBalls: RollingBallSnapshot[];
  nogoBalls: RollingBallSnapshot[];
  counts: { correct: number; wrong: number; miss: number };
  lastOutcome: RollingOutcome | null;
  wrongReason: RollingWrongReason | null;
}

function createBall(id: number, s: number): RollingBall {
  const normalized = normalizeTrackS(s);
  const point = sampleTrackAt(normalized);
  return {
    id,
    s: normalized,
    x: point.x,
    y: point.y,
    caught: false,
    respawnInMs: 0,
    wasInZone: false,
  };
}

function stationDistance(ball: RollingBall, zoneIndex: number): number {
  return distanceToStation(ball.x, ball.y, zoneIndex);
}

function emptyTimers() {
  return {
    pressLockMs: 0,
    feedbackMs: 0,
    feedbackText: null as string | null,
    missIndicatorMs: 0,
    lastOutcome: null as RollingOutcome | null,
    wrongReason: null as RollingWrongReason | null,
    correct: 0,
    wrong: 0,
    miss: 0,
    streak: 0,
    cueSeq: 0,
    lastCue: null as { seq: number; cue: AudioCue } | null,
  };
}

function createTutorialState(
  params: RollingParams,
  seed: number,
  durationMs: number,
): RollingState {
  return {
    mode: 'tutorial',
    params,
    durationMs,
    rngState: seed >>> 0,
    step: 'T1',
    phase: 'modal',
    elapsedMs: 0,
    targetColor: TARGET_ORANGE,
    prevTargetColor: null,
    colorFadeMs: 0,
    activeZoneIndex: 0,
    zonePulseMs: 0,
    zoneSchedule: [],
    zonesSwitchedDone: 0,
    colorSchedule: [],
    colorSwitchesDone: 0,
    targets: [],
    distractors: [],
    nogoBalls: [],
    nextBallId: 1,
    ...emptyTimers(),
    tutorialRetryHint: false,
    tutorialCatchPending: false,
    tutorialComplete: false,
    showFireworks: false,
    fireworkTimerMs: 0,
    activeFirework: null,
    nextFireworkId: 0,
  };
}

function createPracticeState(
  params: RollingParams,
  seed: number,
  durationMs: number,
): RollingState {
  let rngState = seed >>> 0;

  // Target color + seeded switch schedule (never blue, never same twice).
  let targetColor: string = TARGET_ORANGE;
  if (params.targetColorMode !== 'fixed-orange') {
    const pick = pickOne(rngState, TARGET_PALETTE);
    rngState = pick.nextState;
    targetColor = pick.value;
  }
  const colorSchedule: string[] = [];
  let currentColor = targetColor;
  for (let i = 0; i < params.colorSwitches; i += 1) {
    const options = TARGET_PALETTE.filter((c) => c !== currentColor);
    const pick = pickOne(rngState, options);
    rngState = pick.nextState;
    currentColor = pick.value;
    colorSchedule.push(currentColor);
  }

  // Active zone + seeded switch schedule (never the same station twice).
  const zoneStart = nextInt(rngState, 0, STATIONS.length - 1);
  rngState = zoneStart.nextState;
  let activeZoneIndex = zoneStart.value;
  const zoneSchedule: number[] = [];
  let currentZone = activeZoneIndex;
  for (let i = 0; i < params.zoneSwitches; i += 1) {
    const options: number[] = [];
    for (let z = 0; z < STATIONS.length; z += 1) {
      if (z !== currentZone) options.push(z);
    }
    const pick = pickOne(rngState, options);
    rngState = pick.nextState;
    currentZone = pick.value;
    zoneSchedule.push(currentZone);
  }

  let nextBallId = 1;

  const targets: RollingBall[] = [];
  for (let i = 0; i < params.startTargets; i += 1) {
    const jitter = nextFloat(rngState, 0, 0.6);
    rngState = jitter.nextState;
    const s = ((i + jitter.value) / params.startTargets) * TRACK_LENGTH;
    targets.push(createBall(nextBallId, s));
    nextBallId += 1;
  }
  for (const ball of targets) {
    ball.wasInZone = stationDistance(ball, activeZoneIndex) <= STRICT_ZONE_RADIUS;
  }

  const distractors: RollingBall[] = [];
  for (let i = 0; i < params.distractors; i += 1) {
    const jitter = nextFloat(rngState, 0, 0.7);
    rngState = jitter.nextState;
    const s = ((i + 0.18 + jitter.value) / params.distractors) * TRACK_LENGTH;
    distractors.push(createBall(nextBallId, s));
    nextBallId += 1;
  }

  const nogoBalls: RollingBall[] = [];
  for (let i = 0; i < params.noGo; i += 1) {
    const jitter = nextFloat(rngState, 0, 0.7);
    rngState = jitter.nextState;
    const s = ((i + 0.62 + jitter.value) / params.noGo) * TRACK_LENGTH;
    nogoBalls.push(createBall(nextBallId, s));
    nextBallId += 1;
  }

  const showFireworks = params.targetColorMode !== 'fixed-orange';
  let fireworkTimerMs = 0;
  if (showFireworks) {
    const interval = nextFloat(rngState, FIREWORK_MIN_MS, FIREWORK_MAX_MS);
    rngState = interval.nextState;
    fireworkTimerMs = interval.value;
  }

  return {
    mode: 'practice',
    params,
    durationMs,
    rngState,
    step: 'practice',
    phase: 'practice',
    elapsedMs: 0,
    targetColor,
    prevTargetColor: null,
    colorFadeMs: 0,
    activeZoneIndex,
    zonePulseMs: 0,
    zoneSchedule,
    zonesSwitchedDone: 0,
    colorSchedule,
    colorSwitchesDone: 0,
    targets,
    distractors,
    nogoBalls,
    nextBallId,
    ...emptyTimers(),
    tutorialRetryHint: false,
    tutorialCatchPending: false,
    tutorialComplete: false,
    showFireworks,
    fireworkTimerMs,
    activeFirework: null,
    nextFireworkId: 0,
  };
}

function tickPracticeSubstep(prev: RollingState, stepMs: number): RollingState {
  const next: RollingState = {
    ...prev,
    targets: prev.targets.map((b) => ({ ...b })),
    distractors: prev.distractors.map((b) => ({ ...b })),
    nogoBalls: prev.nogoBalls.map((b) => ({ ...b })),
  };

  next.pressLockMs = Math.max(0, next.pressLockMs - stepMs);
  next.zonePulseMs = Math.max(0, next.zonePulseMs - stepMs);
  next.missIndicatorMs = Math.max(0, next.missIndicatorMs - stepMs);
  if (next.colorFadeMs > 0) {
    next.colorFadeMs = Math.max(0, next.colorFadeMs - stepMs);
    if (next.colorFadeMs === 0) next.prevTargetColor = null;
  }
  if (next.feedbackMs > 0) {
    next.feedbackMs = Math.max(0, next.feedbackMs - stepMs);
    if (next.feedbackMs === 0) next.feedbackText = null;
  }
  next.elapsedMs = prev.elapsedMs + stepMs;

  // Scheduled target-color switches.
  if (prev.params.colorSwitches > 0) {
    while (next.colorSwitchesDone < next.colorSchedule.length) {
      const switchAt =
        ((next.colorSwitchesDone + 1) * next.durationMs) /
        (prev.params.colorSwitches + 1);
      if (next.elapsedMs + EPSILON < switchAt) break;
      const color = next.colorSchedule[next.colorSwitchesDone];
      if (color !== undefined) {
        next.prevTargetColor = next.targetColor;
        next.targetColor = color;
        next.colorFadeMs = COLOR_FADE_MS;
      }
      next.colorSwitchesDone += 1;
    }
  }

  // Scheduled active-zone switches.
  if (prev.params.zoneSwitches > 0) {
    while (next.zonesSwitchedDone < next.zoneSchedule.length) {
      const switchAt =
        ((next.zonesSwitchedDone + 1) * next.durationMs) /
        (prev.params.zoneSwitches + 1);
      if (next.elapsedMs + EPSILON < switchAt) break;
      const station = next.zoneSchedule[next.zonesSwitchedDone];
      if (station !== undefined) next.activeZoneIndex = station;
      next.zonesSwitchedDone += 1;
      next.zonePulseMs = ZONE_PULSE_MS;
      // Clear pass flags so a station change cannot emit a spurious miss.
      for (const target of next.targets) target.wasInZone = false;
    }
  }

  const advance = (prev.params.speedPxPerSec * stepMs) / 1000;

  for (const ball of next.targets) {
    if (ball.caught) {
      ball.respawnInMs = Math.max(0, ball.respawnInMs - stepMs);
      if (ball.respawnInMs <= 0) {
        ball.caught = false;
        ball.respawnInMs = 0;
        ball.wasInZone = false;
        ball.s = 0;
        const point = sampleTrackAt(0);
        ball.x = point.x;
        ball.y = point.y;
      }
      continue;
    }
    ball.s = normalizeTrackS(ball.s + advance);
    const point = sampleTrackAt(ball.s);
    ball.x = point.x;
    ball.y = point.y;
  }
  for (const ball of next.distractors) {
    ball.s = normalizeTrackS(ball.s + advance);
    const point = sampleTrackAt(ball.s);
    ball.x = point.x;
    ball.y = point.y;
  }
  for (const ball of next.nogoBalls) {
    ball.s = normalizeTrackS(ball.s + advance);
    const point = sampleTrackAt(ball.s);
    ball.x = point.x;
    ball.y = point.y;
  }

  // Zone pass / miss detection (once per pass).
  let miss = next.miss;
  let streak = next.streak;
  let lastOutcome = next.lastOutcome;
  let cueSeq = next.cueSeq;
  let lastCue = next.lastCue;
  let missIndicatorMs = next.missIndicatorMs;

  for (const ball of next.targets) {
    if (ball.caught) {
      ball.wasInZone = false;
      continue;
    }
    const inZone = stationDistance(ball, next.activeZoneIndex) <= STRICT_ZONE_RADIUS;
    if (inZone) {
      ball.wasInZone = true;
    } else if (ball.wasInZone) {
      ball.wasInZone = false;
      if (next.pressLockMs <= 0) {
        miss += 1;
        streak = 0;
        lastOutcome = 'miss';
        cueSeq += 1;
        lastCue = { seq: cueSeq, cue: 'miss' };
        missIndicatorMs = FEEDBACK_MS;
      }
    }
  }
  next.miss = miss;
  next.streak = streak;
  next.lastOutcome = lastOutcome;
  next.cueSeq = cueSeq;
  next.lastCue = lastCue;
  next.missIndicatorMs = missIndicatorMs;

  // Decorative fireworks (Advanced/Difficult only).
  if (next.showFireworks) {
    if (next.activeFirework) {
      const remaining = next.activeFirework.remainingMs - stepMs;
      if (remaining <= 0) {
        next.activeFirework = null;
        const interval = nextFloat(next.rngState, FIREWORK_MIN_MS, FIREWORK_MAX_MS);
        next.rngState = interval.nextState;
        next.fireworkTimerMs = interval.value;
      } else {
        next.activeFirework = { ...next.activeFirework, remainingMs: remaining };
      }
    } else if (next.fireworkTimerMs > 0) {
      next.fireworkTimerMs = Math.max(0, next.fireworkTimerMs - stepMs);
      if (next.fireworkTimerMs === 0) {
        const cornerStep = nextInt(next.rngState, 0, FIREWORK_CORNERS.length - 1);
        next.rngState = cornerStep.nextState;
        const colorStep = pickOne(next.rngState, TARGET_PALETTE);
        next.rngState = colorStep.nextState;
        const corner = FIREWORK_CORNERS[cornerStep.value] ?? FIREWORK_CORNERS[0];
        next.nextFireworkId += 1;
        next.activeFirework = {
          id: next.nextFireworkId,
          x: corner.x,
          y: corner.y,
          color: colorStep.value,
          remainingMs: FIREWORK_BURST_MS,
          durationMs: FIREWORK_BURST_MS,
        };
      }
    }
  }

  return next;
}

function tickTutorialSubstep(prev: RollingState, stepMs: number): RollingState {
  const next: RollingState = {
    ...prev,
    targets: prev.targets.map((b) => ({ ...b })),
    distractors: prev.distractors.map((b) => ({ ...b })),
    nogoBalls: prev.nogoBalls.map((b) => ({ ...b })),
    pressLockMs: Math.max(0, prev.pressLockMs - stepMs),
    zonePulseMs: Math.max(0, prev.zonePulseMs - stepMs),
  };

  if (next.feedbackMs > 0) {
    next.feedbackMs = Math.max(0, next.feedbackMs - stepMs);
    if (next.feedbackMs === 0) next.feedbackText = null;
  }

  if (next.step === 'T4') {
    if (next.tutorialCatchPending) {
      if (next.feedbackMs <= 0) {
        next.step = 'T5';
        next.phase = 'paused';
        next.tutorialCatchPending = false;
        next.tutorialRetryHint = false;
        next.feedbackMs = 0;
        next.feedbackText = null;
        next.pressLockMs = 0;
        const first = next.targets[0];
        if (first) {
          first.caught = false;
          first.respawnInMs = 0;
          first.wasInZone = false;
          first.s = normalizeTrackS(TOP_ZONE_S - 300);
          const point = sampleTrackAt(first.s);
          first.x = point.x;
          first.y = point.y;
        }
      }
      return next;
    }

    const advance = (TUTORIAL_SPEED_PX_PER_SEC * stepMs) / 1000;
    for (const ball of next.targets) {
      if (ball.caught) continue;
      ball.s = normalizeTrackS(ball.s + advance);
      const point = sampleTrackAt(ball.s);
      ball.x = point.x;
      ball.y = point.y;
      const inZone = stationDistance(ball, next.activeZoneIndex) <= STRICT_ZONE_RADIUS;
      if (inZone) {
        ball.wasInZone = true;
      } else if (ball.wasInZone) {
        ball.wasInZone = false;
        ball.s = normalizeTrackS(
          TOP_ZONE_S - TUTORIAL_RETRY_BACKTRACK_FRACTION * TRACK_LENGTH,
        );
        const retryPoint = sampleTrackAt(ball.s);
        ball.x = retryPoint.x;
        ball.y = retryPoint.y;
        next.tutorialRetryHint = true;
        next.feedbackMs = 0;
        next.feedbackText = null;
      }
    }
    return next;
  }

  if (next.step === 'T6') {
    const advance = (TUTORIAL_SPEED_PX_PER_SEC * stepMs) / 1000;
    for (const ball of next.targets) {
      if (ball.caught) continue;
      ball.s = normalizeTrackS(ball.s + advance);
      const point = sampleTrackAt(ball.s);
      ball.x = point.x;
      ball.y = point.y;
      ball.wasInZone = stationDistance(ball, next.activeZoneIndex) <= STRICT_ZONE_RADIUS;
    }
  }

  return next;
}

function tick(state: RollingState, dtMs: number): RollingState {
  if (!Number.isFinite(dtMs) || dtMs <= 0) return state;
  if (state.tutorialComplete) return state;
  if (
    state.mode === 'tutorial' &&
    (state.step === 'T1' ||
      state.step === 'T2' ||
      state.step === 'T3' ||
      state.step === 'T5')
  ) {
    return state;
  }

  let current = state;
  let remaining = dtMs;
  let guard = 0;
  while (remaining > EPSILON && guard < 100_000) {
    guard += 1;
    const stepMs = Math.min(remaining, SUBSTEP_MS);
    remaining -= stepMs;
    current =
      current.mode === 'practice'
        ? tickPracticeSubstep(current, stepMs)
        : tickTutorialSubstep(current, stepMs);
    if (current.tutorialComplete) break;
    if (
      current.mode === 'tutorial' &&
      (current.step === 'T1' ||
        current.step === 'T2' ||
        current.step === 'T3' ||
        current.step === 'T5')
    ) {
      break;
    }
  }
  return current;
}

function handlePracticePress(state: RollingState): RollingState {
  const zone = state.activeZoneIndex;
  let nearest: { ball: RollingBall; d: number } | null = null;
  let outerTarget = false;

  for (const ball of state.targets) {
    if (ball.caught) continue;
    const d = stationDistance(ball, zone);
    if (d <= STRICT_ZONE_RADIUS) {
      if (nearest === null || d < nearest.d) nearest = { ball, d };
    } else if (d <= OUTER_RING_RADIUS) {
      outerTarget = true;
    }
  }

  if (nearest !== null) {
    const chosen = nearest.ball;
    const targets = state.targets.map((b) =>
      b.id === chosen.id
        ? { ...b, caught: true, respawnInMs: RESPAWN_MS, wasInZone: false }
        : b,
    );
    const streak = state.streak + 1;
    let rngState = state.rngState;
    let nextBallId = state.nextBallId;

    if (streak % 4 === 0 && targets.length < state.params.maxTargets) {
      const random = nextFloat(rngState, 0, 1);
      rngState = random.nextState;
      const zoneS = STATIONS[zone]?.s ?? TOP_ZONE_S;
      // Circular distance from the active zone is in [12%, 50%] of the loop.
      const s = normalizeTrackS(
        zoneS + (0.12 + random.value * 0.76) * TRACK_LENGTH,
      );
      const added = createBall(nextBallId, s);
      nextBallId += 1;
      added.wasInZone = stationDistance(added, zone) <= STRICT_ZONE_RADIUS;
      targets.push(added);
    }

    const cueSeq = state.cueSeq + 1;
    return {
      ...state,
      targets,
      rngState,
      nextBallId,
      pressLockMs: PRESS_LOCK_MS,
      lastOutcome: 'correct',
      wrongReason: null,
      feedbackMs: 0,
      feedbackText: null,
      missIndicatorMs: 0,
      correct: state.correct + 1,
      streak,
      cueSeq,
      lastCue: { seq: cueSeq, cue: 'correct' },
    };
  }

  let wrongReason: RollingWrongReason;
  let feedbackText: string;
  if (outerTarget) {
    wrongReason = 'too-early';
    feedbackText = COPY.games.rolling.wrongTooEarly;
  } else if (
    state.distractors.some((b) => stationDistance(b, zone) <= STRICT_ZONE_RADIUS)
  ) {
    wrongReason = 'distractor';
    feedbackText = COPY.games.rolling.wrongDistractor;
  } else if (
    state.nogoBalls.some((b) => stationDistance(b, zone) <= OUTER_RING_RADIUS)
  ) {
    wrongReason = 'nogo';
    feedbackText = COPY.games.rolling.wrongNogo;
  } else {
    wrongReason = 'empty';
    feedbackText = COPY.games.rolling.wrongEmpty;
  }

  const cueSeq = state.cueSeq + 1;
  return {
    ...state,
    pressLockMs: PRESS_LOCK_MS,
    lastOutcome: 'wrong',
    wrongReason,
    feedbackMs: FEEDBACK_MS,
    feedbackText,
    wrong: state.wrong + 1,
    streak: 0,
    cueSeq,
    lastCue: { seq: cueSeq, cue: 'wrong' },
  };
}

function handleTutorialPress(state: RollingState): RollingState {
  if (state.step !== 'T4' && state.step !== 'T6') return state;
  if (state.step === 'T4' && state.tutorialCatchPending) return state;

  const zone = state.activeZoneIndex;
  let nearest: { ball: RollingBall; d: number } | null = null;
  let outerTarget = false;

  for (const ball of state.targets) {
    if (ball.caught) continue;
    const d = stationDistance(ball, zone);
    if (d <= STRICT_ZONE_RADIUS) {
      if (nearest === null || d < nearest.d) nearest = { ball, d };
    } else if (d <= OUTER_RING_RADIUS) {
      outerTarget = true;
    }
  }

  if (nearest === null) {
    const wrongReason: RollingWrongReason = outerTarget ? 'too-early' : 'empty';
    const feedbackText = outerTarget
      ? COPY.games.rolling.wrongTooEarly
      : COPY.games.rolling.wrongEmpty;
    const cueSeq = state.cueSeq + 1;
    return {
      ...state,
      pressLockMs: PRESS_LOCK_MS,
      lastOutcome: 'wrong',
      wrongReason,
      feedbackMs: FEEDBACK_MS,
      feedbackText,
      cueSeq,
      lastCue: { seq: cueSeq, cue: 'wrong' },
    };
  }

  const chosen = nearest.ball;
  const cueSeq = state.cueSeq + 1;

  if (state.step === 'T6') {
    const targets = state.targets.map((b) =>
      b.id === chosen.id ? { ...b, caught: true, wasInZone: false } : b,
    );
    return {
      ...state,
      targets,
      pressLockMs: PRESS_LOCK_MS,
      lastOutcome: 'correct',
      wrongReason: null,
      feedbackMs: 0,
      feedbackText: null,
      cueSeq,
      lastCue: { seq: cueSeq, cue: 'correct' },
      tutorialComplete: true,
      step: 'complete',
      phase: 'complete',
    };
  }

  // T4 correct: pop/hide the caught ball, add a second ball, show "מעולה!".
  const targets = state.targets.map((b) =>
    b.id === chosen.id
      ? { ...b, caught: true, respawnInMs: RESPAWN_MS, wasInZone: false }
      : b,
  );
  const secondBall = createBall(
    state.nextBallId,
    normalizeTrackS(TOP_ZONE_S + 0.35 * TRACK_LENGTH),
  );
  secondBall.wasInZone =
    stationDistance(secondBall, state.activeZoneIndex) <= STRICT_ZONE_RADIUS;
  targets.push(secondBall);

  return {
    ...state,
    targets,
    nextBallId: state.nextBallId + 1,
    pressLockMs: PRESS_LOCK_MS,
    lastOutcome: 'correct',
    wrongReason: null,
    feedbackMs: FEEDBACK_MS,
    feedbackText: COPY.common.greatShort,
    tutorialRetryHint: false,
    tutorialCatchPending: true,
    cueSeq,
    lastCue: { seq: cueSeq, cue: 'correct' },
  };
}

function handleTutorialNext(state: RollingState): RollingState {
  if (state.mode !== 'tutorial') return state;

  switch (state.step) {
    case 'T1': {
      const ball = createBall(state.nextBallId, 0);
      return {
        ...state,
        step: 'T2',
        phase: 'paused',
        targets: [ball],
        nextBallId: state.nextBallId + 1,
        pressLockMs: 0,
      };
    }
    case 'T2':
      return {
        ...state,
        step: 'T3',
        phase: 'paused',
      };
    case 'T3': {
      const targets = state.targets.map((b, index) => {
        if (index !== 0) return b;
        const s = normalizeTrackS(TOP_ZONE_S - TUTORIAL_START_OFFSET_PX);
        const point = sampleTrackAt(s);
        return {
          ...b,
          s,
          x: point.x,
          y: point.y,
          caught: false,
          respawnInMs: 0,
          wasInZone: false,
        };
      });
      return {
        ...state,
        targets,
        step: 'T4',
        phase: 'running',
        tutorialRetryHint: false,
        feedbackMs: 0,
        feedbackText: null,
        pressLockMs: 0,
      };
    }
    case 'T5': {
      const targets = state.targets.map((b) => ({
        ...b,
        wasInZone: stationDistance(b, state.activeZoneIndex) <= STRICT_ZONE_RADIUS,
      }));
      return {
        ...state,
        targets,
        step: 'T6',
        phase: 'running',
        feedbackMs: 0,
        feedbackText: null,
        pressLockMs: 0,
      };
    }
    default:
      return state;
  }
}

function input(state: RollingState, action: RollingInput): RollingState {
  if (action.type === 'tutorial-next') {
    if (state.tutorialComplete) return state;
    return handleTutorialNext(state);
  }

  if (action.type !== 'press') return state;
  if (state.tutorialComplete) return state;
  if (state.pressLockMs > 0) return state;

  return state.mode === 'practice'
    ? handlePracticePress(state)
    : handleTutorialPress(state);
}

function isAcceptingInput(state: RollingState): boolean {
  if (state.tutorialComplete) return false;
  if (state.mode === 'tutorial') {
    if (state.step === 'T4') return !state.tutorialCatchPending;
    return state.step === 'T6';
  }
  return true;
}

function canCatchNow(state: RollingState): boolean {
  if (!isAcceptingInput(state) || state.pressLockMs > 0) return false;
  return state.targets.some(
    (ball) =>
      !ball.caught &&
      stationDistance(ball, state.activeZoneIndex) <= STRICT_ZONE_RADIUS,
  );
}

function getGuidance(state: RollingState): string {
  const copy = COPY.games.rolling;
  if (state.mode === 'tutorial') {
    switch (state.step) {
      case 'T1':
        return copy.tutorialT1;
      case 'T2':
        return copy.tutorialT2;
      case 'T3':
        return copy.tutorialT3;
      case 'T4':
        if (state.feedbackMs > 0 && state.feedbackText) return state.feedbackText;
        return state.tutorialRetryHint ? copy.tutorialT4Retry : copy.tutorialT4;
      case 'T5':
        return copy.tutorialT5;
      case 'T6':
        if (state.feedbackMs > 0 && state.feedbackText) return state.feedbackText;
        return copy.tutorialT6;
      case 'complete':
        return COPY.common.greatShort;
      default:
        return copy.tutorialT1;
    }
  }
  if (state.feedbackMs > 0 && state.feedbackText) return state.feedbackText;
  return copy.practiceGuidance;
}

function getSummary(state: RollingState): EngineSummary {
  return {
    score: computeStageScore(state.correct, state.wrong, state.miss),
    avgResponseMs: null,
    correct: state.correct,
    wrong: state.wrong,
    miss: state.miss,
    tutorialComplete: state.tutorialComplete,
  };
}

function getHudState(state: RollingState): EngineHudState {
  return {
    guidanceText: getGuidance(state),
    hearts: null,
    maxHearts: null,
    streak: state.streak,
    isStageClockActive: state.mode === 'practice',
    lastCue: state.lastCue,
  };
}

function toBallSnapshot(
  ball: RollingBall,
  zoneIndex: number,
  isCatchable: boolean,
): RollingBallSnapshot {
  const d = stationDistance(ball, zoneIndex);
  const caught = isCatchable && ball.caught;
  const inZone = !caught && d <= STRICT_ZONE_RADIUS;
  const inOuter = !caught && d > STRICT_ZONE_RADIUS && d <= OUTER_RING_RADIUS;
  return {
    id: ball.id,
    x: ball.x,
    y: ball.y,
    inZone,
    inOuter,
    caught,
    respawnInMs: isCatchable ? ball.respawnInMs : 0,
  };
}

export function getTestSnapshot(state: RollingState): RollingTestSnapshot {
  return {
    mode: state.mode,
    step: state.step,
    phase: state.phase,
    canCatchNow: canCatchNow(state),
    targetColor: state.targetColor,
    colorSwitchesDone: state.colorSwitchesDone,
    zonesSwitchedDone: state.zonesSwitchedDone,
    activeZoneIndex: state.activeZoneIndex,
    targetBalls: state.targets.map((b) => toBallSnapshot(b, state.activeZoneIndex, true)),
    distractorBalls: state.distractors.map((b) =>
      toBallSnapshot(b, state.activeZoneIndex, false),
    ),
    nogoBalls: state.nogoBalls.map((b) =>
      toBallSnapshot(b, state.activeZoneIndex, false),
    ),
    counts: {
      correct: state.correct,
      wrong: state.wrong,
      miss: state.miss,
    },
    lastOutcome: state.lastOutcome,
    wrongReason: state.wrongReason,
  };
}

export const rollingEngine: GameEngine<RollingState, RollingInput, RollingParams> = {
  init: ({ params, mode, seed, durationMs }: EngineContext<RollingParams>) =>
    mode === 'tutorial'
      ? createTutorialState(params, seed, durationMs)
      : createPracticeState(params, seed, durationMs),
  tick,
  input,
  getSummary,
  getHudState,
  getTestSnapshot: (state) => ({ ...getTestSnapshot(state) }),
};
