export const MAX_DT_MS = 100;
export const COUNTDOWN_STEP_MS = 800;
export const COUNTDOWN_TOTAL_MS = COUNTDOWN_STEP_MS * 3;

export function clampDtMs(rawDtMs: number): number {
  if (!Number.isFinite(rawDtMs) || rawDtMs <= 0) return 0;
  return Math.min(rawDtMs, MAX_DT_MS);
}

export function getCountdownValue(elapsedMs: number): 3 | 2 | 1 | null {
  if (elapsedMs < 0 || elapsedMs >= COUNTDOWN_TOTAL_MS) return null;
  if (elapsedMs < COUNTDOWN_STEP_MS) return 3;
  if (elapsedMs < COUNTDOWN_STEP_MS * 2) return 2;
  return 1;
}
