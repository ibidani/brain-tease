'use client';

import { useCallback, useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useReducedMotion } from 'motion/react';
import { GAME_REGISTRY } from '@/components/games/registry';
import { StarfieldBackground } from '@/components/ui/StarfieldBackground';
import { narrationController } from '@/lib/audio/narration';
import { soundPlayer } from '@/lib/audio/sound';
import { getStageConfig, getStagesForLevel } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import { useTrainingKeyboard } from '@/lib/engine/keyboard';
import {
  derivePracticeSeed,
  deriveTutorialSeed,
  generateRandomSeed,
  parseSeedParam,
} from '@/lib/engine/seed';
import type { EngineSummary, Level, StageId } from '@/lib/engine/types';
import { useGameRuntime } from '@/lib/engine/useGameRuntime';
import { TEXT_SIZE_SCALE, useSettingsStore } from '@/lib/store/settingsStore';
import { selectIsPaused, useTrainingStore } from '@/lib/store/trainingStore';
import { CountdownOverlay } from './CountdownOverlay';
import { GuidanceBar } from './GuidanceBar';
import { HelpModal } from './HelpModal';
import { HudBar } from './HudBar';
import { JourneyOverview, type JourneyPhase } from './JourneyOverview';
import { PauseModal } from './PauseModal';
import { RotateOverlay } from './RotateOverlay';
import { StageIntroCard } from './StageIntroCard';
import { StageSummaryModal } from './StageSummaryModal';
import { TutorialFinishOverlay } from './TutorialFinishOverlay';
import { VideoGate } from './VideoGate';

export interface TrainingRootProps {
  level: Level;
}

const OPTIONAL_FEEDBACK_MESSAGES = new Set<string>([
  COPY.common.correctShort,
  COPY.common.greatShort,
  COPY.common.missShort,
  COPY.common.tryAgainShort,
  COPY.games.rolling.wrongEmpty,
  COPY.games.rolling.wrongDistractor,
  COPY.games.rolling.wrongNogo,
  COPY.games.rolling.wrongTooEarly,
  COPY.games.lostInSpace.wrongPick,
  COPY.games.lostInSpace.timeoutMiss,
  COPY.games.fishTask.wrongFeedback,
  COPY.games.fishTask.timeoutPractice,
  COPY.games.busFaces.wrongDistractor,
]);

const DEFAULT_PRACTICE_GUIDANCE: Record<StageId, string> = {
  'missing-piece': COPY.games.missingPiece.recallGuidance,
  rolling: COPY.games.rolling.practiceGuidance,
  'lost-in-space': COPY.games.lostInSpace.practiceGuidance,
  'swim-with-the-flow': COPY.games.fishTask.practiceGuidance,
  'frequent-passenger': COPY.games.busFaces.busGuidance,
};

export function TrainingRoot({ level }: TrainingRootProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSeed = parseSeedParam(searchParams.get('seed'));
  const prefersReducedMotion = Boolean(useReducedMotion());

  const phase = useTrainingStore((s) => s.phase);
  const stageIndex = useTrainingStore((s) => s.stageIndex);
  const seed = useTrainingStore((s) => s.seed);
  const stageResults = useTrainingStore((s) => s.stageResults);
  const stageScores = useTrainingStore((s) => s.stageScores);
  const overallScore = useTrainingStore((s) => s.overallScore);
  const redoLeft = useTrainingStore((s) => s.redoLeft);
  const retryCounts = useTrainingStore((s) => s.retryCounts);
  const introSkipsLeft = useTrainingStore((s) => s.introSkipsLeft);
  const activeModal = useTrainingStore((s) => s.activeModal);
  const rotateOverlayVisible = useTrainingStore((s) => s.rotateOverlayVisible);
  const isPaused = useTrainingStore(selectIsPaused);
  const sessionVersion = useTrainingStore((s) => s.sessionVersion);

  const initSession = useTrainingStore((s) => s.initSession);
  const startStageFromOverview = useTrainingStore((s) => s.startStageFromOverview);
  const startTutorial = useTrainingStore((s) => s.startTutorial);
  const skipIntroToPractice = useTrainingStore((s) => s.skipIntroToPractice);
  const skipTutorialToPractice = useTrainingStore((s) => s.skipTutorialToPractice);
  const finishTutorialToCountdown = useTrainingStore((s) => s.finishTutorialToCountdown);
  const setCountdownValue = useTrainingStore((s) => s.setCountdownValue);
  const beginPractice = useTrainingStore((s) => s.beginPractice);
  const setTimerMsRemaining = useTrainingStore((s) => s.setTimerMsRemaining);
  const completePractice = useTrainingStore((s) => s.completePractice);
  const retryStage = useTrainingStore((s) => s.retryStage);
  const continueFromSummary = useTrainingStore((s) => s.continueFromSummary);
  const finishVideo = useTrainingStore((s) => s.finishVideo);
  const openModal = useTrainingStore((s) => s.openModal);
  const closeModal = useTrainingStore((s) => s.closeModal);
  const setRotateOverlayVisible = useTrainingStore((s) => s.setRotateOverlayVisible);

  const textSize = useSettingsStore((s) => s.textSize);
  const soundsOn = useSettingsStore((s) => s.soundsOn);
  const narrationOn = useSettingsStore((s) => s.narrationOn);
  const activeFeedback = useSettingsStore((s) => s.activeFeedback);
  const setFullscreen = useSettingsStore((s) => s.setFullscreen);

  // Reset session on mount / level change
  useEffect(() => {
    const resolvedSeed = initialSeed ?? generateRandomSeed();
    initSession(level, resolvedSeed);
    return () => {
      narrationController.cancel();
    };
  }, [level, initialSeed, initSession]);

  // Reset rotate overlay state (app now supports native portrait + landscape mobile play)
  useEffect(() => {
    setRotateOverlayVisible(false);
  }, [setRotateOverlayVisible]);

  // Keep fullscreen setting synced with live browser state
  useEffect(() => {
    const sync = () => {
      setFullscreen(Boolean(document.fullscreenElement));
    };
    sync();
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, [setFullscreen]);

  // Unlock Web Audio on the first user gesture (best effort)
  useEffect(() => {
    const unlock = () => soundPlayer.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const stages = useMemo(() => getStagesForLevel(level), [level]);
  const currentStage = useMemo(
    () => getStageConfig(level, stageIndex),
    [level, stageIndex],
  );
  const registered = GAME_REGISTRY[currentStage.id];
  const retryIndex = retryCounts[stageIndex] ?? 0;

  const activeSeed = useMemo(() => {
    if (phase === 'tutorial') {
      return deriveTutorialSeed(seed, level, currentStage.id);
    }
    return derivePracticeSeed(seed, level, currentStage.id, retryIndex);
  }, [phase, seed, level, currentStage.id, retryIndex]);

  const sessionKey = `${sessionVersion}:${level}:${currentStage.id}:${phase === 'tutorial' ? 'tutorial' : 'practice'}:${retryIndex}`;

  const handleCountdownTick = useCallback(
    (val: 3 | 2 | 1 | null) => {
      setCountdownValue(val);
      if (val !== null && soundsOn) {
        soundPlayer.play('countdown');
      }
    },
    [setCountdownValue, soundsOn],
  );

  const handlePracticeComplete = useCallback(
    (summary: EngineSummary) => {
      if (soundsOn) soundPlayer.play('finish');
      completePractice({
        score: summary.score,
        avgResponseMs: summary.avgResponseMs,
        correct: summary.correct,
        wrong: summary.wrong,
        miss: summary.miss,
      });
    },
    [completePractice, soundsOn],
  );

  const runtime = useGameRuntime({
    engine: registered.engine,
    params: currentStage.params as unknown,
    phase,
    seed: activeSeed,
    durationMs: currentStage.durationMs,
    isPaused,
    sessionKey,
    onCountdownTick: handleCountdownTick,
    onCountdownFinish: beginPractice,
    onTimerUpdate: setTimerMsRemaining,
    onPracticeComplete: handlePracticeComplete,
  });

  // Sound cues
  const lastCueSeqRef = useRef<number | null>(null);
  useEffect(() => {
    lastCueSeqRef.current = null;
  }, [sessionKey]);
  useEffect(() => {
    const lastCue = runtime.hud.lastCue;
    if (!lastCue) return;
    if (lastCueSeqRef.current === lastCue.seq) return;
    lastCueSeqRef.current = lastCue.seq;
    if (soundsOn) {
      soundPlayer.play(lastCue.cue);
    }
  }, [runtime.hud.lastCue, soundsOn]);

  // Narration (tutorial guidance only)
  const lastSpokenRef = useRef<string>('');
  useEffect(() => {
    if (phase !== 'tutorial' || !narrationOn || isPaused) {
      narrationController.cancel();
      if (phase !== 'tutorial' || !narrationOn) {
        lastSpokenRef.current = '';
      }
      return;
    }
    const text = runtime.hud.guidanceText.trim();
    if (text && text !== lastSpokenRef.current) {
      lastSpokenRef.current = text;
      narrationController.speak(text);
    }
  }, [phase, narrationOn, isPaused, runtime.hud.guidanceText]);

  const canPause = phase === 'tutorial' || phase === 'practice';
  const showTutorialFinish = phase === 'tutorial' && runtime.summary.tutorialComplete;

  const handleTogglePause = useCallback(() => {
    if (activeModal !== null) {
      closeModal();
    } else if (canPause && !showTutorialFinish) {
      openModal('pause');
    }
  }, [activeModal, canPause, showTutorialFinish, closeModal, openModal]);

  useTrainingKeyboard({
    enabled: true,
    canPause,
    isPaused,
    onTogglePause: handleTogglePause,
  });

  const handleExit = useCallback(() => {
    narrationController.cancel();
    router.push('/demo/select');
  }, [router]);

  const handleOverviewPrimary = useCallback(() => {
    if (phase === 'final-overview') {
      router.push('/demo/end');
    } else {
      startStageFromOverview();
    }
  }, [phase, router, startStageFromOverview]);

  const GameComponent = registered.Component;
  const currentResult = stageResults[stageIndex] ?? null;
  const isGameActive = phase === 'tutorial' || phase === 'practice';
  const journeyPhase: JourneyPhase | null =
    phase === 'overview' || phase === 'overview-between' || phase === 'final-overview'
      ? phase
      : null;

  const displayGuidanceText =
    phase === 'practice' &&
    !activeFeedback &&
    OPTIONAL_FEEDBACK_MESSAGES.has(runtime.hud.guidanceText)
      ? DEFAULT_PRACTICE_GUIDANCE[currentStage.id]
      : runtime.hud.guidanceText;

  return (
    <>
      <div
        data-text-size={textSize}
        style={{ '--text-scale': TEXT_SIZE_SCALE[textSize] } as CSSProperties}
        className="relative flex h-dvh w-full flex-col items-center justify-center p-0 sm:min-h-dvh sm:h-auto sm:p-2 min-[901px]:p-4"
      >
        <StarfieldBackground />

        <div className="relative flex h-full w-full max-w-[1280px] flex-col overflow-hidden bg-[#1B0B5E]/70 shadow-[var(--shadow-purple)] sm:h-[calc(100dvh-16px)] sm:rounded-[24px] sm:border sm:border-white/15 min-[901px]:h-[min(calc(100dvh-32px),760px)]">
          {/* Top guidance overlay: badge + single live region */}
          {isGameActive ? (
            <GuidanceBar
              text={displayGuidanceText}
              showTutorialBadge={phase === 'tutorial'}
            />
          ) : null}

          {/* Playfield */}
          <main className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden">
            {journeyPhase ? (
              <JourneyOverview
                phase={journeyPhase}
                level={level}
                stages={stages}
                stageIndex={stageIndex}
                stageScores={stageScores}
                overallScore={overallScore}
                reducedMotion={prefersReducedMotion}
                onPrimary={handleOverviewPrimary}
              />
            ) : null}

            {phase === 'stage-intro' ? (
              <StageIntroCard
                stage={currentStage}
                introSkipsLeft={introSkipsLeft}
                onStart={startTutorial}
                onSkip={skipIntroToPractice}
              />
            ) : null}

            {isGameActive ? (
              <div className="relative h-full w-full">
                <GameComponent
                  state={runtime.state}
                  params={currentStage.params as unknown}
                  mode={phase === 'tutorial' ? 'tutorial' : 'practice'}
                  isPaused={isPaused}
                  activeFeedback={activeFeedback}
                  reducedMotion={prefersReducedMotion}
                  dispatch={runtime.dispatch}
                />
              </div>
            ) : null}

            {phase === 'countdown' && runtime.countdownValue !== null ? (
              <CountdownOverlay
                value={runtime.countdownValue}
                reducedMotion={prefersReducedMotion}
              />
            ) : null}

            {phase === 'video' ? (
              <VideoGate isPaused={isPaused} onDone={finishVideo} />
            ) : null}
          </main>

          {/* Fixed bottom HUD bar */}
          <HudBar
            phase={phase}
            hud={runtime.hud}
            timerMsRemaining={runtime.timerMsRemaining}
            onSkipTutorial={skipTutorialToPractice}
            onOpenHelp={() => openModal('help')}
            onOpenOptions={() => openModal('pause')}
          />
        </div>
      {/* Stage summary modal */}
      <StageSummaryModal
        open={phase === 'stage-summary' && currentResult !== null}
        stageTitle={currentStage.title}
        result={currentResult}
        redoLeft={redoLeft[stageIndex] ?? 0}
        onRetry={retryStage}
        onContinue={continueFromSummary}
      />

      {/* Pause / options modal */}
      <PauseModal
        open={activeModal === 'pause'}
        onClose={closeModal}
        onExit={handleExit}
      />

      {/* Help modal */}
      <HelpModal
        open={activeModal === 'help'}
        helpText={currentStage.helpText}
        onClose={closeModal}
      />

      {/* Uniform tutorial finish overlay */}
      <TutorialFinishOverlay
        open={showTutorialFinish}
        onFinish={finishTutorialToCountdown}
      />

      {/* Portrait rotate overlay */}
      {rotateOverlayVisible ? (
        <RotateOverlay reducedMotion={prefersReducedMotion} />
      ) : null}
      </div>
    </>
  );
}
