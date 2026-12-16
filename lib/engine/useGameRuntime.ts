'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { clampDtMs, COUNTDOWN_TOTAL_MS, getCountdownValue } from './runtime';
import type {
  EngineHudState,
  EngineSummary,
  GameEngine,
  TrainingPhase,
} from './types';

export interface UseGameRuntimeOptions<S, Input, P> {
  engine: GameEngine<S, Input, P>;
  params: P;
  phase: TrainingPhase;
  seed: number;
  durationMs: number;
  isPaused: boolean;
  sessionKey: string;
  onCountdownTick?: (value: 3 | 2 | 1 | null) => void;
  onCountdownFinish?: () => void;
  onTimerUpdate?: (msRemaining: number) => void;
  onPracticeComplete?: (summary: EngineSummary) => void;
}

export interface UseGameRuntimeResult<S, Input> {
  state: S;
  hud: EngineHudState;
  summary: EngineSummary;
  dispatch: (action: Input) => void;
  timerMsRemaining: number;
  countdownValue: 3 | 2 | 1 | null;
  snapshot: Record<string, unknown> | null;
}

export function useGameRuntime<S, Input, P>({
  engine,
  params,
  phase,
  seed,
  durationMs,
  isPaused,
  sessionKey,
  onCountdownTick,
  onCountdownFinish,
  onTimerUpdate,
  onPracticeComplete,
}: UseGameRuntimeOptions<S, Input, P>): UseGameRuntimeResult<S, Input> {
  const mode: 'tutorial' | 'practice' = phase === 'tutorial' ? 'tutorial' : 'practice';

  const initEngineState = useCallback(
    () =>
      engine.init({
        params,
        mode,
        seed,
        durationMs,
      }),
    [engine, params, mode, seed, durationMs],
  );

  const [sessionState, setSessionState] = useState<{ key: string; state: S }>(() => ({
    key: sessionKey,
    state: initEngineState(),
  }));

  const [timerMsRemaining, setTimerMsRemaining] = useState<number>(durationMs);
  const [countdownValue, setCountdownValue] = useState<3 | 2 | 1 | null>(
    phase === 'countdown' ? 3 : null,
  );

  // Synchronously compute the current engine state when sessionKey changes so a new
  // game engine NEVER receives a previous game's state even for a single render frame.
  let state: S;
  if (sessionState.key === sessionKey) {
    state = sessionState.state;
  } else {
    state = initEngineState();
  }

  const stateRef = useRef<S>(state);
  stateRef.current = state;

  const timerRef = useRef<number>(durationMs);
  const practiceFinishedRef = useRef<boolean>(false);
  const countdownElapsedRef = useRef<number>(0);
  const lastCountdownValRef = useRef<3 | 2 | 1 | null>(null);

  const callbacksRef = useRef({
    onCountdownTick,
    onCountdownFinish,
    onTimerUpdate,
    onPracticeComplete,
  });
  callbacksRef.current = {
    onCountdownTick,
    onCountdownFinish,
    onTimerUpdate,
    onPracticeComplete,
  };

  // Re-initialize engine cleanly when sessionKey changes (stage/mode/seed/retry).
  useEffect(() => {
    const fresh = initEngineState();
    stateRef.current = fresh;
    setSessionState({ key: sessionKey, state: fresh });
    timerRef.current = durationMs;
    setTimerMsRemaining(durationMs);
    practiceFinishedRef.current = false;
    countdownElapsedRef.current = 0;
    lastCountdownValRef.current = phase === 'countdown' ? 3 : null;
    setCountdownValue(phase === 'countdown' ? 3 : null);
    callbacksRef.current.onTimerUpdate?.(durationMs);
    if (phase === 'countdown') {
      callbacksRef.current.onCountdownTick?.(3);
    } else {
      callbacksRef.current.onCountdownTick?.(null);
    }
  }, [sessionKey, initEngineState, durationMs, phase]);

  // Single Strict-Mode-safe rAF loop
  useEffect(() => {
    const isTickingPhase =
      phase === 'countdown' || phase === 'tutorial' || phase === 'practice';
    if (!isTickingPhase || isPaused) {
      return;
    }

    let rafId = 0;
    let lastTs: number | null = null;
    let active = true;

    const frame = (ts: number) => {
      if (!active) return;

      const dtMs = lastTs === null ? 0 : clampDtMs(ts - lastTs);
      lastTs = ts;

      if (phase === 'countdown') {
        countdownElapsedRef.current += dtMs;
        if (countdownElapsedRef.current >= COUNTDOWN_TOTAL_MS) {
          lastCountdownValRef.current = null;
          setCountdownValue(null);
          callbacksRef.current.onCountdownTick?.(null);
          callbacksRef.current.onCountdownFinish?.();
          return;
        }
        const nextVal = getCountdownValue(countdownElapsedRef.current);
        if (nextVal !== lastCountdownValRef.current) {
          lastCountdownValRef.current = nextVal;
          setCountdownValue(nextVal);
          callbacksRef.current.onCountdownTick?.(nextVal);
        }
      } else if (phase === 'tutorial' || phase === 'practice') {
        if (dtMs > 0 && !practiceFinishedRef.current) {
          const wasClockActive =
            phase === 'practice' && engine.getHudState(stateRef.current).isStageClockActive;
          const stepDt = wasClockActive ? Math.min(dtMs, timerRef.current) : dtMs;

          const nextState = stepDt > 0 ? engine.tick(stateRef.current, stepDt) : stateRef.current;
          stateRef.current = nextState;
          setSessionState({ key: sessionKey, state: nextState });

          if (phase === 'practice') {
            const isClockActiveAfter = engine.getHudState(nextState).isStageClockActive;
            if (wasClockActive || isClockActiveAfter) {
              const nextTimer = Math.max(0, timerRef.current - stepDt);
              timerRef.current = nextTimer;
              setTimerMsRemaining(nextTimer);
              callbacksRef.current.onTimerUpdate?.(nextTimer);

              if (nextTimer <= 0) {
                practiceFinishedRef.current = true;
                const finalSummary = engine.getSummary(nextState);
                callbacksRef.current.onPracticeComplete?.(finalSummary);
                return;
              }
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
    };
  }, [engine, phase, isPaused, sessionKey]);

  const dispatch = useCallback(
    (action: Input) => {
      if (isPaused) return;
      if (phase !== 'tutorial' && phase !== 'practice') return;
      if (phase === 'practice' && practiceFinishedRef.current) return;

      const nextState = engine.input(stateRef.current, action);
      if (nextState !== stateRef.current) {
        stateRef.current = nextState;
        setSessionState({ key: sessionKey, state: nextState });
      }
    },
    [engine, isPaused, phase, sessionKey],
  );

  const hud = useMemo(() => engine.getHudState(state), [engine, state]);
  const summary = useMemo(() => engine.getSummary(state), [engine, state]);
  const snapshot = useMemo(
    () => (engine.getTestSnapshot ? engine.getTestSnapshot(state) : null),
    [engine, state],
  );

  return {
    state,
    hud,
    summary,
    dispatch,
    timerMsRemaining,
    countdownValue,
    snapshot,
  };
}
