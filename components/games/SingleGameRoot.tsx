'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { GAME_REGISTRY } from '@/components/games/registry';
import { CountdownOverlay } from '@/components/training/CountdownOverlay';
import { GuidanceBar } from '@/components/training/GuidanceBar';
import { HelpModal } from '@/components/training/HelpModal';
import { HudBar } from '@/components/training/HudBar';
import { PauseModal } from '@/components/training/PauseModal';
import { RotateOverlay } from '@/components/training/RotateOverlay';
import { TutorialFinishOverlay } from '@/components/training/TutorialFinishOverlay';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { StarfieldBackground } from '@/components/ui/StarfieldBackground';
import { narrationController } from '@/lib/audio/narration';
import { soundPlayer } from '@/lib/audio/sound';
import { getStageConfig, getStageIndexById, STAGE_IDS } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import { isValidLevel, LEVEL_META, LEVEL_ORDER } from '@/lib/demo/levels';
import { formatPercent, formatSeconds } from '@/lib/demo/scoring';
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
import { cn } from '@/lib/utils';

export interface SingleGameRootProps {
  stageId: StageId;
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

export function SingleGameRoot({ stageId }: SingleGameRootProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawLevel = searchParams.get('level');
  const level: Level = rawLevel && isValidLevel(rawLevel) ? rawLevel : 'basic';
  const initialSeed = parseSeedParam(searchParams.get('seed'));
  const rawQuick = searchParams.get('quick');
  const skipTutorial = rawQuick === '1' || rawQuick === 'true';
  const prefersReducedMotion = Boolean(useReducedMotion());
  const stageIndex = getStageIndexById(stageId);

  const phase = useTrainingStore((s) => s.phase);
  const seed = useTrainingStore((s) => s.seed);
  const stageResults = useTrainingStore((s) => s.stageResults);
  const retryCounts = useTrainingStore((s) => s.retryCounts);
  const activeModal = useTrainingStore((s) => s.activeModal);
  const rotateOverlayVisible = useTrainingStore((s) => s.rotateOverlayVisible);
  const isPaused = useTrainingStore(selectIsPaused);
  const sessionVersion = useTrainingStore((s) => s.sessionVersion);

  const initStandaloneStage = useTrainingStore((s) => s.initStandaloneStage);
  const skipTutorialToPractice = useTrainingStore((s) => s.skipTutorialToPractice);
  const finishTutorialToCountdown = useTrainingStore((s) => s.finishTutorialToCountdown);
  const setCountdownValue = useTrainingStore((s) => s.setCountdownValue);
  const beginPractice = useTrainingStore((s) => s.beginPractice);
  const setTimerMsRemaining = useTrainingStore((s) => s.setTimerMsRemaining);
  const completePractice = useTrainingStore((s) => s.completePractice);
  const retryStage = useTrainingStore((s) => s.retryStage);
  const openModal = useTrainingStore((s) => s.openModal);
  const closeModal = useTrainingStore((s) => s.closeModal);
  const setRotateOverlayVisible = useTrainingStore((s) => s.setRotateOverlayVisible);

  const textSize = useSettingsStore((s) => s.textSize);
  const soundsOn = useSettingsStore((s) => s.soundsOn);
  const narrationOn = useSettingsStore((s) => s.narrationOn);
  const activeFeedback = useSettingsStore((s) => s.activeFeedback);
  const setFullscreen = useSettingsStore((s) => s.setFullscreen);

  useEffect(() => {
    const resolvedSeed = initialSeed ?? generateRandomSeed();
    initStandaloneStage(level, stageIndex, resolvedSeed, skipTutorial);
    return () => {
      narrationController.cancel();
    };
  }, [level, stageIndex, initialSeed, skipTutorial, initStandaloneStage]);

  useEffect(() => {
    setRotateOverlayVisible(false);
  }, [setRotateOverlayVisible]);

  useEffect(() => {
    const sync = () => setFullscreen(Boolean(document.fullscreenElement));
    sync();
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, [setFullscreen]);

  useEffect(() => {
    const unlock = () => soundPlayer.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const currentStage = useMemo(
    () => getStageConfig(level, stageIndex),
    [level, stageIndex],
  );
  const registered = GAME_REGISTRY[stageId];
  const retryIndex = retryCounts[stageIndex] ?? 0;

  const activeSeed = useMemo(() => {
    if (phase === 'tutorial') {
      return deriveTutorialSeed(seed, level, stageId);
    }
    return derivePracticeSeed(seed, level, stageId, retryIndex);
  }, [phase, seed, level, stageId, retryIndex]);

  const sessionKey = `standalone:${sessionVersion}:${level}:${stageId}:${phase === 'tutorial' ? 'tutorial' : 'practice'}:${retryIndex}`;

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

  const handleExitToHub = useCallback(() => {
    narrationController.cancel();
    router.push('/');
  }, [router]);

  const GameComponent = registered.Component;
  const currentResult = stageResults[stageIndex] ?? null;
  const isGameActive = phase === 'tutorial' || phase === 'practice';
  const nextStageId = STAGE_IDS[(stageIndex + 1) % STAGE_IDS.length] ?? STAGE_IDS[0]!;

  const displayGuidanceText =
    phase === 'practice' &&
    !activeFeedback &&
    OPTIONAL_FEEDBACK_MESSAGES.has(runtime.hud.guidanceText)
      ? DEFAULT_PRACTICE_GUIDANCE[stageId]
      : runtime.hud.guidanceText;

  return (
    <div
      data-text-size={textSize}
      style={{ '--text-scale': TEXT_SIZE_SCALE[textSize] } as CSSProperties}
      className="relative flex h-dvh w-full flex-col items-center justify-center gap-0 p-0 sm:gap-2 sm:p-2 min-[901px]:gap-3 min-[901px]:p-4"
    >
      <StarfieldBackground />

      {/* Compact Standalone Top Bar */}
      <header className="flex w-full max-w-[1280px] shrink-0 flex-wrap items-center justify-between gap-2 bg-[#0B0824]/85 px-2.5 py-2 sm:bg-transparent sm:px-1 sm:py-0">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/20 sm:gap-2 sm:px-4 sm:text-sm"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>{COPY.hub.backToHub}</span>
          </Link>
          <h1 className="truncate text-base font-extrabold text-white sm:text-lg min-[901px]:text-2xl">
            {currentStage.title}
          </h1>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-white/15 bg-[#0B0824]/80 p-1">
          {LEVEL_ORDER.map((lvl) => {
            const meta = LEVEL_META[lvl];
            const active = lvl === level;
            return (
              <Link
                key={lvl}
                href={`/games/${stageId}?level=${lvl}${skipTutorial ? '&quick=1' : ''}`}
                aria-current={active ? 'page' : undefined}
                style={active ? { backgroundColor: meta.bgColor } : undefined}
                className={cn(
                  'inline-flex min-h-[36px] items-center justify-center rounded-full px-3 py-1 text-xs font-extrabold transition sm:px-3.5 sm:text-sm',
                  active
                    ? 'text-[#1B0B5E] shadow-sm'
                    : 'text-white/85 hover:bg-white/10 hover:text-white',
                )}
              >
                {meta.label}
              </Link>
            );
          })}
        </div>
      </header>

      {/* Main Game Frame */}
      <div className="relative flex min-h-0 w-full max-w-[1280px] flex-1 flex-col overflow-hidden bg-[#1B0B5E]/70 shadow-[var(--shadow-purple)] sm:rounded-[24px] sm:border sm:border-white/15 min-[901px]:max-h-[740px]">
        {isGameActive ? (
          <GuidanceBar
            text={displayGuidanceText}
            showTutorialBadge={phase === 'tutorial'}
          />
        ) : null}

        <main className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden">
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
        </main>

        <HudBar
          phase={phase}
          hud={runtime.hud}
          timerMsRemaining={runtime.timerMsRemaining}
          onSkipTutorial={skipTutorialToPractice}
          onOpenHelp={() => openModal('help')}
          onOpenOptions={() => openModal('pause')}
        />
      </div>

      {/* Standalone Summary Modal */}
      <Modal
        open={phase === 'stage-summary' && currentResult !== null}
        title={currentStage.title}
        maxWidthClass="max-w-[560px]"
        badge={
          <span className="inline-flex items-center gap-2 rounded-full border border-[#9BDBB2] bg-[#E3F8EB] px-4 py-1.5 text-sm font-extrabold text-[#116230]">
            <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-[#21B35B]" />
            {COPY.stageSummary.ribbon}
          </span>
        }
      >
        {currentResult ? (
          <div className="flex flex-col items-center gap-3 text-center">
            {currentResult.avgResponseMs !== null ? (
              <p className="w-full rounded-[16px] bg-[#F5F2FF] px-4 py-3 font-bold text-[var(--ink-on-light)]">
                {COPY.stageSummary.avgResponseRow(formatSeconds(currentResult.avgResponseMs))}
              </p>
            ) : null}

            <p className="w-full rounded-[16px] bg-[#F0FBF4] px-4 py-3 font-extrabold text-[#14532D]">
              {COPY.stageSummary.scoreRow(formatPercent(currentResult.score))}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
              <Button size="lg" onClick={retryStage}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{COPY.hub.playAgain}</span>
              </Button>
              <Button
                variant="blue"
                size="lg"
                onClick={() => router.push(`/games/${nextStageId}?level=${level}`)}
              >
                {COPY.hub.nextGame}
              </Button>
              <Button variant="secondary" size="lg" onClick={handleExitToHub}>
                {COPY.hub.backToHub}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>

      <PauseModal open={activeModal === 'pause'} onClose={closeModal} onExit={handleExitToHub} />
      <HelpModal
        open={activeModal === 'help'}
        helpText={currentStage.helpText}
        onClose={closeModal}
      />
      <TutorialFinishOverlay open={showTutorialFinish} onFinish={finishTutorialToCountdown} />
      {rotateOverlayVisible ? <RotateOverlay reducedMotion={prefersReducedMotion} /> : null}
    </div>
  );
}
