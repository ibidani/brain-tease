import { beforeEach, describe, expect, it } from 'vitest';
import type { Level, StageResult } from '@/lib/engine/types';
import { selectIsPaused, useTrainingStore } from '@/lib/store/trainingStore';

function reset(level: Level = 'basic', seed = 1) {
  const store = useTrainingStore.getState();
  store.initSession(level, seed);
  useTrainingStore.getState().setRotateOverlayVisible(false);
}

function result(score: number): StageResult {
  return { score, avgResponseMs: 1200, correct: 5, wrong: 1, miss: 0 };
}

const store = () => useTrainingStore.getState();

beforeEach(() => {
  reset();
});

describe('useTrainingStore session lifecycle', () => {
  it('initializes clean state and resets across levels with exact durations', () => {
    const expected: Array<[Level, number]> = [
      ['basic', 35_000],
      ['advanced', 40_000],
      ['difficult', 45_000],
    ];

    const versionBefore = store().sessionVersion;

    for (const [level, durationMs] of expected) {
      store().initSession(level, 777);
      const s = store();
      expect(s.level).toBe(level);
      expect(s.seed).toBe(777);
      expect(s.timerMsRemaining).toBe(durationMs);
      expect(s.phase).toBe('overview');
      expect(s.stageIndex).toBe(0);
      expect(s.stageResults).toEqual([null, null, null, null, null]);
      expect(s.stageScores).toEqual([null, null, null, null, null]);
      expect(s.overallScore).toBeNull();
      expect(s.redoLeft).toEqual([2, 2, 2, 2, 2]);
      expect(s.retryCounts).toEqual([0, 0, 0, 0, 0]);
      expect(s.introSkipsLeft).toBe(2);
      expect(s.countdownValue).toBeNull();
      expect(s.activeModal).toBeNull();
    }

    // Mutate session, then re-init resets progress and bumps sessionVersion.
    store().completePractice(result(80));
    store().continueFromSummary();
    expect(store().stageIndex).toBe(1);
    expect(store().phase).toBe('overview-between');

    const beforeReinit = store().sessionVersion;
    store().initSession('advanced', 42);
    const s = store();
    expect(s.level).toBe('advanced');
    expect(s.seed).toBe(42);
    expect(s.timerMsRemaining).toBe(40_000);
    expect(s.phase).toBe('overview');
    expect(s.stageIndex).toBe(0);
    expect(s.stageScores).toEqual([null, null, null, null, null]);
    expect(s.introSkipsLeft).toBe(2);
    expect(s.sessionVersion).toBe(beforeReinit + 1);
    expect(beforeReinit).toBeGreaterThan(versionBefore);
  });
});

describe('useTrainingStore intro skips', () => {
  it('decrements introSkipsLeft to 0 and blocks further skips', () => {
    expect(store().introSkipsLeft).toBe(2);

    store().skipIntroToPractice();
    expect(store().introSkipsLeft).toBe(1);
    expect(store().phase).toBe('countdown');
    expect(store().countdownValue).toBe(3);
    expect(store().timerMsRemaining).toBe(35_000);

    store().skipIntroToPractice();
    expect(store().introSkipsLeft).toBe(0);

    store().skipIntroToPractice();
    expect(store().introSkipsLeft).toBe(0);
    expect(store().phase).toBe('countdown');
  });

  it('does not consume introSkipsLeft when skipping the tutorial', () => {
    store().skipTutorialToPractice();
    expect(store().introSkipsLeft).toBe(2);
    expect(store().phase).toBe('countdown');
    expect(store().countdownValue).toBe(3);
  });
});

describe('useTrainingStore stage progression', () => {
  it('routes stages 1–3 through overview-between and stage 4 through video', () => {
    reset('basic', 123);

    // Stage 1 (index 0) -> overview-between pointing to index 1
    store().completePractice(result(86.666));
    expect(store().phase).toBe('stage-summary');
    expect(store().stageScores[0]).toBe(86.67);
    expect(store().overallScore).toBeNull();
    store().continueFromSummary();
    expect(store().phase).toBe('overview-between');
    expect(store().stageIndex).toBe(1);

    // Stage 2 (index 1) -> overview-between pointing to index 2
    store().completePractice(result(57.3));
    store().continueFromSummary();
    expect(store().phase).toBe('overview-between');
    expect(store().stageIndex).toBe(2);

    // Stage 3 (index 2) -> overview-between pointing to index 3
    store().completePractice(result(100));
    store().continueFromSummary();
    expect(store().phase).toBe('overview-between');
    expect(store().stageIndex).toBe(3);

    // Stage 4 (index 3) -> promo video gate -> finishVideo -> index 4 overview-between
    store().completePractice(result(0));
    store().continueFromSummary();
    expect(store().phase).toBe('video');
    expect(store().stageIndex).toBe(3);
    store().finishVideo();
    expect(store().phase).toBe('overview-between');
    expect(store().stageIndex).toBe(4);

    // Stage 5 (index 4) -> final-overview with mean of 5 raw scores, rounded to 2 decimals
    store().completePractice(result(100));
    store().continueFromSummary();
    expect(store().phase).toBe('final-overview');
    expect(store().stageIndex).toBe(4);
    // round2((86.67 + 57.3 + 100 + 0 + 100) / 5) = round2(68.794) = 68.79
    expect(store().overallScore).toBe(68.79);
  });
});

describe('useTrainingStore retry', () => {
  it('decrements redoLeft, increments retryCounts, and overwrites the stage score', () => {
    reset('basic', 5);
    store().completePractice(result(50));
    expect(store().stageScores[0]).toBe(50);
    expect(store().redoLeft[0]).toBe(2);
    expect(store().retryCounts[0]).toBe(0);

    store().retryStage();
    expect(store().redoLeft[0]).toBe(1);
    expect(store().retryCounts[0]).toBe(1);
    expect(store().phase).toBe('countdown');
    expect(store().countdownValue).toBe(3);
    expect(store().timerMsRemaining).toBe(35_000);

    store().completePractice(result(80));
    expect(store().stageScores[0]).toBe(80);
    expect(store().stageResults[0]?.score).toBe(80);
    expect(store().phase).toBe('stage-summary');

    store().retryStage();
    expect(store().redoLeft[0]).toBe(0);
    expect(store().retryCounts[0]).toBe(2);

    store().completePractice(result(95));
    expect(store().stageScores[0]).toBe(95);

    // Blocked once redoLeft reaches 0
    store().retryStage();
    expect(store().redoLeft[0]).toBe(0);
    expect(store().retryCounts[0]).toBe(2);
    expect(store().phase).toBe('stage-summary');

    // Other stages untouched
    expect(store().redoLeft.slice(1)).toEqual([2, 2, 2, 2]);
    expect(store().retryCounts.slice(1)).toEqual([0, 0, 0, 0]);
  });
});

describe('useTrainingStore modals & pause selector', () => {
  it('only opens pause/help modals during tutorial or practice', () => {
    reset();
    expect(store().activeModal).toBeNull();

    // overview: blocked
    store().openModal('pause');
    expect(store().activeModal).toBeNull();

    // stage-intro: blocked
    store().startStageFromOverview();
    expect(store().phase).toBe('stage-intro');
    store().openModal('help');
    expect(store().activeModal).toBeNull();

    // tutorial: allowed
    store().startTutorial();
    expect(store().phase).toBe('tutorial');
    store().openModal('pause');
    expect(store().activeModal).toBe('pause');
    expect(store().phase).toBe('tutorial');
    store().closeModal();
    expect(store().activeModal).toBeNull();

    store().openModal('help');
    expect(store().activeModal).toBe('help');
    expect(store().phase).toBe('tutorial');

    // countdown: blocked and clears modal
    store().skipTutorialToPractice();
    expect(store().phase).toBe('countdown');
    expect(store().activeModal).toBeNull();
    store().openModal('pause');
    expect(store().activeModal).toBeNull();

    // practice: allowed
    store().beginPractice();
    expect(store().phase).toBe('practice');
    store().openModal('pause');
    expect(store().activeModal).toBe('pause');
    expect(store().phase).toBe('practice');
  });

  it('reflects activeModal or rotateOverlayVisible in selectIsPaused without changing phase', () => {
    reset();
    store().startStageFromOverview();
    store().startTutorial();
    store().beginPractice();

    expect(store().phase).toBe('practice');
    expect(selectIsPaused(store())).toBe(false);

    store().openModal('help');
    expect(selectIsPaused(store())).toBe(true);
    expect(store().phase).toBe('practice');

    store().closeModal();
    expect(selectIsPaused(store())).toBe(false);

    store().setRotateOverlayVisible(true);
    expect(store().rotateOverlayVisible).toBe(true);
    expect(store().activeModal).toBeNull();
    expect(selectIsPaused(store())).toBe(true);
    expect(store().phase).toBe('practice');

    store().setRotateOverlayVisible(false);
    expect(selectIsPaused(store())).toBe(false);
    expect(store().phase).toBe('practice');
  });
});
