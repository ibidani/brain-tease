import { describe, expect, it } from 'vitest';
import { getStagesForLevel, type RollingParams } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import {
  DISTRACTOR_BLUE,
  FEEDBACK_MS,
  PRESS_LOCK_MS,
  TARGET_ORANGE,
  TARGET_PALETTE,
  getTestSnapshot,
  rollingEngine,
  type RollingBall,
  type RollingState,
} from './engine';
import {
  OUTER_RING_RADIUS,
  STATIONS,
  STRICT_ZONE_RADIUS,
  TRACK_LENGTH,
  TRACK_SAMPLES,
  sampleTrackAt,
} from './track';

type Level = 'basic' | 'advanced' | 'difficult';

const DURATIONS: Record<Level, number> = {
  basic: 35_000,
  advanced: 40_000,
  difficult: 45_000,
};

function paramsFor(level: Level): RollingParams {
  const stage = getStagesForLevel(level).find((s) => s.id === 'rolling');
  if (!stage) throw new Error(`missing rolling stage for ${level}`);
  return stage.params as RollingParams;
}

function initPractice(level: Level, seed = 11): RollingState {
  return rollingEngine.init({
    params: paramsFor(level),
    mode: 'practice',
    seed,
    durationMs: DURATIONS[level],
  });
}

/** Place a ball at an arc-length offset (px) from station 0 (top, straight segment). */
function placeFromTop(ball: RollingBall, offsetPx: number): RollingBall {
  const topS = STATIONS[0]!.s;
  const s = (((topS + offsetPx) % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH;
  const point = sampleTrackAt(s);
  return { ...ball, s, x: point.x, y: point.y, caught: false, respawnInMs: 0, wasInZone: false };
}

/** Craft an advanced practice state where every ball starts far from the top station. */
function scenario(): RollingState {
  const state = initPractice('advanced', 5);
  return {
    ...state,
    activeZoneIndex: 0,
    targets: state.targets.map((b, i) => placeFromTop(b, 300 + i * 70)),
    distractors: state.distractors.map((b, i) => placeFromTop(b, 260 + i * 70)),
    nogoBalls: state.nogoBalls.map((b, i) => placeFromTop(b, 280 + i * 70)),
  };
}

function press(state: RollingState): RollingState {
  return rollingEngine.input(state, { type: 'press' });
}

describe('rolling track geometry', () => {
  it('is periodic, clockwise, arc-length parametrized and keeps the origin outside stations', () => {
    expect(TRACK_SAMPLES.length).toBeGreaterThanOrEqual(400);
    const expectedLength = 2 * (640 + 130) + 2 * Math.PI * 140;
    expect(TRACK_LENGTH).toBeCloseTo(expectedLength, 5);

    for (const s of [0, 12.5, 320, 777.7, 1500, TRACK_LENGTH - 9]) {
      const a = sampleTrackAt(s);
      const b = sampleTrackAt(s + TRACK_LENGTH);
      const c = sampleTrackAt(s - 2 * TRACK_LENGTH);
      expect(b.x).toBeCloseTo(a.x, 6);
      expect(b.y).toBeCloseTo(a.y, 6);
      expect(c.x).toBeCloseTo(a.x, 6);
      expect(c.y).toBeCloseTo(a.y, 6);
    }

    for (const station of STATIONS) {
      const point = sampleTrackAt(station.s);
      expect(point.x).toBeCloseTo(station.x, 1);
      expect(point.y).toBeCloseTo(station.y, 1);
      // Clockwise: moving forward on the top straight increases x.
      if (station.index === 0) {
        expect(sampleTrackAt(station.s + 20).x).toBeGreaterThan(point.x);
      }
    }

    // Origin sits at the top-left bend, outside every station's strict zone.
    const origin = sampleTrackAt(0);
    expect(origin.x).toBeCloseTo(320, 1);
    expect(origin.y).toBeCloseTo(155, 1);
    for (const station of STATIONS) {
      const d = Math.hypot(origin.x - station.x, origin.y - station.y);
      expect(d).toBeGreaterThan(STRICT_ZONE_RADIUS + OUTER_RING_RADIUS);
    }
  });
});

describe('rollingEngine — practice press resolution', () => {
  it('resolves correct / too-early / distractor / nogo / empty in exact priority order', () => {
    // Correct (nearest strict target beats outer target, distractor and no-go).
    let state = scenario();
    const [, secondTarget] = state.targets;
    state = {
      ...state,
      targets: state.targets.map((b, i) => {
        if (i === 0) return placeFromTop(b, 12); // nearest strict (d ≈ 12)
        if (i === 1) return placeFromTop(b, 46); // strict but farther
        if (i === 2) return placeFromTop(b, 78); // outer ring only
        return placeFromTop(b, 300 + i * 60);
      }),
      distractors: state.distractors.map((b, i) =>
        i === 0 ? placeFromTop(b, 20) : placeFromTop(b, 280 + i * 60),
      ),
      nogoBalls: state.nogoBalls.map((b) => placeFromTop(b, 20)),
    };
    const nearestId = state.targets[0]!.id;
    let next = press(state);
    expect(next.lastOutcome).toBe('correct');
    expect(next.correct).toBe(1);
    expect(next.streak).toBe(1);
    expect(next.lastCue?.cue).toBe('correct');
    expect(next.pressLockMs).toBe(PRESS_LOCK_MS);
    expect(next.targets[0]?.caught).toBe(true);
    expect(next.targets[0]?.respawnInMs).toBe(1000);
    expect(next.targets[1]?.caught).toBe(false);
    expect(secondTarget).toBeDefined();
    expect(nearestId).toBe(state.targets[0]!.id);

    // Correct also beats an outer target when strict target exists.
    state = scenario();
    state = {
      ...state,
      targets: state.targets.map((b, i) =>
        i === 0 ? placeFromTop(b, 30) : placeFromTop(b, 320 + i * 60),
      ),
    };
    expect(press(state).lastOutcome).toBe('correct');

    // Too early: no strict target, one target in outer ring (56 < d ≤ 96).
    state = scenario();
    state = {
      ...state,
      targets: state.targets.map((b, i) =>
        i === 0 ? placeFromTop(b, 78) : placeFromTop(b, 320 + i * 60),
      ),
      distractors: state.distractors.map((b, i) =>
        i === 0 ? placeFromTop(b, 20) : placeFromTop(b, 280 + i * 60),
      ),
      nogoBalls: state.nogoBalls.map((b) => placeFromTop(b, 20)),
    };
    next = press(state);
    expect(next.lastOutcome).toBe('wrong');
    expect(next.wrongReason).toBe('too-early');
    expect(next.wrong).toBe(1);
    expect(next.streak).toBe(0);
    expect(next.lastCue?.cue).toBe('wrong');
    expect(next.feedbackMs).toBe(FEEDBACK_MS);
    expect(next.feedbackText).toBe(COPY.games.rolling.wrongTooEarly);
    expect(rollingEngine.getHudState(next).guidanceText).toBe(
      COPY.games.rolling.wrongTooEarly,
    );
    const afterFeedback = rollingEngine.tick(next, FEEDBACK_MS);
    expect(afterFeedback.feedbackText).toBeNull();
    expect(rollingEngine.getHudState(afterFeedback).guidanceText).toBe(
      COPY.games.rolling.practiceGuidance,
    );

    // Distractor: beats a no-go ball also inside strict zone.
    state = scenario();
    state = {
      ...state,
      targets: state.targets.map((b, i) => placeFromTop(b, 300 + i * 60)),
      distractors: state.distractors.map((b, i) =>
        i === 0 ? placeFromTop(b, 25) : placeFromTop(b, 280 + i * 60),
      ),
      nogoBalls: state.nogoBalls.map((b) => placeFromTop(b, 20)),
    };
    next = press(state);
    expect(next.lastOutcome).toBe('wrong');
    expect(next.wrongReason).toBe('distractor');
    expect(next.feedbackText).toBe(COPY.games.rolling.wrongDistractor);

    // No-go anywhere within strict/outer ring (d ≤ 96); outer distractor ignored.
    state = scenario();
    state = {
      ...state,
      targets: state.targets.map((b, i) => placeFromTop(b, 300 + i * 60)),
      distractors: state.distractors.map((b, i) =>
        i === 0 ? placeFromTop(b, 80) : placeFromTop(b, 280 + i * 60),
      ),
      nogoBalls: state.nogoBalls.map((b) => placeFromTop(b, 80)),
    };
    next = press(state);
    expect(next.lastOutcome).toBe('wrong');
    expect(next.wrongReason).toBe('nogo');
    expect(next.feedbackText).toBe(COPY.games.rolling.wrongNogo);

    // Empty: everything is outside the outer ring.
    state = scenario();
    next = press(state);
    expect(next.lastOutcome).toBe('wrong');
    expect(next.wrongReason).toBe('empty');
    expect(next.feedbackText).toBe(COPY.games.rolling.wrongEmpty);

    // No-go just inside the strict radius still counts as no-go.
    state = scenario();
    state = {
      ...state,
      targets: state.targets.map((b, i) => placeFromTop(b, 300 + i * 60)),
      distractors: state.distractors.map((b, i) => placeFromTop(b, 80 + i * 50)),
      nogoBalls: state.nogoBalls.map((b) => placeFromTop(b, 30)),
    };
    next = press(state);
    expect(next.wrongReason).toBe('nogo');
  });

  it('enforces the 200ms press lock and respawns a caught ball at s=0 after 1000ms', () => {
    let state = initPractice('basic', 21);
    state = {
      ...state,
      activeZoneIndex: 0,
      targets: [
        placeFromTop(state.targets[0]!, 0),
        placeFromTop(state.targets[1]!, -30),
        placeFromTop(state.targets[2]!, 320),
        placeFromTop(state.targets[3]!, 390),
      ],
    };
    const firstId = state.targets[0]!.id;
    let next = press(state);
    expect(next.correct).toBe(1);
    expect(next.pressLockMs).toBe(PRESS_LOCK_MS);

    // Double press in the same tick only counts once.
    const locked = press(next);
    expect(locked).toBe(next);
    expect(locked.correct).toBe(1);

    // Still locked after 199ms.
    next = rollingEngine.tick(next, PRESS_LOCK_MS - 1);
    expect(next.pressLockMs).toBe(1);
    expect(press(next)).toBe(next);

    // Unlocked after the remaining 1ms: second target (now inside zone) is catchable.
    next = rollingEngine.tick(next, 1);
    expect(next.pressLockMs).toBe(0);
    next = press(next);
    expect(next.correct).toBe(2);
    expect(next.targets[1]?.caught).toBe(true);

    // Caught ball stays hidden for 1000ms, then re-enters at s=0 (fresh pass).
    let respawnState = initPractice('basic', 22);
    respawnState = {
      ...respawnState,
      activeZoneIndex: 0,
      targets: [placeFromTop(respawnState.targets[0]!, 0)],
    };
    respawnState = press(respawnState);
    const caughtId = respawnState.targets[0]!.id;
    expect(caughtId).toBe(firstId);
    respawnState = rollingEngine.tick(respawnState, 500);
    expect(respawnState.targets[0]?.caught).toBe(true);
    expect(respawnState.targets[0]?.respawnInMs).toBe(500);
    // Pressing while caught (lock expired) cannot double-score it.
    const emptyPress = press(respawnState);
    expect(emptyPress.correct).toBe(1);
    expect(emptyPress.lastOutcome).toBe('wrong');
    expect(emptyPress.wrongReason).toBe('empty');

    respawnState = rollingEngine.tick(respawnState, 500);
    expect(respawnState.targets[0]?.caught).toBe(false);
    expect(respawnState.targets[0]?.respawnInMs).toBe(0);
    expect(respawnState.targets[0]?.s).toBe(0);
  });

  it('counts a miss exactly once per pass when an uncaught target exits the strict zone', () => {
    let state = initPractice('basic', 31);
    state = {
      ...state,
      activeZoneIndex: 0,
      targets: [placeFromTop(state.targets[0]!, -80)],
    };
    // Advance past zone entry (t≈133ms) into the zone.
    state = rollingEngine.tick(state, 400);
    expect(state.miss).toBe(0);
    expect(getTestSnapshot(state).canCatchNow).toBe(true);
    expect(state.targets[0]?.wasInZone).toBe(true);

    state = rollingEngine.tick(state, 200);
    expect(getTestSnapshot(state).targetBalls[0]?.inZone).toBe(true);
    expect(state.miss).toBe(0);

    // Exit at t≈756ms → exactly one miss for the pass.
    state = rollingEngine.tick(state, 400);
    expect(state.miss).toBe(1);
    expect(state.streak).toBe(0);
    expect(state.lastOutcome).toBe('miss');
    expect(state.wrongReason).toBeNull();
    expect(state.lastCue?.cue).toBe('miss');
    expect(state.missIndicatorMs).toBeGreaterThan(0);
    expect(getTestSnapshot(state).counts).toEqual({ correct: 0, wrong: 0, miss: 1 });

    // Further ticks do not re-count the same pass.
    state = rollingEngine.tick(state, 1500);
    expect(state.miss).toBe(1);
    expect(rollingEngine.getSummary(state)).toMatchObject({
      score: 0,
      avgResponseMs: null,
      correct: 0,
      wrong: 0,
      miss: 1,
    });
  });
});

describe('rollingEngine — practice schedules and growth', () => {
  it('switches zones and colors at evenly spaced times, never repeating, never blue, basic stays orange', () => {
    for (const level of ['advanced', 'difficult'] as const) {
      const params = paramsFor(level);
      const duration = DURATIONS[level];
      let state = initPractice(level, 101);
      const initialColor = state.targetColor;
      expect(TARGET_PALETTE).toContain(initialColor as (typeof TARGET_PALETTE)[number]);
      expect(initialColor).not.toBe(TARGET_ORANGE);
      expect(initialColor).not.toBe(DISTRACTOR_BLUE);

      const zoneChanges: { index: number; at: number }[] = [];
      const colorChanges: { color: string; at: number }[] = [];
      let prevZonesDone = state.zonesSwitchedDone;
      let prevColorsDone = state.colorSwitchesDone;
      let prevZone = state.activeZoneIndex;
      let prevColor = state.targetColor;
      let elapsedBefore = 0;

      while (state.elapsedMs < duration - 1e-6) {
        const step = 25;
        const before = state;
        state = rollingEngine.tick(state, step);
        elapsedBefore = before.elapsedMs;
        if (state.zonesSwitchedDone > prevZonesDone) {
          expect(state.zonesSwitchedDone).toBe(prevZonesDone + 1);
          expect(state.activeZoneIndex).not.toBe(prevZone);
          expect(state.zonePulseMs).toBeGreaterThan(0);
          zoneChanges.push({ index: state.activeZoneIndex, at: state.elapsedMs });
          prevZonesDone = state.zonesSwitchedDone;
          prevZone = state.activeZoneIndex;
        }
        if (state.colorSwitchesDone > prevColorsDone) {
          expect(state.colorSwitchesDone).toBe(prevColorsDone + 1);
          expect(state.targetColor).not.toBe(prevColor);
          expect(state.targetColor).not.toBe(DISTRACTOR_BLUE);
          expect(state.colorFadeMs).toBeGreaterThan(0);
          colorChanges.push({ color: state.targetColor, at: state.elapsedMs });
          prevColorsDone = state.colorSwitchesDone;
          prevColor = state.targetColor;
        }
        expect(elapsedBefore).toBeLessThan(state.elapsedMs + 1);
      }

      expect(state.zonesSwitchedDone).toBe(params.zoneSwitches);
      expect(zoneChanges).toHaveLength(params.zoneSwitches);
      expect(state.colorSwitchesDone).toBe(params.colorSwitches);
      expect(colorChanges).toHaveLength(params.colorSwitches);

      zoneChanges.forEach((change, i) => {
        const expectedAt = ((i + 1) * duration) / (params.zoneSwitches + 1);
        expect(Math.abs(change.at - expectedAt)).toBeLessThanOrEqual(25);
      });
      colorChanges.forEach((change, i) => {
        const expectedAt = ((i + 1) * duration) / (params.colorSwitches + 1);
        expect(Math.abs(change.at - expectedAt)).toBeLessThanOrEqual(25);
      });

      // Final color remains valid and stable after the last switch.
      expect(state.targetColor).not.toBe(DISTRACTOR_BLUE);
      expect(state.targetColor).not.toBe(TARGET_ORANGE);
      expect(state.showFireworks).toBe(true);
    }

    // Basic: no switches at all, always orange, no fireworks.
    let basic = initPractice('basic', 101);
    expect(basic.targetColor).toBe(TARGET_ORANGE);
    basic = rollingEngine.tick(basic, DURATIONS.basic);
    expect(basic.zonesSwitchedDone).toBe(0);
    expect(basic.colorSwitchesDone).toBe(0);
    expect(basic.targetColor).toBe(TARGET_ORANGE);
    expect(basic.showFireworks).toBe(false);
    expect(basic.activeFirework).toBeNull();
  });

  it('does not emit a spurious miss when the active station switches', () => {
    let state = initPractice('advanced', 55);
    const params = state.params;
    const firstSwitchAt = DURATIONS.advanced / (params.zoneSwitches + 1);
    state = {
      ...state,
      elapsedMs: firstSwitchAt - 10,
      activeZoneIndex: 0,
      zonesSwitchedDone: 0,
      zoneSchedule: [1, ...state.zoneSchedule.slice(1)],
      pressLockMs: 0,
      targets: state.targets.map((b, i) =>
        i === 0
          ? { ...placeFromTop(b, 0), wasInZone: true }
          : placeFromTop(b, 400 + i * 50),
      ),
      distractors: state.distractors.map((b, i) => placeFromTop(b, 350 + i * 60)),
      nogoBalls: state.nogoBalls.map((b, i) => placeFromTop(b, 380 + i * 60)),
    };
    state = rollingEngine.tick(state, 30);
    expect(state.zonesSwitchedDone).toBe(1);
    expect(state.activeZoneIndex).toBe(1);
    expect(state.miss).toBe(0);
    expect(state.zonePulseMs).toBeGreaterThan(300);
    expect(state.zonePulseMs).toBeLessThanOrEqual(350);
  });

  it('adds one target every 4 consecutive catches, keeps new targets ≥12% from the zone, and caps at maxTargets', () => {
    let state = initPractice('basic', 77);
    state = {
      ...state,
      activeZoneIndex: 0,
      targets: state.targets.slice(0, 1),
    };
    const zoneS = STATIONS[0]!.s;

    for (let catchIndex = 0; catchIndex < 28; catchIndex += 1) {
      state = {
        ...state,
        activeZoneIndex: 0,
        pressLockMs: 0,
        feedbackMs: 0,
        feedbackText: null,
        targets: state.targets.map((b, i) =>
          i === 0
            ? { ...placeFromTop(b, 0), wasInZone: false }
            : { ...placeFromTop(b, -700 - i * 50), wasInZone: false },
        ),
      };
      const beforeCount = state.targets.length;
      state = press(state);
      expect(state.lastOutcome).toBe('correct');
      const expectedCount = (catchIndex + 1) % 4 === 0 ? Math.min(beforeCount + 1, state.params.maxTargets) : beforeCount;
      expect(state.targets.length).toBe(expectedCount);
      if (state.targets.length > beforeCount) {
        const added = state.targets[state.targets.length - 1]!;
        const diff = Math.abs(added.s - zoneS);
        const circular = Math.min(diff, TRACK_LENGTH - diff);
        expect(circular / TRACK_LENGTH).toBeGreaterThanOrEqual(0.12 - 1e-6);
        expect(getTestSnapshot(state).targetBalls[getTestSnapshot(state).targetBalls.length - 1]?.inZone).toBe(false);
      }
    }
    expect(state.targets.length).toBe(paramsFor('basic').maxTargets);
  });
});

describe('rollingEngine — fixed tutorial', () => {
  it('walks T1 → T2 → T3 → T4 catch → T5 → T6 catch → tutorialComplete with stage score untouched', () => {
    let state = rollingEngine.init({
      params: paramsFor('difficult'),
      mode: 'tutorial',
      seed: 1234,
      durationMs: 45_000,
    });

    const hud0 = rollingEngine.getHudState(state);
    expect(hud0.isStageClockActive).toBe(false);
    expect(hud0.hearts).toBeNull();
    expect(hud0.maxHearts).toBeNull();
    expect(hud0.guidanceText).toBe(COPY.games.rolling.tutorialT1);
    expect(state.targetColor).toBe(TARGET_ORANGE);
    expect(state.activeZoneIndex).toBe(0);
    expect(state.distractors).toHaveLength(0);
    expect(state.nogoBalls).toHaveLength(0);

    let snap = getTestSnapshot(state);
    expect(snap).toMatchObject({
      mode: 'tutorial',
      step: 'T1',
      phase: 'modal',
      canCatchNow: false,
      targetColor: TARGET_ORANGE,
      activeZoneIndex: 0,
      counts: { correct: 0, wrong: 0, miss: 0 },
      lastOutcome: null,
    });
    expect(snap.targetBalls).toHaveLength(0);
    expect(snap.targetBalls[0]).toBeUndefined();
    expect(snap.distractorBalls).toHaveLength(0);
    expect(snap.nogoBalls).toHaveLength(0);

    // Presses are ignored while modal / paused.
    expect(press(state)).toBe(state);
    state = rollingEngine.input(state, { type: 'tutorial-next' });
    expect(getTestSnapshot(state)).toMatchObject({ step: 'T2', phase: 'paused' });
    expect(state.targets).toHaveLength(1);
    expect(rollingEngine.getHudState(state).guidanceText).toBe(COPY.games.rolling.tutorialT2);
    expect(press(state)).toBe(state);

    state = rollingEngine.input(state, { type: 'tutorial-next' });
    expect(getTestSnapshot(state)).toMatchObject({ step: 'T3', phase: 'paused' });
    expect(rollingEngine.getHudState(state).guidanceText).toBe(COPY.games.rolling.tutorialT3);
    expect(press(state)).toBe(state);

    state = rollingEngine.input(state, { type: 'tutorial-next' });
    expect(getTestSnapshot(state)).toMatchObject({ step: 'T4', phase: 'running' });
    expect(rollingEngine.getHudState(state).guidanceText).toBe(COPY.games.rolling.tutorialT4);
    // Ball starts before the top zone (strictly outside it).
    expect(getTestSnapshot(state).canCatchNow).toBe(false);

    // Advance in small slices until the ball enters the strict zone.
    let guard = 0;
    while (!getTestSnapshot(state).canCatchNow && guard < 400) {
      state = rollingEngine.tick(state, 25);
      guard += 1;
    }
    expect(getTestSnapshot(state).canCatchNow).toBe(true);

    // Catch in T4 → greatShort + second ball added (still T4 pending feedback).
    state = press(state);
    expect(state.lastOutcome).toBe('correct');
    expect(state.lastCue?.cue).toBe('correct');
    expect(state.feedbackMs).toBe(FEEDBACK_MS);
    expect(state.feedbackText).toBe(COPY.common.greatShort);
    expect(rollingEngine.getHudState(state).guidanceText).toBe(COPY.common.greatShort);
    expect(state.targets).toHaveLength(2);
    expect(getTestSnapshot(state).counts).toEqual({ correct: 0, wrong: 0, miss: 0 });
    // Pressing during pending feedback does nothing.
    expect(press(state)).toBe(state);

    // After 900ms feedback → T5 paused with both balls visible.
    state = rollingEngine.tick(state, FEEDBACK_MS - 25);
    expect(getTestSnapshot(state).step).toBe('T4');
    state = rollingEngine.tick(state, 25);
    snap = getTestSnapshot(state);
    expect(snap).toMatchObject({ step: 'T5', phase: 'paused', lastOutcome: 'correct' });
    expect(snap.targetBalls).toHaveLength(2);
    expect(snap.targetBalls.every((b) => !b.caught)).toBe(true);
    expect(state.feedbackText).toBeNull();
    expect(rollingEngine.getHudState(state).guidanceText).toBe(COPY.games.rolling.tutorialT5);
    const beforePausedTick = state;
    expect(rollingEngine.tick(state, 1000)).toBe(beforePausedTick);
    expect(press(state)).toBe(state);

    state = rollingEngine.input(state, { type: 'tutorial-next' });
    expect(getTestSnapshot(state)).toMatchObject({ step: 'T6', phase: 'running' });
    expect(rollingEngine.getHudState(state).guidanceText).toBe(COPY.games.rolling.tutorialT6);

    guard = 0;
    while (!getTestSnapshot(state).canCatchNow && guard < 600) {
      // Avoid wrong/empty presses during the wait; just advance time.
      state = rollingEngine.tick(state, 25);
      guard += 1;
    }
    expect(getTestSnapshot(state).canCatchNow).toBe(true);

    state = press(state);
    expect(state.tutorialComplete).toBe(true);
    expect(getTestSnapshot(state)).toMatchObject({
      mode: 'tutorial',
      step: 'complete',
      phase: 'complete',
      canCatchNow: false,
      lastOutcome: 'correct',
    });
    expect(getTestSnapshot(state).counts).toEqual({ correct: 0, wrong: 0, miss: 0 });
    expect(rollingEngine.getSummary(state)).toEqual({
      score: 0,
      avgResponseMs: null,
      correct: 0,
      wrong: 0,
      miss: 0,
      tutorialComplete: true,
    });
    expect(rollingEngine.getHudState(state).isStageClockActive).toBe(false);
    expect(rollingEngine.getTestSnapshot?.(state)).toBeDefined();
  });

  it('teleports T4 back 25% of the loop in front of the zone on an uncatch return with no penalty', () => {
    let state = rollingEngine.init({
      params: paramsFor('basic'),
      mode: 'tutorial',
      seed: 99,
      durationMs: 35_000,
    });
    state = rollingEngine.input(state, { type: 'tutorial-next' });
    state = rollingEngine.input(state, { type: 'tutorial-next' });
    state = rollingEngine.input(state, { type: 'tutorial-next' });
    expect(getTestSnapshot(state).step).toBe('T4');

    state = rollingEngine.tick(state, 2000);
    expect(getTestSnapshot(state).step).toBe('T4');
    expect(state.tutorialRetryHint).toBe(true);
    expect(state.miss).toBe(0);
    expect(state.wrong).toBe(0);
    expect(getTestSnapshot(state).counts).toEqual({ correct: 0, wrong: 0, miss: 0 });
    expect(rollingEngine.getHudState(state).guidanceText).toBe(
      COPY.games.rolling.tutorialT4Retry,
    );
    // Ball is now well before the zone again (not inside it).
    const ball = state.targets[0]!;
    const top = STATIONS[0]!;
    expect(Math.hypot(ball.x - top.x, ball.y - top.y)).toBeGreaterThan(
      STRICT_ZONE_RADIUS + OUTER_RING_RADIUS,
    );

    // Empty press during T4 shows corrective hint but does not score.
    state = rollingEngine.input(state, { type: 'press' });
    expect(state.wrong).toBe(0);
    expect(state.wrongReason).toBe('empty');
    expect(state.feedbackText).toBe(COPY.games.rolling.wrongEmpty);
    expect(getTestSnapshot(state).lastOutcome).toBe('wrong');
  });
});
