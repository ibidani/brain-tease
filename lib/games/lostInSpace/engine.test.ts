import { describe, expect, it } from 'vitest';
import { getStagesForLevel, type LostInSpaceParams } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import {
  FALLBACK_SLOTS,
  LOST_LAYOUT_CHECK_HEIGHT,
  LOST_LAYOUT_CHECK_WIDTH,
  computeConstellationLayout,
  type ItemPosition,
} from './layout';
import { SPACE_ITEMS, getSpaceItemById } from './items';
import {
  LOST_APPEAR_MS,
  LOST_CORRECT_FEEDBACK_MS,
  LOST_MOVE_END_FEEDBACK_MS,
  LOST_TUTORIAL_P2_ITEMS,
  LOST_TUTORIAL_WINDOW_MS,
  LOST_WRONG_FEEDBACK_MS,
  getTestSnapshot,
  lostInSpaceEngine,
  type LostInSpaceState,
} from './engine';

const LEVELS = ['basic', 'advanced', 'difficult'] as const;
type Level = (typeof LEVELS)[number];

function paramsFor(level: Level): LostInSpaceParams {
  const stage = getStagesForLevel(level)[2];
  if (!stage) throw new Error('missing lost-in-space stage');
  return stage.params as LostInSpaceParams;
}

function initPractice(level: Level, seed: number): LostInSpaceState {
  return lostInSpaceEngine.init({
    params: paramsFor(level),
    mode: 'practice',
    seed,
    durationMs: 35_000,
  });
}

function pick(state: LostInSpaceState, itemId: string): LostInSpaceState {
  return lostInSpaceEngine.input(state, { type: 'select-item', itemId });
}

function firstUnclicked(state: LostInSpaceState): string {
  const id = state.pool.find((candidate) => !state.clickedIds.includes(candidate));
  if (id === undefined) throw new Error('no unclicked item in pool');
  return id;
}

function boxesOverlapAt844(
  a: ItemPosition,
  b: ItemPosition,
  width = 826,
  height = 308,
  hit = 44,
): boolean {
  const dxPx = (Math.abs(a.xPct - b.xPct) / 100) * width;
  const dyPx = (Math.abs(a.yPct - b.yPct) / 100) * height;
  return dxPx < hit && dyPx < hit;
}

describe('lostInSpace items & layout', () => {
  it('provides at least 44 unique original space items with Hebrew labels and colors', () => {
    expect(SPACE_ITEMS.length).toBeGreaterThanOrEqual(44);
    expect(new Set(SPACE_ITEMS.map((item) => item.id)).size).toBe(SPACE_ITEMS.length);
    expect(new Set(SPACE_ITEMS.map((item) => item.label)).size).toBe(SPACE_ITEMS.length);
    expect(new Set(SPACE_ITEMS.map((item) => item.kind)).size).toBe(SPACE_ITEMS.length);

    for (const item of SPACE_ITEMS) {
      expect(item.label.length).toBeGreaterThan(0);
      expect(item.primary).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(item.accent).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(getSpaceItemById(item.id)).toEqual(item);
    }
    expect(getSpaceItemById('does-not-exist')).toBeUndefined();
  });

  it('computes deterministic, ring-bounded, non-overlapping positions up to 15 items', () => {
    for (let count = 1; count <= 15; count += 1) {
      for (const seed of [1, 7, 42, 999, 1301]) {
        const positions = computeConstellationLayout(count, seed);
        expect(positions).toHaveLength(count);

        for (const pos of positions) {
          expect(pos.xPct).toBeGreaterThan(10);
          expect(pos.xPct).toBeLessThan(90);
          expect(pos.yPct).toBeGreaterThanOrEqual(28);
          expect(pos.yPct).toBeLessThan(90);
          const radius = Math.hypot(pos.xPct - 50, pos.yPct - 50);
          expect(radius).toBeGreaterThanOrEqual(12.8);
          expect(radius).toBeLessThanOrEqual(36.2);
        }

        for (let i = 0; i < positions.length; i += 1) {
          for (let j = i + 1; j < positions.length; j += 1) {
            const a = positions[i];
            const b = positions[j];
            if (a === undefined || b === undefined) continue;
            expect(boxesOverlapAt844(a, b)).toBe(false);
          }
        }
      }
    }

    expect(computeConstellationLayout(6, 42)).toEqual(computeConstellationLayout(6, 42));
    expect(computeConstellationLayout(0, 42)).toEqual([]);
    expect(computeConstellationLayout(20, 42)).toHaveLength(15);

    // Fixed fallback slots are valid, well spaced, and clear of the top bar.
    expect(FALLBACK_SLOTS).toHaveLength(15);
    for (let i = 0; i < FALLBACK_SLOTS.length; i += 1) {
      const a = FALLBACK_SLOTS[i];
      if (a === undefined) continue;
      expect(a.yPct).toBeGreaterThanOrEqual(28);
      const radius = Math.hypot(a.xPct - 50, a.yPct - 50);
      expect(radius).toBeGreaterThanOrEqual(13);
      expect(radius).toBeLessThanOrEqual(36);
      for (let j = i + 1; j < FALLBACK_SLOTS.length; j += 1) {
        const b = FALLBACK_SLOTS[j];
        if (b === undefined) continue;
        const dx = (Math.abs(a.xPct - b.xPct) / 100) * LOST_LAYOUT_CHECK_WIDTH;
        const dy = (Math.abs(a.yPct - b.yPct) / 100) * LOST_LAYOUT_CHECK_HEIGHT;
        expect(dx >= 48 || dy >= 48).toBe(true);
      }
    }
  });
});

describe('lostInSpaceEngine — practice', () => {
  it('handles unclicked vs repeated clicks with hearts 2→1→0, pool growth, and fresh-move reset', () => {
    expect(paramsFor('basic')).toMatchObject({
      startItems: 3,
      need: 4,
      maxNeed: 7,
      windowPerPickMs: 3000,
      lives: 2,
      tintPercent: 0,
    });
    expect(paramsFor('advanced').windowPerPickMs).toBe(2000);
    expect(paramsFor('difficult').windowPerPickMs).toBe(1500);

    let state = initPractice('basic', 42);
    expect(state.phase).toBe('appear');
    expect(state.pool).toHaveLength(3);
    expect(new Set(state.pool).size).toBe(3);
    expect(getTestSnapshot(state)).toEqual({
      mode: 'practice',
      step: 'move',
      phase: 'appear',
      need: 4,
      poolIds: state.pool,
      clickedIds: [],
      hearts: 2,
      windowMsRemaining: 3000,
      maxItems: 6,
      lastOutcome: null,
    });

    const hud = lostInSpaceEngine.getHudState(state);
    expect(hud).toMatchObject({
      hearts: 2,
      maxHearts: 2,
      isStageClockActive: true,
      guidanceText: COPY.games.lostInSpace.practiceFirstPick,
    });

    // Locked during appear.
    expect(pick(state, state.pool[0] ?? '')).toBe(state);
    state = lostInSpaceEngine.tick(state, LOST_APPEAR_MS);
    expect(state.phase).toBe('awaiting');

    // Unclicked pick: correct, streak++, pool grows 3 → 4, response time recorded.
    state = lostInSpaceEngine.tick(state, 400);
    const first = state.pool[0] ?? '';
    state = pick(state, first);
    expect(state.phase).toBe('feedback');
    expect(state.lastOutcome).toBe('correct');
    expect(state.clickedIds).toEqual([first]);
    expect(state.hearts).toBe(2);
    expect(state.streak).toBe(1);
    expect(state.pool).toHaveLength(4);
    expect(lostInSpaceEngine.getHudState(state).lastCue?.cue).toBe('correct');
    expect(getTestSnapshot(state)).toMatchObject({
      phase: 'feedback',
      need: 4,
      hearts: 2,
      lastOutcome: 'correct',
      clickedIds: [first],
      windowMsRemaining: 2600,
    });

    state = lostInSpaceEngine.tick(state, LOST_CORRECT_FEEDBACK_MS);
    expect(state.phase).toBe('awaiting');
    expect(state.windowMsRemaining).toBe(3000);
    expect(state.clickedIds).toEqual([first]);
    expect(lostInSpaceEngine.getHudState(state).guidanceText).toBe(
      COPY.games.lostInSpace.practiceGuidance,
    );

    // Repeated click: wrong, hearts 2 → 1, same pool, no new item.
    state = lostInSpaceEngine.tick(state, 250);
    state = pick(state, first);
    expect(state.phase).toBe('feedback');
    expect(state.lastOutcome).toBe('wrong');
    expect(state.hearts).toBe(1);
    expect(state.streak).toBe(0);
    expect(state.wrong).toBe(0);
    expect(state.pool).toHaveLength(4);
    expect(lostInSpaceEngine.getHudState(state).guidanceText).toBe(
      COPY.games.lostInSpace.wrongPick,
    );
    expect(lostInSpaceEngine.getHudState(state).lastCue?.cue).toBe('wrong');
    expect(state.phaseRemainingMs).toBe(LOST_WRONG_FEEDBACK_MS);

    state = lostInSpaceEngine.tick(state, LOST_WRONG_FEEDBACK_MS);
    expect(state.phase).toBe('awaiting');
    expect(state.hearts).toBe(1);
    expect(state.pool).toHaveLength(4);
    expect(state.windowMsRemaining).toBe(3000);

    // Repeated click again: hearts 1 → 0 → move fails after 700ms.
    state = pick(state, first);
    expect(state.hearts).toBe(0);
    expect(state.phase).toBe('feedback');
    expect(state.lastOutcome).toBe('wrong');
    expect(state.wrong).toBe(1);
    expect(state.phaseRemainingMs).toBe(LOST_MOVE_END_FEEDBACK_MS);
    expect(getTestSnapshot(state)).toMatchObject({
      phase: 'feedback',
      hearts: 0,
      lastOutcome: 'wrong',
      need: 4,
    });

    // During feedback input is ignored.
    expect(pick(state, state.pool[1] ?? '')).toBe(state);

    state = lostInSpaceEngine.tick(state, LOST_MOVE_END_FEEDBACK_MS);
    expect(state.phase).toBe('appear');
    expect(state.hearts).toBe(2);
    expect(state.clickedIds).toEqual([]);
    expect(state.pool).toHaveLength(3);
    expect(state.need).toBe(4);
    expect(lostInSpaceEngine.getSummary(state)).toEqual({
      score: 0,
      avgResponseMs: 400,
      correct: 0,
      wrong: 1,
      miss: 0,
      tutorialComplete: false,
    });
  });

  it('grows the pool to maxItemsForMove, respects the cap, and advances need up to maxNeed on successes', () => {
    const cases: { level: Level; maxItemsStart: number; expectedNeeds: number[] }[] = [
      { level: 'basic', maxItemsStart: 6, expectedNeeds: [5, 6, 7, 7] },
      { level: 'difficult', maxItemsStart: 12, expectedNeeds: [11, 12, 13, 13] },
    ];

    for (const testCase of cases) {
      let state = initPractice(testCase.level, 123);
      const startNeed = paramsFor(testCase.level).need;
      expect(state.need).toBe(startNeed);
      expect(getTestSnapshot(state).maxItems).toBe(testCase.maxItemsStart);

      for (let moveIndex = 0; moveIndex < testCase.expectedNeeds.length; moveIndex += 1) {
        const moveNeed = state.need;
        const maxItems = Math.min(15, 3 + moveNeed - 1);
        expect(getTestSnapshot(state).maxItems).toBe(maxItems);
        expect(state.phase).toBe('appear');
        expect(state.pool).toHaveLength(3);
        expect(state.hearts).toBe(2);

        state = lostInSpaceEngine.tick(state, LOST_APPEAR_MS);
        expect(state.phase).toBe('awaiting');

        for (let pickIndex = 0; pickIndex < moveNeed; pickIndex += 1) {
          expect(state.phase).toBe('awaiting');
          const id = firstUnclicked(state);
          state = lostInSpaceEngine.tick(state, 150);
          state = pick(state, id);
          expect(state.lastOutcome).toBe('correct');
          expect(state.clickedIds).toHaveLength(pickIndex + 1);
          expect(state.pool).toHaveLength(Math.min(maxItems, 3 + pickIndex + 1));

          if (pickIndex < moveNeed - 1) {
            expect(state.phase).toBe('feedback');
            expect(state.correct).toBe(moveIndex);
            state = lostInSpaceEngine.tick(state, LOST_CORRECT_FEEDBACK_MS);
            expect(state.phase).toBe('awaiting');
            expect(state.windowMsRemaining).toBe(paramsFor(testCase.level).windowPerPickMs);
          }
        }

        // Move succeeded: celebration feedback then a fresh move.
        expect(state.phase).toBe('feedback');
        expect(state.lastOutcome).toBe('correct');
        expect(state.correct).toBe(moveIndex + 1);
        expect(state.phaseRemainingMs).toBe(LOST_MOVE_END_FEEDBACK_MS);
        expect(lostInSpaceEngine.getHudState(state).guidanceText).toBe(
          COPY.common.greatShort,
        );

        state = lostInSpaceEngine.tick(state, LOST_MOVE_END_FEEDBACK_MS);
        expect(state.phase).toBe('appear');
        expect(state.need).toBe(testCase.expectedNeeds[moveIndex]);
        expect(state.clickedIds).toEqual([]);
        expect(state.hearts).toBe(2);
        expect(state.pool).toHaveLength(3);
      }

      const summary = lostInSpaceEngine.getSummary(state);
      expect(summary).toMatchObject({
        score: 100,
        avgResponseMs: 150,
        correct: testCase.expectedNeeds.length,
        wrong: 0,
        miss: 0,
        tutorialComplete: false,
      });
    }
  });

  it('records a miss when the pick window expires and starts a fresh move with the same need', () => {
    let state = initPractice('advanced', 7);
    expect(paramsFor('advanced').windowPerPickMs).toBe(2000);
    expect(state.phase).toBe('appear');

    // Locked input during appear does not count as a pick.
    expect(pick(state, state.pool[0] ?? '')).toBe(state);

    state = lostInSpaceEngine.tick(state, LOST_APPEAR_MS);
    expect(state.phase).toBe('awaiting');
    expect(state.windowMsRemaining).toBe(2000);

    state = lostInSpaceEngine.tick(state, 1900);
    expect(state.phase).toBe('awaiting');
    expect(getTestSnapshot(state)).toMatchObject({
      phase: 'awaiting',
      windowMsRemaining: 100,
      lastOutcome: null,
    });

    state = lostInSpaceEngine.tick(state, 100);
    expect(state.phase).toBe('feedback');
    expect(state.lastOutcome).toBe('miss');
    expect(state.miss).toBe(1);
    expect(state.streak).toBe(0);
    expect(state.hearts).toBe(2);
    expect(state.phaseRemainingMs).toBe(LOST_MOVE_END_FEEDBACK_MS);
    expect(lostInSpaceEngine.getHudState(state).lastCue?.cue).toBe('miss');
    expect(lostInSpaceEngine.getHudState(state).guidanceText).toBe(
      COPY.games.lostInSpace.timeoutMiss,
    );
    expect(lostInSpaceEngine.getSummary(state)).toEqual({
      score: 0,
      avgResponseMs: null,
      correct: 0,
      wrong: 0,
      miss: 1,
      tutorialComplete: false,
    });

    state = lostInSpaceEngine.tick(state, LOST_MOVE_END_FEEDBACK_MS);
    expect(state.phase).toBe('appear');
    expect(state.need).toBe(6);
    expect(state.pool).toHaveLength(3);
    expect(state.clickedIds).toEqual([]);
    expect(state.hearts).toBe(2);

    // A single large tick that crosses appear + full window also expires cleanly.
    const expired = lostInSpaceEngine.tick(initPractice('basic', 5), LOST_APPEAR_MS + 3000);
    expect(expired.phase).toBe('feedback');
    expect(expired.lastOutcome).toBe('miss');
    expect(expired.miss).toBe(1);
  });
});

describe('lostInSpaceEngine — fixed scripted tutorial', () => {
  it('walks intro → untimed Phase 1 (wrong restart) → timed Phase 2 (wrong/timeout restart) → tutorialComplete', () => {
    const params = paramsFor('advanced');
    let state = lostInSpaceEngine.init({
      params,
      mode: 'tutorial',
      seed: 999,
      durationMs: 40_000,
    });

    // Tutorial is independent of seed.
    const otherSeed = lostInSpaceEngine.init({
      params,
      mode: 'tutorial',
      seed: 1,
      durationMs: 35_000,
    });
    const otherStarted = lostInSpaceEngine.input(otherSeed, { type: 'tutorial-continue' });
    expect(otherStarted.pool).toEqual(['rocket', 'moon', 'ringed-planet']);

    expect(state.phase).toBe('tutorial-intro');
    expect(state.step).toBe('intro');
    expect(getTestSnapshot(state)).toMatchObject({
      mode: 'tutorial',
      step: 'intro',
      phase: 'tutorial-intro',
      need: 3,
      poolIds: [],
      clickedIds: [],
      hearts: 2,
      windowMsRemaining: 0,
      maxItems: 5,
      lastOutcome: null,
    });
    const introHud = lostInSpaceEngine.getHudState(state);
    expect(introHud.isStageClockActive).toBe(false);
    expect(introHud.hearts).toBe(2);
    expect(introHud.maxHearts).toBe(2);
    expect(introHud.guidanceText).toBe(COPY.games.lostInSpace.tutorialIntro);
    expect(pick(state, 'rocket')).toBe(state);
    expect(lostInSpaceEngine.tick(state, 1000)).toBe(state);

    // Continue → Phase 1 appear with fixed 3 items.
    state = lostInSpaceEngine.input(state, { type: 'tutorial-continue' });
    expect(state.phase).toBe('appear');
    expect(state.step).toBe('phase1');
    expect(state.pool).toEqual(['rocket', 'moon', 'ringed-planet']);
    expect(state.windowMsRemaining).toBe(0);
    expect(pick(state, 'rocket')).toBe(state);
    state = lostInSpaceEngine.tick(state, LOST_APPEAR_MS);
    expect(state.phase).toBe('awaiting');
    expect(lostInSpaceEngine.getHudState(state).guidanceText).toBe(
      COPY.games.lostInSpace.tutorialP1Step1,
    );

    // Phase 1 is untimed.
    state = lostInSpaceEngine.tick(state, 30_000);
    expect(state.phase).toBe('awaiting');

    // First correct pick: pool grows 3 → 4 with fixed 4th item.
    state = pick(state, 'rocket');
    expect(state.phase).toBe('feedback');
    expect(state.lastOutcome).toBe('correct');
    expect(state.pool).toHaveLength(4);
    expect(state.pool[3]).toBe('satellite');
    expect(state.clickedIds).toEqual(['rocket']);
    state = lostInSpaceEngine.tick(state, LOST_CORRECT_FEEDBACK_MS);
    expect(state.phase).toBe('awaiting');
    expect(lostInSpaceEngine.getHudState(state).guidanceText).toBe(
      COPY.games.lostInSpace.tutorialP1Step2,
    );

    // Wrong pick in Phase 1: guidance, 700ms lock, restart from same 3 items, hearts stay 2.
    state = pick(state, 'rocket');
    expect(state.phase).toBe('feedback');
    expect(state.lastOutcome).toBe('wrong');
    expect(state.hearts).toBe(2);
    expect(state.phaseRemainingMs).toBe(LOST_MOVE_END_FEEDBACK_MS);
    expect(lostInSpaceEngine.getHudState(state).guidanceText).toBe(
      COPY.games.lostInSpace.tutorialWrongRestart,
    );
    expect(lostInSpaceEngine.getSummary(state)).toMatchObject({
      correct: 0,
      wrong: 0,
      miss: 0,
      score: 0,
      avgResponseMs: null,
    });
    state = lostInSpaceEngine.tick(state, LOST_MOVE_END_FEEDBACK_MS);
    expect(state.phase).toBe('appear');
    expect(state.step).toBe('phase1');
    expect(state.pool).toEqual(['rocket', 'moon', 'ringed-planet']);
    expect(state.clickedIds).toEqual([]);
    expect(state.hearts).toBe(2);

    // Complete Phase 1: 3 correct picks → 3 → 4 → 5 items.
    state = lostInSpaceEngine.tick(state, LOST_APPEAR_MS);
    state = pick(state, 'rocket');
    expect(lostInSpaceEngine.getHudState(state).guidanceText).toBe(COPY.common.correctShort);
    state = lostInSpaceEngine.tick(state, LOST_CORRECT_FEEDBACK_MS);
    expect(lostInSpaceEngine.getHudState(state).guidanceText).toBe(
      COPY.games.lostInSpace.tutorialP1Step2,
    );
    state = pick(state, 'satellite');
    state = lostInSpaceEngine.tick(state, LOST_CORRECT_FEEDBACK_MS);
    expect(state.pool).toHaveLength(5);
    expect(state.pool[4]).toBe('robot');
    expect(lostInSpaceEngine.getHudState(state).guidanceText).toBe(
      COPY.games.lostInSpace.tutorialP1Step3,
    );
    state = pick(state, 'robot');
    expect(state.lastOutcome).toBe('correct');
    state = lostInSpaceEngine.tick(state, LOST_CORRECT_FEEDBACK_MS);

    // Phase 2 begins with a fresh fixed set, 3 items, 6000ms window.
    expect(state.phase).toBe('appear');
    expect(state.step).toBe('phase2');
    expect(state.pool).toEqual(LOST_TUTORIAL_P2_ITEMS.slice(0, 3));
    expect(state.clickedIds).toEqual([]);
    expect(state.hearts).toBe(2);
    expect(state.windowMsRemaining).toBe(LOST_TUTORIAL_WINDOW_MS);
    expect(lostInSpaceEngine.getHudState(state).isStageClockActive).toBe(false);
    expect(lostInSpaceEngine.getHudState(state).hearts).toBe(2);

    state = lostInSpaceEngine.tick(state, LOST_APPEAR_MS);
    expect(state.phase).toBe('awaiting');
    expect(state.windowMsRemaining).toBe(6000);
    expect(lostInSpaceEngine.getHudState(state).guidanceText).toBe(
      COPY.games.lostInSpace.tutorialP2Step1,
    );

    // Wrong pick in Phase 2 → restart Phase 2 from 3 items, hearts reset to 2.
    state = pick(state, 'comet');
    state = lostInSpaceEngine.tick(state, LOST_CORRECT_FEEDBACK_MS);
    expect(state.pool).toHaveLength(4);
    expect(lostInSpaceEngine.getHudState(state).guidanceText).toBe(
      COPY.games.lostInSpace.tutorialP2Step2,
    );
    state = pick(state, 'comet');
    expect(state.lastOutcome).toBe('wrong');
    expect(state.hearts).toBe(1);
    expect(lostInSpaceEngine.getHudState(state).guidanceText).toBe(
      COPY.games.lostInSpace.tutorialWrongRestart,
    );
    state = lostInSpaceEngine.tick(state, LOST_MOVE_END_FEEDBACK_MS);
    expect(state.phase).toBe('appear');
    expect(state.step).toBe('phase2');
    expect(state.pool).toEqual(LOST_TUTORIAL_P2_ITEMS.slice(0, 3));
    expect(state.hearts).toBe(2);
    expect(state.clickedIds).toEqual([]);

    // Timeout in Phase 2 → miss guidance → restart Phase 2 from 3 items.
    state = lostInSpaceEngine.tick(state, LOST_APPEAR_MS);
    state = lostInSpaceEngine.tick(state, LOST_TUTORIAL_WINDOW_MS - 50);
    expect(state.phase).toBe('awaiting');
    expect(state.windowMsRemaining).toBe(50);
    state = lostInSpaceEngine.tick(state, 50);
    expect(state.phase).toBe('feedback');
    expect(state.lastOutcome).toBe('miss');
    expect(lostInSpaceEngine.getHudState(state).guidanceText).toBe(
      COPY.games.lostInSpace.timeoutMiss,
    );
    expect(state.phaseRemainingMs).toBe(LOST_MOVE_END_FEEDBACK_MS);
    state = lostInSpaceEngine.tick(state, LOST_MOVE_END_FEEDBACK_MS);
    expect(state.phase).toBe('appear');
    expect(state.step).toBe('phase2');
    expect(state.pool).toEqual(LOST_TUTORIAL_P2_ITEMS.slice(0, 3));
    expect(state.hearts).toBe(2);
    expect(state.windowMsRemaining).toBe(LOST_TUTORIAL_WINDOW_MS);

    // Complete Phase 2 with 3 correct picks: comet → ufo (new) → star.
    state = lostInSpaceEngine.tick(state, LOST_APPEAR_MS);
    state = pick(state, 'comet');
    expect(state.pool).toHaveLength(4);
    expect(state.pool[3]).toBe('ufo');
    state = lostInSpaceEngine.tick(state, LOST_CORRECT_FEEDBACK_MS);
    expect(lostInSpaceEngine.getHudState(state).guidanceText).toBe(
      COPY.games.lostInSpace.tutorialP2Step2,
    );
    state = pick(state, 'ufo');
    state = lostInSpaceEngine.tick(state, LOST_CORRECT_FEEDBACK_MS);
    expect(state.pool).toHaveLength(5);
    expect(state.pool[4]).toBe('telescope');
    expect(lostInSpaceEngine.getHudState(state).guidanceText).toBe(
      COPY.games.lostInSpace.tutorialP2Step3,
    );
    state = pick(state, 'star');
    expect(state.lastOutcome).toBe('correct');
    expect(state.tutorialComplete).toBe(false);
    expect(state.phaseRemainingMs).toBe(LOST_CORRECT_FEEDBACK_MS);

    state = lostInSpaceEngine.tick(state, LOST_CORRECT_FEEDBACK_MS);
    expect(state.tutorialComplete).toBe(true);
    expect(state.step).toBe('complete');
    expect(lostInSpaceEngine.getSummary(state)).toEqual({
      score: 0,
      avgResponseMs: null,
      correct: 0,
      wrong: 0,
      miss: 0,
      tutorialComplete: true,
    });
    expect(lostInSpaceEngine.getHudState(state).isStageClockActive).toBe(false);
    expect(getTestSnapshot(state)).toMatchObject({
      mode: 'tutorial',
      step: 'complete',
      phase: 'feedback',
      lastOutcome: 'correct',
    });
  });
});
