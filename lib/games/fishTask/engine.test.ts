import { describe, expect, it } from 'vitest';
import { getStagesForLevel, type FishTaskParams } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import {
  FISH_APPEAR_MS,
  FISH_CORRECT_FEEDBACK_MS,
  FISH_TUTORIAL_LOCK_MS,
  FISH_TUTORIAL_WINDOW_MS,
  fishTaskEngine,
  getTestSnapshot,
  type FishTaskState,
} from './engine';

function baseParams(overrides: Partial<FishTaskParams> = {}): FishTaskParams {
  const stage = getStagesForLevel('basic').find((s) => s.id === 'swim-with-the-flow');
  if (!stage) throw new Error('missing swim-with-the-flow stage');
  return { ...(stage.params as FishTaskParams), ...overrides };
}

function initPractice(
  seed: number,
  overrides: Partial<FishTaskParams> = {},
): FishTaskState {
  return fishTaskEngine.init({
    params: baseParams(overrides),
    mode: 'practice',
    seed,
    durationMs: 35_000,
  });
}

function initTutorial(seed = 7): FishTaskState {
  return fishTaskEngine.init({
    params: baseParams(),
    mode: 'tutorial',
    seed,
    durationMs: 35_000,
  });
}

function toActive(state: FishTaskState): FishTaskState {
  return fishTaskEngine.tick(state, FISH_APPEAR_MS);
}

function answerAndAdvance(state: FishTaskState, direction: string): FishTaskState {
  const answered = fishTaskEngine.input(state, {
    type: 'answer',
    direction: direction as 'up' | 'down' | 'left' | 'right',
  });
  return fishTaskEngine.tick(answered, FISH_CORRECT_FEEDBACK_MS);
}

describe('fishTaskEngine — practice', () => {
  it('computes expected direction from movement vs pointing on aligned & conflict trials', () => {
    const seenVariants = new Set<string>();
    let sawAligned = false;
    let sawConflict = false;

    for (let seed = 1; seed <= 12; seed += 1) {
      const aligned = getTestSnapshot(toActive(initPractice(seed, { alignProbability: 1 })));
      expect(aligned.headDir).toBe(aligned.movementDir);
      expect(aligned.expected).toBe(
        aligned.variant === 'movement' ? aligned.movementDir : aligned.headDir,
      );
      sawAligned = true;
      seenVariants.add(aligned.variant);

      const conflict = getTestSnapshot(toActive(initPractice(seed, { alignProbability: 0 })));
      expect(conflict.headDir).not.toBe(conflict.movementDir);
      expect(conflict.expected).toBe(
        conflict.variant === 'movement' ? conflict.movementDir : conflict.headDir,
      );
      sawConflict = true;
      seenVariants.add(conflict.variant);
    }

    expect(sawAligned && sawConflict).toBe(true);
    expect(seenVariants.has('movement')).toBe(true);
    expect(seenVariants.has('pointing')).toBe(true);
  });

  it('hard-caps consecutive trials in the same variant at 5 and announces switches', () => {
    let state = initPractice(3, { switchProbability: 0 });
    let currentVariant = state.variant;
    let runLength = 1;
    let maxRun = 1;
    let switches = 0;

    for (let trial = 0; trial < 12; trial += 1) {
      state = toActive(state);
      const snap = getTestSnapshot(state);
      expect(snap.variant).toBe(currentVariant);
      state = answerAndAdvance(state, snap.expected);
      // Feedback ended — next trial just started (appear, locked).
      if (trial === 4) {
        // 5th trial of the initial variant completed: forced switch with banner.
        expect(state.variant).not.toBe(currentVariant);
        expect(state.switchBannerMs).toBe(900);
        expect(fishTaskEngine.getHudState(state).guidanceText).toBe(
          state.variant === 'movement'
            ? COPY.games.fishTask.switchToMovement
            : COPY.games.fishTask.switchToPointing,
        );
      }
      if (state.variant !== currentVariant) {
        switches += 1;
        currentVariant = state.variant;
        runLength = 1;
      } else {
        runLength += 1;
      }
      maxRun = Math.max(maxRun, runLength);
    }

    expect(maxRun).toBeLessThanOrEqual(5);
    expect(maxRun).toBe(5);
    expect(switches).toBeGreaterThanOrEqual(2);
  });

  it('records timeout miss and scores with avgResponseMs', () => {
    let state = initPractice(5, { responseWindowMs: 1000, switchProbability: 0 });
    state = toActive(state);
    state = fishTaskEngine.tick(state, 1000);
    const missed = getTestSnapshot(state);
    expect(missed.lastOutcome).toBe('miss');
    expect(missed.counts).toEqual({ correct: 0, wrong: 0, miss: 1 });
    expect(missed.windowMsRemaining).toBe(0);
    expect(missed.locked).toBe(true);
    expect(fishTaskEngine.getHudState(state).guidanceText).toBe(
      COPY.games.fishTask.timeoutPractice,
    );

    // Advance through miss feedback and next appear, then answer two correct trials.
    state = fishTaskEngine.tick(state, 800);
    state = toActive(state);
    state = fishTaskEngine.tick(state, 200);
    state = fishTaskEngine.input(state, {
      type: 'answer',
      direction: getTestSnapshot(state).expected,
    });
    expect(fishTaskEngine.getSummary(state).avgResponseMs).toBe(200);

    state = fishTaskEngine.tick(state, FISH_CORRECT_FEEDBACK_MS);
    state = toActive(state);
    state = fishTaskEngine.tick(state, 400);
    state = fishTaskEngine.input(state, {
      type: 'answer',
      direction: getTestSnapshot(state).expected,
    });

    const summary = fishTaskEngine.getSummary(state);
    expect(summary.correct).toBe(2);
    expect(summary.miss).toBe(1);
    expect(summary.wrong).toBe(0);
    expect(summary.score).toBe(66.67);
    expect(summary.avgResponseMs).toBe(300);
  });

  it('generates 14–18 school members with configured species and sizes', () => {
    const basic = initPractice(11);
    expect(basic.school.length).toBeGreaterThanOrEqual(14);
    expect(basic.school.length).toBeLessThanOrEqual(18);
    expect(basic.school.every((m) => m.species === 'fish' && m.scale === 1)).toBe(true);

    const difficult = initPractice(11, {
      species: ['fish', 'turtle'],
      sizes: true,
    });
    const speciesSet = new Set(difficult.school.map((m) => m.species));
    expect(speciesSet.has('fish')).toBe(true);
    expect(speciesSet.has('turtle')).toBe(true);
    for (const member of difficult.school) {
      expect(member.scale).toBeGreaterThanOrEqual(0.85);
      expect(member.scale).toBeLessThanOrEqual(1.2);
      expect(member.yPct).toBeLessThan(55);
    }
  });
});

describe('fishTaskEngine — fixed tutorial', () => {
  it('runs Steps 0–3 including Step 2 headDir=up / movementDir=left parity', () => {
    let state = initTutorial();

    // Step 0 (untimed, blue movement, down)
    let snap = getTestSnapshot(state);
    expect(snap).toMatchObject({
      mode: 'tutorial',
      step: 0,
      phase: 'appear',
      variant: 'movement',
      movementDir: 'down',
      headDir: 'down',
      expected: 'down',
      locked: true,
      windowMsRemaining: 0,
    });
    expect(fishTaskEngine.getHudState(state).guidanceText).toBe(
      COPY.games.fishTask.tutorialStep0,
    );
    expect(fishTaskEngine.getHudState(state).isStageClockActive).toBe(false);

    state = toActive(state);
    // Wrong on Step 0 → 900ms lock + retry Step 0
    state = fishTaskEngine.input(state, { type: 'answer', direction: 'up' });
    expect(getTestSnapshot(state).lastOutcome).toBe('wrong');
    expect(getTestSnapshot(state).locked).toBe(true);
    expect(fishTaskEngine.getHudState(state).guidanceText).toBe(
      COPY.games.fishTask.wrongFeedback,
    );
    state = fishTaskEngine.tick(state, FISH_TUTORIAL_LOCK_MS);
    snap = getTestSnapshot(state);
    expect(snap).toMatchObject({ step: 0, phase: 'appear', locked: true });

    state = toActive(state);
    state = answerAndAdvance(state, 'down');

    // Step 1 (blue movement, right, 6000ms)
    snap = getTestSnapshot(state);
    expect(snap).toMatchObject({
      step: 1,
      phase: 'appear',
      variant: 'movement',
      movementDir: 'right',
      headDir: 'right',
      expected: 'right',
      windowMsRemaining: FISH_TUTORIAL_WINDOW_MS,
    });
    expect(fishTaskEngine.getHudState(state).guidanceText).toBe(
      COPY.games.fishTask.tutorialStep1,
    );
    state = toActive(state);
    // Timeout on Step 1 → timeoutTutorial + 900ms lock + retry with fresh window
    state = fishTaskEngine.tick(state, FISH_TUTORIAL_WINDOW_MS);
    expect(getTestSnapshot(state).lastOutcome).toBe('miss');
    expect(fishTaskEngine.getHudState(state).guidanceText).toBe(
      COPY.games.fishTask.timeoutTutorial,
    );
    state = fishTaskEngine.tick(state, FISH_TUTORIAL_LOCK_MS);
    snap = getTestSnapshot(state);
    expect(snap).toMatchObject({
      step: 1,
      phase: 'appear',
      windowMsRemaining: FISH_TUTORIAL_WINDOW_MS,
    });
    state = toActive(state);
    state = answerAndAdvance(state, 'right');

    // Step 2 (orange pointing, headDir=up, movementDir=left, expected=up)
    snap = getTestSnapshot(state);
    expect(snap).toMatchObject({
      step: 2,
      phase: 'appear',
      variant: 'pointing',
      headDir: 'up',
      movementDir: 'left',
      expected: 'up',
      windowMsRemaining: FISH_TUTORIAL_WINDOW_MS,
    });
    expect(fishTaskEngine.getHudState(state).guidanceText).toBe(
      COPY.games.fishTask.tutorialStep2,
    );
    state = toActive(state);
    // Answering movement direction is wrong on the pointing step.
    state = fishTaskEngine.input(state, { type: 'answer', direction: 'left' });
    expect(getTestSnapshot(state).lastOutcome).toBe('wrong');
    state = fishTaskEngine.tick(state, FISH_TUTORIAL_LOCK_MS);
    expect(getTestSnapshot(state)).toMatchObject({
      step: 2,
      headDir: 'up',
      movementDir: 'left',
      expected: 'up',
    });
    state = toActive(state);
    state = answerAndAdvance(state, 'up');

    // Step 3 (orange pointing, headDir=right, movementDir=down, expected=right)
    snap = getTestSnapshot(state);
    expect(snap).toMatchObject({
      step: 3,
      variant: 'pointing',
      headDir: 'right',
      movementDir: 'down',
      expected: 'right',
      windowMsRemaining: FISH_TUTORIAL_WINDOW_MS,
    });
    state = toActive(state);
    state = answerAndAdvance(state, 'right');

    const summary = fishTaskEngine.getSummary(state);
    expect(summary.tutorialComplete).toBe(true);
    expect(summary).toMatchObject({
      score: 0,
      avgResponseMs: null,
      correct: 0,
      wrong: 0,
      miss: 0,
    });
    expect(getTestSnapshot(state).step).toBe(4);
  });
});
