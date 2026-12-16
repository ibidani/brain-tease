import { describe, expect, it } from 'vitest';
import { getStagesForLevel, type BusFacesParams } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import { FACE_SPECS, getFaceSpec } from './faces';
import {
  WORLD_WIDTH,
  busFacesEngine,
  computeBusWidth,
  computeCrossingMs,
  getBusSpeedPxPerSec,
  getTestSnapshot,
  seatWorldX,
  type BusFacesState,
} from './engine';

const LEVELS = ['basic', 'advanced', 'difficult'] as const;
type Level = (typeof LEVELS)[number];

function paramsFor(level: Level): BusFacesParams {
  const stage = getStagesForLevel(level)[4];
  if (!stage) throw new Error('missing frequent-passenger stage');
  return stage.params as BusFacesParams;
}

function initPractice(level: Level, seed: number): BusFacesState {
  return busFacesEngine.init({
    params: paramsFor(level),
    mode: 'practice',
    seed,
    durationMs: 35_000,
  });
}

function confirm(state: BusFacesState): BusFacesState {
  return busFacesEngine.input(state, { type: 'confirm-remember' });
}

function tickUntil(
  state: BusFacesState,
  predicate: (state: BusFacesState) => boolean,
  maxMs = 30_000,
  stepMs = 25,
): BusFacesState {
  let current = state;
  let elapsed = 0;
  while (!predicate(current) && elapsed < maxMs) {
    current = busFacesEngine.tick(current, stepMs);
    elapsed += stepMs;
  }
  return current;
}

describe('busFaces faces table', () => {
  it('provides 64 unique deterministic faces with Hebrew labels and variants data', () => {
    expect(FACE_SPECS).toHaveLength(64);
    const ids = FACE_SPECS.map((spec) => spec.id);
    expect(ids).toEqual(
      Array.from({ length: 64 }, (_, index) => `f${String(index + 1).padStart(2, '0')}`),
    );
    expect(new Set(ids).size).toBe(64);
    expect(
      FACE_SPECS.every(
        (spec, index) =>
          spec.num === index + 1 &&
          spec.label === COPY.games.busFaces.faceAria(index + 1) &&
          spec.label === `דמות ${index + 1}`,
      ),
    ).toBe(true);

    const signatures = FACE_SPECS.map((spec) =>
      [
        spec.skin,
        spec.faceShape,
        spec.hairStyle,
        spec.hairColor,
        spec.browStyle,
        spec.eyeStyle,
        spec.glasses,
        spec.facialHair,
        spec.expression,
        spec.accessory,
        spec.shirtColor,
      ].join('|'),
    );
    expect(new Set(signatures).size).toBe(64);
    expect(new Set(FACE_SPECS.map((spec) => spec.hairStyle)).size).toBeGreaterThanOrEqual(10);
    expect(new Set(FACE_SPECS.map((spec) => spec.faceShape)).size).toBe(6);
    expect(new Set(FACE_SPECS.map((spec) => spec.glasses)).size).toBeGreaterThanOrEqual(5);
    expect(getFaceSpec('f23')).toEqual(FACE_SPECS[22]);
    expect(getFaceSpec('missing')).toBeUndefined();
  });
});

describe('busFacesEngine — practice', () => {
  it('picks unique targets and disjoint distractors and rotates the target pool deterministically', () => {
    const params = paramsFor('difficult');

    const run = (seed: number) => {
      let state = initPractice('difficult', seed);
      const seenTargets: string[] = [];

      for (let stepIndex = 0; stepIndex < 21; stepIndex += 1) {
        expect(state.phase).toBe('remember');
        expect(state.step).toBe(stepIndex + 1);
        expect(state.targets).toHaveLength(params.targets);
        expect(new Set(state.targets).size).toBe(params.targets);
        seenTargets.push(...state.targets);

        state = confirm(state);
        expect(state.phase).toBe('bus');
        expect(state.passengers).toHaveLength(params.targets + params.distractors);
        const faceIds = state.passengers.map((passenger) => passenger.faceId);
        expect(new Set(faceIds).size).toBe(params.targets + params.distractors);
        expect(state.passengers.map((passenger) => passenger.seatIndex)).toEqual(
          Array.from({ length: params.targets + params.distractors }, (_, i) => i + 1),
        );

        const targetIds = state.passengers
          .filter((passenger) => passenger.isTarget)
          .map((passenger) => passenger.faceId)
          .sort();
        expect(targetIds).toEqual([...state.targets].sort());

        const distractors = state.passengers.filter((passenger) => !passenger.isTarget);
        expect(distractors).toHaveLength(params.distractors);
        for (const distractor of distractors) {
          expect(state.targets).not.toContain(distractor.faceId);
        }

        state = tickUntil(state, (s) => s.phase === 'remember', 30_000, 50);
      }

      return seenTargets;
    };

    const first = run(123);
    // 21 steps × 3 targets = 63 distinct faces before the bag cycles.
    expect(new Set(first).size).toBe(63);
    expect(run(123)).toEqual(first);
    expect(run(456)).not.toEqual(first);

    const busA = confirm(initPractice('advanced', 99));
    const busB = confirm(initPractice('advanced', 99));
    expect(busA.passengers).toEqual(busB.passengers);
  });

  it('uses exact bus geometry, cycles passenger variants every 500ms, and gates the stage clock', () => {
    const params = paramsFor('basic');
    let state = initPractice('basic', 7);

    expect(state.phase).toBe('remember');
    expect(busFacesEngine.getHudState(state)).toMatchObject({
      guidanceText: COPY.games.busFaces.rememberTitle,
      hearts: 3,
      maxHearts: 3,
      isStageClockActive: false,
    });

    state = confirm(state);
    expect(state.phase).toBe('bus');
    const hudBus = busFacesEngine.getHudState(state);
    expect(hudBus.isStageClockActive).toBe(true);
    expect(hudBus.guidanceText).toBe(COPY.games.busFaces.busGuidance);

    const snap0 = getTestSnapshot(state);
    expect(snap0.busX).toBe(WORLD_WIDTH);
    expect(snap0.busWidth).toBe(computeBusWidth(params.targets + params.distractors));
    expect(snap0.crossingMsRemaining).toBe(computeCrossingMs(4, params.busSpeedPxPerSec));
    expect(snap0.passengers[0]?.worldX).toBe(seatWorldX(WORLD_WIDTH, 1));
    expect(snap0.visibleSeats).toEqual([]);
    expect(snap0.passengers.every((passenger) => passenger.variant === 0)).toBe(true);

    state = busFacesEngine.tick(state, 500);
    expect(getTestSnapshot(state).passengers[0]?.variant).toBe(1);
    expect(getTestSnapshot(state).crossingMsRemaining).toBeLessThan(snap0.crossingMsRemaining);
    state = busFacesEngine.tick(state, 500);
    expect(getTestSnapshot(state).passengers[0]?.variant).toBe(2);
    state = busFacesEngine.tick(state, 500);
    expect(getTestSnapshot(state).passengers[0]?.variant).toBe(0);
    expect(getTestSnapshot(state).busX).toBeCloseTo(1280 - 260 * 1.5, 5);

    state = tickUntil(state, (s) => getTestSnapshot(s).visibleTargets.length > 0, 20_000, 20);
    const targetSeat = getTestSnapshot(state).visibleTargets[0];
    expect(targetSeat).toBeDefined();

    const clicked = busFacesEngine.input(state, {
      type: 'click-seat',
      seatIndex: targetSeat ?? 1,
    });
    expect(clicked.phase).toBe('found-all');
    expect(clicked.found).toBe(1);
    expect(clicked.streak).toBe(1);
    expect(clicked.lastCue?.cue).toBe('correct');
    expect(busFacesEngine.getHudState(clicked).isStageClockActive).toBe(false);
    expect(busFacesEngine.getHudState(clicked).guidanceText).toBe(COPY.common.correctShort);

    const frozenBusX = clicked.busX;
    const inFoundAll = busFacesEngine.tick(clicked, 499);
    expect(inFoundAll.phase).toBe('found-all');
    expect(inFoundAll.phaseRemainingMs).toBe(1);
    expect(inFoundAll.busX).toBe(frozenBusX);

    const inResultPause = busFacesEngine.tick(inFoundAll, 1);
    expect(inResultPause.phase).toBe('result-pause');
    expect(inResultPause.phaseRemainingMs).toBe(700);
    expect(busFacesEngine.getHudState(inResultPause).isStageClockActive).toBe(false);

    const stillPaused = busFacesEngine.tick(inResultPause, 699);
    expect(stillPaused.phase).toBe('result-pause');
    expect(stillPaused.phaseRemainingMs).toBe(1);

    const nextRemember = busFacesEngine.tick(stillPaused, 1);
    expect(nextRemember.phase).toBe('remember');
    expect(nextRemember.step).toBe(2);
    expect(nextRemember.hearts).toBe(3);
    expect(busFacesEngine.getHudState(nextRemember).isStageClockActive).toBe(false);
    expect(busFacesEngine.getSummary(nextRemember)).toMatchObject({
      score: 100,
      correct: 1,
      wrong: 0,
      miss: 0,
      tutorialComplete: false,
    });
    expect(busFacesEngine.getSummary(nextRemember).avgResponseMs).not.toBeNull();
  });

  it('handles distractor clicks, left-exit misses once, elimination, and bus-exit step advance', () => {
    let state = confirm(initPractice('advanced', 11));

    state = tickUntil(
      state,
      (s) => {
        const snapshot = getTestSnapshot(s);
        return (
          snapshot.visibleTargets.length > 0 &&
          snapshot.passengers.some((passenger) => !passenger.isTarget && passenger.visible)
        );
      },
      20_000,
      20,
    );

    const snapshot = getTestSnapshot(state);
    const visibleTarget = snapshot.passengers.find(
      (passenger) => passenger.isTarget && passenger.visible,
    );
    const visibleDistractor = snapshot.passengers.find(
      (passenger) => !passenger.isTarget && passenger.visible,
    );
    expect(visibleTarget).toBeDefined();
    expect(visibleDistractor).toBeDefined();

    const wrongClick = busFacesEngine.input(state, {
      type: 'click-seat',
      seatIndex: visibleDistractor?.seatIndex ?? 1,
    });
    expect(wrongClick.phase).toBe('bus');
    expect(wrongClick.wrong).toBe(1);
    expect(wrongClick.hearts).toBe(2);
    expect(wrongClick.found).toBe(0);
    expect(wrongClick.streak).toBe(0);
    expect(wrongClick.lastCue?.cue).toBe('wrong');
    expect(busFacesEngine.getHudState(wrongClick).guidanceText).toBe(
      COPY.games.busFaces.wrongDistractor,
    );

    const targetSeat = visibleTarget?.seatIndex ?? 1;
    const clickTarget = busFacesEngine.input(wrongClick, {
      type: 'click-seat',
      seatIndex: targetSeat,
    });
    expect(clickTarget.phase).toBe('bus');
    expect(clickTarget.found).toBe(1);
    expect(clickTarget.streak).toBe(1);
    expect(clickTarget.lastCue?.cue).toBe('correct');

    const duplicateClick = busFacesEngine.input(clickTarget, {
      type: 'click-seat',
      seatIndex: targetSeat,
    });
    expect(duplicateClick).toBe(clickTarget);

    const secondTargetSeat =
      clickTarget.passengers.find(
        (passenger) => passenger.isTarget && passenger.seatIndex !== targetSeat,
      )?.seatIndex ?? 1;

    const afterMiss = tickUntil(
      clickTarget,
      (s) => s.passengers.find((p) => p.seatIndex === secondTargetSeat)?.missed === true,
      20_000,
      20,
    );
    expect(afterMiss.missed).toBe(1);
    expect(afterMiss.hearts).toBe(1);
    expect(afterMiss.streak).toBe(0);
    expect(afterMiss.lastCue?.cue).toBe('miss');
    expect(
      afterMiss.passengers.find((p) => p.seatIndex === secondTargetSeat)?.missed,
    ).toBe(true);

    const afterExtraTick = busFacesEngine.tick(afterMiss, 300);
    expect(afterExtraTick.missed).toBe(1);

    const resultPause = tickUntil(afterExtraTick, (s) => s.phase === 'result-pause', 20_000, 20);
    expect(resultPause.phase).toBe('result-pause');
    expect(resultPause.lastOutcome).toBe('exit');
    expect(resultPause.missed).toBe(1);
    expect(resultPause.hearts).toBe(1);

    const nextStep = busFacesEngine.tick(resultPause, 700);
    expect(nextStep.phase).toBe('remember');
    expect(nextStep.step).toBe(2);
    expect(nextStep.hearts).toBe(3);
    expect(busFacesEngine.getSummary(nextStep)).toMatchObject({
      score: 33.33,
      correct: 1,
      wrong: 1,
      miss: 1,
      tutorialComplete: false,
    });

    // Wrong-click elimination on a fresh step counts remaining unfound targets as missed.
    let elim = confirm(initPractice('basic', 5));
    elim = tickUntil(
      elim,
      (s) =>
        getTestSnapshot(s).passengers.some(
          (passenger) => !passenger.isTarget && passenger.visible,
        ),
      20_000,
      20,
    );
    const distractorSeat =
      getTestSnapshot(elim).passengers.find(
        (passenger) => !passenger.isTarget && passenger.visible,
      )?.seatIndex ?? 1;

    elim = busFacesEngine.input(elim, { type: 'click-seat', seatIndex: distractorSeat });
    expect(elim.hearts).toBe(2);
    elim = busFacesEngine.input(elim, { type: 'click-seat', seatIndex: distractorSeat });
    expect(elim.hearts).toBe(1);
    elim = busFacesEngine.input(elim, { type: 'click-seat', seatIndex: distractorSeat });
    expect(elim.hearts).toBe(0);
    expect(elim.phase).toBe('result-pause');
    expect(elim.lastOutcome).toBe('no-lives');
    expect(elim.missed).toBe(1);
    expect(elim.passengers.find((passenger) => passenger.isTarget)?.missed).toBe(true);
    expect(busFacesEngine.getHudState(elim).isStageClockActive).toBe(false);
    expect(busFacesEngine.getSummary(elim)).toMatchObject({
      score: 0,
      correct: 0,
      wrong: 3,
      miss: 1,
    });

    const resetStep = busFacesEngine.tick(elim, 700);
    expect(resetStep.phase).toBe('remember');
    expect(resetStep.step).toBe(2);
    expect(resetStep.hearts).toBe(3);
  });

  it('stage cutoff at timer 0 ignores unclicked targets still on screen', () => {
    let state = confirm(initPractice('advanced', 21));
    state = tickUntil(
      state,
      (s) => getTestSnapshot(s).visibleTargets.length === 2,
      20_000,
      20,
    );
    const visibleTargets = getTestSnapshot(state).visibleTargets;
    expect(visibleTargets).toHaveLength(2);

    state = busFacesEngine.input(state, {
      type: 'click-seat',
      seatIndex: visibleTargets[0] ?? 1,
    });
    expect(state.found).toBe(1);
    expect(state.phase).toBe('bus');
    expect(state.missed).toBe(0);
    expect(getTestSnapshot(state).visibleTargets).toHaveLength(1);

    const summary = busFacesEngine.getSummary(state);
    expect(summary).toMatchObject({
      score: 100,
      correct: 1,
      wrong: 0,
      miss: 0,
      tutorialComplete: false,
    });
    expect(summary.avgResponseMs).toBeGreaterThan(0);
  });

  it('ignores seat selection for invisible, missing, or out-of-range seats', () => {
    let state = confirm(initPractice('basic', 3));
    expect(getTestSnapshot(state).visibleSeats).toEqual([]);
    expect(busFacesEngine.input(state, { type: 'click-seat', seatIndex: 1 })).toBe(state);
    expect(busFacesEngine.input(state, { type: 'click-seat', seatIndex: 4 })).toBe(state);
    expect(busFacesEngine.input(state, { type: 'click-seat', seatIndex: 0 })).toBe(state);

    state = tickUntil(
      state,
      (s) => getTestSnapshot(s).visibleSeats.includes(1),
      20_000,
      20,
    );
    const snapshot = getTestSnapshot(state);
    expect(snapshot.visibleSeats).toContain(1);
    expect(snapshot.visibleSeats).not.toContain(4);
    expect(busFacesEngine.input(state, { type: 'click-seat', seatIndex: 4 })).toBe(state);
    expect(busFacesEngine.input(state, { type: 'click-seat', seatIndex: 1 })).not.toBe(state);
  });
});

describe('busFacesEngine — fixed scripted tutorial', () => {
  it('steps through intro1 → intro2 → round 1 (wrong feedback, retry) → round 2 → tutorialComplete', () => {
    const params = paramsFor('difficult');
    let state = busFacesEngine.init({
      params,
      mode: 'tutorial',
      seed: 123,
      durationMs: 45_000,
    });

    expect(state.phase).toBe('intro1');
    expect(getTestSnapshot(state)).toMatchObject({
      mode: 'tutorial',
      step: 0,
      phase: 'intro1',
      targets: [],
      hearts: 3,
      visibleSeats: [],
    });
    expect(busFacesEngine.getHudState(state)).toMatchObject({
      hearts: 3,
      maxHearts: 3,
      isStageClockActive: false,
      guidanceText: COPY.games.busFaces.tutorialIntro1,
    });
    expect(busFacesEngine.input(state, { type: 'confirm-remember' })).toBe(state);
    expect(busFacesEngine.input(state, { type: 'click-seat', seatIndex: 1 })).toBe(state);

    state = busFacesEngine.input(state, { type: 'tutorial-continue' });
    expect(state.phase).toBe('intro2');
    expect(busFacesEngine.getHudState(state).guidanceText).toBe(
      COPY.games.busFaces.tutorialIntro2,
    );
    expect(busFacesEngine.getHudState(state).isStageClockActive).toBe(false);

    state = busFacesEngine.input(state, { type: 'tutorial-continue' });
    expect(state.phase).toBe('remember');
    expect(state.step).toBe(1);
    expect(state.targets).toEqual(['f01']);
    expect(getTestSnapshot(state).rememberedFaces).toEqual(['f01']);
    expect(state.hearts).toBe(3);
    expect(busFacesEngine.getHudState(state).isStageClockActive).toBe(false);
    expect(busFacesEngine.getHudState(state).guidanceText).toBe(
      COPY.games.busFaces.rememberTitle,
    );

    // Round 1 bus: 4 fixed passengers at 260 px/s.
    state = confirm(state);
    expect(state.phase).toBe('bus');
    expect(getBusSpeedPxPerSec(state)).toBe(260);
    expect(state.passengers).toHaveLength(4);
    expect(state.passengers.map((passenger) => passenger.faceId).sort()).toEqual([
      'f01',
      'f05',
      'f12',
      'f19',
    ]);
    expect(
      state.passengers.filter((passenger) => passenger.isTarget).map((p) => p.faceId),
    ).toEqual(['f01']);
    expect(busFacesEngine.getHudState(state).isStageClockActive).toBe(false);
    expect(busFacesEngine.getHudState(state).guidanceText).toBe(
      COPY.games.busFaces.busGuidance,
    );

    // Wrong click during tutorial: feedback only, hearts stay 3.
    state = tickUntil(
      state,
      (s) =>
        getTestSnapshot(s).passengers.some(
          (passenger) => !passenger.isTarget && passenger.visible,
        ),
      20_000,
      20,
    );
    const tutorialDistractorSeat =
      getTestSnapshot(state).passengers.find(
        (passenger) => !passenger.isTarget && passenger.visible,
      )?.seatIndex ?? 1;
    const wrong = busFacesEngine.input(state, {
      type: 'click-seat',
      seatIndex: tutorialDistractorSeat,
    });
    expect(wrong.phase).toBe('tutorial-feedback');
    expect(wrong.hearts).toBe(3);
    expect(wrong.lastCue?.cue).toBe('wrong');
    expect(busFacesEngine.getHudState(wrong).guidanceText).toBe(
      COPY.common.tryAgainShort,
    );

    // After feedback hold, tutorial restarts Round 1 remember with f01 and 3 hearts.
    const restartedRound1 = busFacesEngine.tick(wrong, wrong.phaseRemainingMs);
    expect(restartedRound1.phase).toBe('remember');
    expect(restartedRound1.targets).toEqual(['f01']);
    expect(restartedRound1.hearts).toBe(3);

    // Correct click on f01 → 1200ms greatShort feedback → round 2 remember.
    const round1Bus = confirm(restartedRound1);
    const round1Ready = tickUntil(
      round1Bus,
      (s) => getTestSnapshot(s).visibleTargets.length > 0,
      20_000,
      20,
    );
    const round1TargetSeat = getTestSnapshot(round1Ready).visibleTargets[0] ?? 1;
    let afterCorrect = busFacesEngine.input(round1Ready, {
      type: 'click-seat',
      seatIndex: round1TargetSeat,
    });
    expect(afterCorrect.phase).toBe('tutorial-feedback');
    expect(afterCorrect.phaseRemainingMs).toBe(1200);
    expect(afterCorrect.lastOutcome).toBe('correct');
    expect(busFacesEngine.getHudState(afterCorrect).guidanceText).toBe(
      COPY.common.greatShort,
    );
    expect(busFacesEngine.getHudState(afterCorrect).isStageClockActive).toBe(false);
    expect(afterCorrect.tutorialComplete).toBe(false);

    afterCorrect = busFacesEngine.tick(afterCorrect, 1199);
    expect(afterCorrect.phase).toBe('tutorial-feedback');
    expect(afterCorrect.phaseRemainingMs).toBe(1);
    afterCorrect = busFacesEngine.tick(afterCorrect, 1);
    expect(afterCorrect.phase).toBe('remember');
    expect(afterCorrect.step).toBe(2);
    expect(afterCorrect.targets).toEqual(['f02']);
    expect(afterCorrect.hearts).toBe(3);

    // Round 2 bus: 6 fixed passengers at 300 px/s; letting bus exit retries round 2.
    state = confirm(afterCorrect);
    expect(state.phase).toBe('bus');
    expect(getBusSpeedPxPerSec(state)).toBe(300);
    expect(state.passengers).toHaveLength(6);
    expect(state.passengers.map((passenger) => passenger.faceId).sort()).toEqual([
      'f02',
      'f07',
      'f14',
      'f21',
      'f28',
      'f35',
    ]);
    const crossing = computeCrossingMs(6, 300);
    expect(crossing).toBe(Math.round(((1280 + state.busWidth) / 300) * 1000));

    state = tickUntil(state, (s) => s.phase !== 'bus', crossing + 2000, 50);
    expect(state.phase).toBe('tutorial-feedback');
    expect(state.lastOutcome).toBe('retry');
    expect(state.phaseRemainingMs).toBeGreaterThan(0);
    expect(state.phaseRemainingMs).toBeLessThanOrEqual(700);
    expect(busFacesEngine.getHudState(state).guidanceText).toBe(
      COPY.common.tryAgainShort,
    );
    expect(busFacesEngine.getHudState(state).hearts).toBe(3);

    state = busFacesEngine.tick(state, 700);
    expect(state.phase).toBe('remember');
    expect(state.step).toBe(2);
    expect(state.targets).toEqual(['f02']);

    // Retry round 2 correctly → 700ms green check → tutorialComplete.
    state = confirm(state);
    state = tickUntil(
      state,
      (s) => getTestSnapshot(s).visibleTargets.length > 0,
      20_000,
      20,
    );
    const round2TargetSeat = getTestSnapshot(state).visibleTargets[0] ?? 1;
    state = busFacesEngine.input(state, {
      type: 'click-seat',
      seatIndex: round2TargetSeat,
    });
    expect(state.phase).toBe('tutorial-feedback');
    expect(state.phaseRemainingMs).toBe(700);
    expect(state.lastOutcome).toBe('correct');
    expect(state.tutorialComplete).toBe(false);

    state = busFacesEngine.tick(state, 699);
    expect(state.tutorialComplete).toBe(false);
    state = busFacesEngine.tick(state, 1);
    expect(state.tutorialComplete).toBe(true);
    expect(busFacesEngine.getHudState(state).isStageClockActive).toBe(false);
    expect(busFacesEngine.getSummary(state)).toEqual({
      score: 0,
      avgResponseMs: null,
      correct: 0,
      wrong: 0,
      miss: 0,
      tutorialComplete: true,
    });
  });
});
