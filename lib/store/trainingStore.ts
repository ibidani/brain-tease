'use client';

import { create } from 'zustand';
import { getLevelDurationMs } from '@/lib/demo/levels';
import { computeOverallScore, round2 } from '@/lib/demo/scoring';
import type { Level, StageResult, TrainingPhase } from '@/lib/engine/types';

export type ActiveModal = 'pause' | 'help' | null;

export interface TrainingState {
  level: Level;
  seed: number;
  phase: TrainingPhase;
  stageIndex: number; // 0..4
  stageResults: (StageResult | null)[];
  stageScores: (number | null)[];
  overallScore: number | null;
  redoLeft: number[];
  retryCounts: number[];
  introSkipsLeft: number;
  timerMsRemaining: number;
  countdownValue: 3 | 2 | 1 | null;
  activeModal: ActiveModal;
  rotateOverlayVisible: boolean;
  sessionVersion: number;

  // Actions
  initSession: (level: Level, seed: number) => void;
  initStandaloneStage: (
    level: Level,
    stageIndex: number,
    seed: number,
    skipTutorial: boolean,
  ) => void;
  startStageFromOverview: () => void;
  startTutorial: () => void;
  skipIntroToPractice: () => void;
  skipTutorialToPractice: () => void;
  finishTutorialToCountdown: () => void;
  setCountdownValue: (value: 3 | 2 | 1 | null) => void;
  beginPractice: () => void;
  setTimerMsRemaining: (ms: number) => void;
  completePractice: (result: StageResult) => void;
  retryStage: () => void;
  continueFromSummary: () => void;
  finishVideo: () => void;
  openModal: (modal: Exclude<ActiveModal, null>) => void;
  closeModal: () => void;
  setRotateOverlayVisible: (visible: boolean) => void;
}

function createInitialSession(level: Level, seed: number) {
  const durationMs = getLevelDurationMs(level);
  return {
    level,
    seed,
    phase: 'overview' as TrainingPhase,
    stageIndex: 0,
    stageResults: [null, null, null, null, null] as (StageResult | null)[],
    stageScores: [null, null, null, null, null] as (number | null)[],
    overallScore: null as number | null,
    redoLeft: [2, 2, 2, 2, 2],
    retryCounts: [0, 0, 0, 0, 0],
    introSkipsLeft: 2,
    timerMsRemaining: durationMs,
    countdownValue: null as 3 | 2 | 1 | null,
    activeModal: null as ActiveModal,
  };
}

export const useTrainingStore = create<TrainingState>()((set, get) => ({
  ...createInitialSession('basic', 1),
  rotateOverlayVisible: false,
  sessionVersion: 0,

  initSession: (level, seed) =>
    set((state) => ({
      ...createInitialSession(level, seed),
      rotateOverlayVisible: state.rotateOverlayVisible,
      sessionVersion: state.sessionVersion + 1,
    })),

  initStandaloneStage: (level, stageIndex, seed, skipTutorial) =>
    set((state) => ({
      ...createInitialSession(level, seed),
      stageIndex: Math.max(0, Math.min(4, stageIndex)),
      phase: skipTutorial ? 'countdown' : 'tutorial',
      countdownValue: skipTutorial ? 3 : null,
      redoLeft: [99, 99, 99, 99, 99],
      rotateOverlayVisible: state.rotateOverlayVisible,
      sessionVersion: state.sessionVersion + 1,
    })),

  startStageFromOverview: () => {
    const { phase } = get();
    if (phase === 'overview' || phase === 'overview-between') {
      set({
        phase: 'stage-intro',
        activeModal: null,
        countdownValue: null,
      });
    }
  },

  startTutorial: () => {
    const { level } = get();
    set({
      phase: 'tutorial',
      activeModal: null,
      countdownValue: null,
      timerMsRemaining: getLevelDurationMs(level),
    });
  },

  skipIntroToPractice: () => {
    const { introSkipsLeft, level } = get();
    if (introSkipsLeft <= 0) return;
    set({
      introSkipsLeft: introSkipsLeft - 1,
      phase: 'countdown',
      countdownValue: 3,
      activeModal: null,
      timerMsRemaining: getLevelDurationMs(level),
    });
  },

  skipTutorialToPractice: () => {
    const { level } = get();
    set({
      phase: 'countdown',
      countdownValue: 3,
      activeModal: null,
      timerMsRemaining: getLevelDurationMs(level),
    });
  },

  finishTutorialToCountdown: () => {
    const { level } = get();
    set({
      phase: 'countdown',
      countdownValue: 3,
      activeModal: null,
      timerMsRemaining: getLevelDurationMs(level),
    });
  },

  setCountdownValue: (countdownValue) => set({ countdownValue }),

  beginPractice: () => {
    const { level } = get();
    set({
      phase: 'practice',
      countdownValue: null,
      activeModal: null,
      timerMsRemaining: getLevelDurationMs(level),
    });
  },

  setTimerMsRemaining: (ms) =>
    set({ timerMsRemaining: Math.max(0, Math.round(ms)) }),

  completePractice: (result) => {
    const { stageIndex, stageResults, stageScores } = get();
    const roundedScore = round2(result.score);
    const normalizedResult: StageResult = {
      ...result,
      score: roundedScore,
    };

    const nextResults = [...stageResults];
    nextResults[stageIndex] = normalizedResult;

    const nextScores = [...stageScores];
    nextScores[stageIndex] = roundedScore;

    const nextOverall = computeOverallScore(nextScores);

    set({
      phase: 'stage-summary',
      stageResults: nextResults,
      stageScores: nextScores,
      overallScore: nextOverall,
      timerMsRemaining: 0,
      countdownValue: null,
      activeModal: null,
    });
  },

  retryStage: () => {
    const { stageIndex, redoLeft, retryCounts, level } = get();
    const left = redoLeft[stageIndex] ?? 0;
    if (left <= 0) return;

    const nextRedo = [...redoLeft];
    nextRedo[stageIndex] = left - 1;

    const nextRetries = [...retryCounts];
    nextRetries[stageIndex] = (retryCounts[stageIndex] ?? 0) + 1;

    set({
      redoLeft: nextRedo,
      retryCounts: nextRetries,
      phase: 'countdown',
      countdownValue: 3,
      activeModal: null,
      timerMsRemaining: getLevelDurationMs(level),
    });
  },

  continueFromSummary: () => {
    const { stageIndex, level } = get();
    const durationMs = getLevelDurationMs(level);

    if (stageIndex === 3) {
      // After Stage 4 (index 3) -> promo video gate
      set({
        phase: 'video',
        activeModal: null,
        timerMsRemaining: durationMs,
      });
      return;
    }

    if (stageIndex >= 4) {
      // After Stage 5 (index 4) -> final overview
      set({
        phase: 'final-overview',
        activeModal: null,
        timerMsRemaining: durationMs,
      });
      return;
    }

    // After Stages 1, 2, 3 -> overview-between pointing to next stage
    set({
      stageIndex: stageIndex + 1,
      phase: 'overview-between',
      activeModal: null,
      timerMsRemaining: durationMs,
    });
  },

  finishVideo: () => {
    const { level } = get();
    set({
      stageIndex: 4,
      phase: 'overview-between',
      activeModal: null,
      timerMsRemaining: getLevelDurationMs(level),
    });
  },

  openModal: (modal) => {
    const { phase } = get();
    if (phase !== 'tutorial' && phase !== 'practice') return;
    set({ activeModal: modal });
  },

  closeModal: () => set({ activeModal: null }),

  setRotateOverlayVisible: (rotateOverlayVisible) => set({ rotateOverlayVisible }),
}));

export function selectIsPaused(state: TrainingState): boolean {
  return state.activeModal !== null || state.rotateOverlayVisible;
}
