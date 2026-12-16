import { describe, expect, it } from 'vitest';
import { getStagesForLevel, type MissingPieceParams } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import { getItemsForDomain } from '@/lib/games/items';
import {
  G1_CURTAIN_MS,
  G1_FEEDBACK_MS,
  G1_TUTORIAL_REMEMBER_DELAY_MS,
  getTestSnapshot,
  missingPieceEngine,
  type MissingPieceState,
} from './engine';

const LEVELS = ['basic', 'advanced', 'difficult'] as const;
type Level = (typeof LEVELS)[number];

function paramsFor(level: Level): MissingPieceParams {
  const stage = getStagesForLevel(level)[0];
  if (!stage) throw new Error('missing missing-piece stage');
  return stage.params as MissingPieceParams;
}

function initPractice(level: Level, seed: number): MissingPieceState {
  return missingPieceEngine.init({
    params: paramsFor(level),
    mode: 'practice',
    seed,
    durationMs: 35_000,
  });
}

describe('missingPieceEngine — practice', () => {
  it('generates unique trials with disjoint distractors across all 3 domains', () => {
    expect(getItemsForDomain('letters-numbers')).toHaveLength(57);
    expect(getItemsForDomain('fruits-vegetables')).toHaveLength(18);
    const mandalas = getItemsForDomain('mandalas');
    expect(mandalas).toHaveLength(24);
    for (const mandala of mandalas) {
      expect(mandala.mandala).toBeDefined();
      const petalCount = mandala.mandala?.petalCount ?? 0;
      expect(petalCount).toBeGreaterThanOrEqual(6);
      expect(petalCount).toBeLessThanOrEqual(14);
    }

    for (const level of LEVELS) {
      const params = paramsFor(level);
      const domainIds = new Set(getItemsForDomain(params.domain).map((item) => item.id));

      for (let seed = 1; seed <= 8; seed += 1) {
        let state = initPractice(level, seed);

        for (let trial = 0; trial < 4; trial += 1) {
          const { shownIds, targetId, optionIds, quantity } = state;
          expect(shownIds).toHaveLength(quantity);
          expect(new Set(shownIds).size).toBe(quantity);
          expect(shownIds).toContain(targetId);
          expect(new Set(optionIds).size).toBe(optionIds.length);
          expect(optionIds).toContain(targetId);

          const distractors = optionIds.filter((id) => id !== targetId);
          expect(distractors).toHaveLength(quantity === 2 ? 1 : 2);
          for (const distractor of distractors) {
            expect(domainIds.has(distractor)).toBe(true);
            expect(shownIds.includes(distractor)).toBe(false);
          }

          expect(state.phase).toBe('exposure');
          state = missingPieceEngine.tick(state, params.exposureMs);
          expect(state.phase).toBe('curtain');
          state = missingPieceEngine.tick(state, G1_CURTAIN_MS);
          expect(state.phase).toBe('recall');
          state = missingPieceEngine.input(state, {
            type: 'select-option',
            optionId: state.targetId,
          });
          expect(state.phase).toBe('feedback');
          state = missingPieceEngine.tick(state, G1_FEEDBACK_MS);
          expect(state.phase).toBe('exposure');
        }
      }
    }
  });

  it('runs exposure → curtain (500ms) → recall → feedback (700ms) and scores correctly', () => {
    const params = paramsFor('basic');
    let state = initPractice('basic', 42);

    const hud = missingPieceEngine.getHudState(state);
    expect(hud.isStageClockActive).toBe(true);
    expect(hud.hearts).toBeNull();
    expect(hud.maxHearts).toBeNull();
    expect(hud.guidanceText).toBe(COPY.games.missingPiece.exposureGuidance);
    expect(state.phase).toBe('exposure');
    expect(state.phaseRemainingMs).toBe(params.exposureMs);

    state = missingPieceEngine.tick(state, params.exposureMs - 100);
    expect(state.phase).toBe('exposure');
    expect(state.phaseRemainingMs).toBe(100);
    state = missingPieceEngine.tick(state, 100);
    expect(state.phase).toBe('curtain');
    expect(state.phaseRemainingMs).toBe(G1_CURTAIN_MS);

    state = missingPieceEngine.tick(state, 400);
    expect(state.phase).toBe('curtain');
    expect(state.phaseRemainingMs).toBe(100);
    state = missingPieceEngine.tick(state, 100);
    expect(state.phase).toBe('recall');
    expect(state.phaseRemainingMs).toBe(params.answerWindowMs);
    expect(state.recallElapsedMs).toBe(0);

    state = missingPieceEngine.tick(state, 1200);
    expect(state.phase).toBe('recall');
    expect(state.recallElapsedMs).toBe(1200);
    expect(state.phaseRemainingMs).toBe(params.answerWindowMs - 1200);

    const target = state.targetId;
    const wrongOption = state.optionIds.find((id) => id !== target);
    expect(wrongOption).toBeDefined();

    state = missingPieceEngine.input(state, { type: 'select-option', optionId: target });
    expect(state.phase).toBe('feedback');
    expect(state.phaseRemainingMs).toBe(G1_FEEDBACK_MS);
    expect(state.lastOutcome).toBe('correct');
    expect(state.correct).toBe(1);
    expect(state.streak).toBe(1);
    expect(state.lastCue?.cue).toBe('correct');

    const ignored = missingPieceEngine.input(state, {
      type: 'select-option',
      optionId: wrongOption ?? target,
    });
    expect(ignored).toBe(state);

    expect(missingPieceEngine.getSummary(state)).toMatchObject({
      score: 100,
      avgResponseMs: 1200,
      correct: 1,
      wrong: 0,
      miss: 0,
      tutorialComplete: false,
    });

    state = missingPieceEngine.tick(state, G1_FEEDBACK_MS);
    expect(state.phase).toBe('exposure');
    expect(state.phaseRemainingMs).toBe(params.exposureMs);
  });

  it('increments quantity after 2 consecutive correct trials, caps at maxQuantity, and resets on wrong', () => {
    let state = initPractice('basic', 7);

    const finishTrial = (current: MissingPieceState, correct: boolean): MissingPieceState => {
      let next = missingPieceEngine.tick(current, current.phaseRemainingMs);
      expect(next.phase).toBe('curtain');
      next = missingPieceEngine.tick(next, next.phaseRemainingMs);
      expect(next.phase).toBe('recall');
      next = missingPieceEngine.tick(next, 500);
      expect(next.phase).toBe('recall');

      const pick = correct
        ? next.targetId
        : next.optionIds.find((id) => id !== next.targetId);
      if (pick === undefined) throw new Error('missing option');

      next = missingPieceEngine.input(next, { type: 'select-option', optionId: pick });
      expect(next.phase).toBe('feedback');
      next = missingPieceEngine.tick(next, G1_FEEDBACK_MS);
      expect(next.phase).toBe('exposure');
      return next;
    };

    expect(state.quantity).toBe(2);
    state = finishTrial(state, true);
    expect(state.quantity).toBe(2);
    state = finishTrial(state, true);
    expect(state.quantity).toBe(3);
    state = finishTrial(state, true);
    expect(state.quantity).toBe(3);
    state = finishTrial(state, false);
    expect(state.quantity).toBe(3);
    expect(state.streak).toBe(0);
    state = finishTrial(state, true);
    expect(state.quantity).toBe(3);
    state = finishTrial(state, true);
    expect(state.quantity).toBe(4);
    state = finishTrial(state, true);
    expect(state.quantity).toBe(4);
    state = finishTrial(state, true);
    expect(state.quantity).toBe(4);
  });

  it('records a miss when the recall window expires', () => {
    const params = paramsFor('basic');
    let state = initPractice('basic', 99);

    state = missingPieceEngine.tick(state, params.exposureMs + G1_CURTAIN_MS);
    expect(state.phase).toBe('recall');
    expect(state.phaseRemainingMs).toBe(params.answerWindowMs);

    state = missingPieceEngine.tick(state, params.answerWindowMs - 100);
    expect(state.phase).toBe('recall');
    expect(state.phaseRemainingMs).toBe(100);

    state = missingPieceEngine.tick(state, 100);
    expect(state.phase).toBe('feedback');
    expect(state.lastOutcome).toBe('miss');
    expect(state.miss).toBe(1);
    expect(state.streak).toBe(0);
    expect(state.consecutiveCorrect).toBe(0);
    expect(state.phaseRemainingMs).toBe(G1_FEEDBACK_MS);
    expect(state.lastCue?.cue).toBe('miss');

    expect(getTestSnapshot(state)).toEqual({
      mode: 'practice',
      phase: 'feedback',
      quantity: 2,
      shownIds: state.shownIds,
      targetId: state.targetId,
      optionIds: state.optionIds,
      phaseRemainingMs: G1_FEEDBACK_MS,
      lastOutcome: 'miss',
    });
    expect(missingPieceEngine.getSummary(state)).toMatchObject({
      score: 0,
      avgResponseMs: null,
      correct: 0,
      wrong: 0,
      miss: 1,
    });
  });
});

describe('missingPieceEngine — fixed scripted tutorial', () => {
  it('walks intro → Trial A (wrong retry + correct advance) → Trial B (8, B, L) → tutorialComplete with score untouched', () => {
    const params = paramsFor('difficult');
    let state = missingPieceEngine.init({
      params,
      mode: 'tutorial',
      seed: 123_456,
      durationMs: 45_000,
    });

    expect(state.phase).toBe('tutorial-intro');
    expect(getTestSnapshot(state)).toMatchObject({
      mode: 'tutorial',
      phase: 'tutorial-intro',
      shownIds: [],
      targetId: '',
      optionIds: [],
    });
    const introHud = missingPieceEngine.getHudState(state);
    expect(introHud.isStageClockActive).toBe(false);
    expect(introHud.hearts).toBeNull();
    expect(introHud.maxHearts).toBeNull();
    expect(introHud.guidanceText).toBe(COPY.games.missingPiece.tutorialIntro);
    expect(missingPieceEngine.input(state, { type: 'confirm-remember' })).toBe(state);

    state = missingPieceEngine.input(state, { type: 'tutorial-continue' });
    expect(state.phase).toBe('exposure');
    expect(state.tutorialStep).toBe('trial-a');
    expect(state.quantity).toBe(2);
    expect(state.shownIds).toEqual(['digit-6', 'digit-8']);
    expect(state.targetId).toBe('digit-8');
    expect(state.optionIds).toEqual(['latin-N', 'digit-8']);
    expect(missingPieceEngine.getHudState(state).guidanceText).toBe(
      COPY.games.missingPiece.tutorialIntro,
    );

    expect(state.canConfirmRemember).toBe(false);
    expect(missingPieceEngine.input(state, { type: 'confirm-remember' })).toBe(state);
    state = missingPieceEngine.tick(state, G1_TUTORIAL_REMEMBER_DELAY_MS - 100);
    expect(state.canConfirmRemember).toBe(false);
    state = missingPieceEngine.tick(state, 100);
    expect(state.canConfirmRemember).toBe(true);
    state = missingPieceEngine.tick(state, 5000);
    expect(state.phase).toBe('exposure');

    state = missingPieceEngine.input(state, { type: 'confirm-remember' });
    expect(state.phase).toBe('curtain');
    expect(state.phaseRemainingMs).toBe(G1_CURTAIN_MS);
    state = missingPieceEngine.tick(state, G1_CURTAIN_MS);
    expect(state.phase).toBe('recall');
    state = missingPieceEngine.tick(state, 10_000);
    expect(state.phase).toBe('recall');

    // Wrong choice on Trial A → retry Trial A without penalty.
    state = missingPieceEngine.input(state, { type: 'select-option', optionId: 'latin-N' });
    expect(state.phase).toBe('feedback');
    expect(state.lastOutcome).toBe('wrong');
    expect(missingPieceEngine.getHudState(state).guidanceText).toBe(
      COPY.common.tryAgainShort,
    );
    expect(state.wrong).toBe(0);
    state = missingPieceEngine.tick(state, G1_FEEDBACK_MS);
    expect(state.phase).toBe('exposure');
    expect(state.tutorialStep).toBe('trial-a');
    expect(state.canConfirmRemember).toBe(false);
    expect(state.shownIds).toEqual(['digit-6', 'digit-8']);
    expect(state.optionIds).toEqual(['latin-N', 'digit-8']);

    // Correct choice on Trial A → Trial B.
    state = missingPieceEngine.tick(state, G1_TUTORIAL_REMEMBER_DELAY_MS);
    state = missingPieceEngine.input(state, { type: 'confirm-remember' });
    state = missingPieceEngine.tick(state, G1_CURTAIN_MS);
    state = missingPieceEngine.input(state, { type: 'select-option', optionId: 'digit-8' });
    expect(state.lastOutcome).toBe('correct');
    expect(state.correct).toBe(0);
    state = missingPieceEngine.tick(state, G1_FEEDBACK_MS);

    expect(state.phase).toBe('exposure');
    expect(state.tutorialStep).toBe('trial-b');
    expect(state.quantity).toBe(3);
    expect(state.shownIds).toEqual(['digit-8', 'latin-B', 'latin-L']);
    expect(state.targetId).toBe('digit-8');
    expect(state.optionIds).toEqual(['digit-8', 'digit-1', 'digit-3']);
    expect(missingPieceEngine.getHudState(state).guidanceText).toBe(
      COPY.games.missingPiece.tutorialTrialBGuidance,
    );

    // Wrong choice on Trial B → retry Trial B.
    state = missingPieceEngine.tick(state, G1_TUTORIAL_REMEMBER_DELAY_MS);
    expect(state.canConfirmRemember).toBe(true);
    state = missingPieceEngine.input(state, { type: 'confirm-remember' });
    state = missingPieceEngine.tick(state, G1_CURTAIN_MS);
    expect(state.phase).toBe('recall');
    state = missingPieceEngine.input(state, { type: 'select-option', optionId: 'digit-1' });
    expect(state.lastOutcome).toBe('wrong');
    state = missingPieceEngine.tick(state, G1_FEEDBACK_MS);
    expect(state.phase).toBe('exposure');
    expect(state.tutorialStep).toBe('trial-b');
    expect(state.targetId).toBe('digit-8');

    // Correct choice on Trial B → tutorialComplete.
    state = missingPieceEngine.tick(state, G1_TUTORIAL_REMEMBER_DELAY_MS);
    state = missingPieceEngine.input(state, { type: 'confirm-remember' });
    state = missingPieceEngine.tick(state, G1_CURTAIN_MS);
    state = missingPieceEngine.input(state, { type: 'select-option', optionId: 'digit-8' });
    expect(state.lastOutcome).toBe('correct');
    expect(state.tutorialComplete).toBe(false);
    state = missingPieceEngine.tick(state, G1_FEEDBACK_MS);
    expect(state.tutorialComplete).toBe(true);

    expect(missingPieceEngine.getSummary(state)).toEqual({
      score: 0,
      avgResponseMs: null,
      correct: 0,
      wrong: 0,
      miss: 0,
      tutorialComplete: true,
    });
    expect(missingPieceEngine.getHudState(state).isStageClockActive).toBe(false);
    expect(getTestSnapshot(state)).toMatchObject({
      mode: 'tutorial',
      phase: 'feedback',
      quantity: 3,
      targetId: 'digit-8',
      lastOutcome: 'correct',
    });
  });
});
