/**
 * Single number-formatting and scoring module used throughout BrainTease.
 */

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * Formats a percentage using round2 and trimming trailing zeros.
 * Examples: 100 -> "100", 86.67 -> "86.67", 57.30 -> "57.3", 0 -> "0".
 */
export function formatPercent(n: number): string {
  const rounded = round2(n);
  if (Object.is(rounded, -0)) return '0';
  return rounded.toFixed(2).replace(/\.?0+$/, '');
}

/**
 * Formats milliseconds as seconds with 2 decimals.
 * Examples: 20 -> "0.02", 1200 -> "1.20".
 */
export function formatSeconds(ms: number): string {
  const safeMs = Number.isFinite(ms) ? Math.max(0, ms) : 0;
  return round2(safeMs / 1000).toFixed(2);
}

/**
 * Computes stage percentage score (0..100, 2-decimal precision).
 * Returns 0 when denominator is 0.
 */
export function computeStageScore(correct: number, wrong: number, miss: number): number {
  const total = correct + wrong + miss;
  if (total <= 0) return 0;
  return round2((correct / total) * 100);
}

/**
 * Computes final average over all 5 raw 2-decimal stage scores.
 */
export function computeOverallScore(scores: readonly (number | null)[]): number | null {
  if (scores.length !== 5) return null;
  let sum = 0;
  for (const s of scores) {
    if (s === null) return null;
    sum += s;
  }
  return round2(sum / 5);
}

/**
 * Formats remaining stage ms as "M:SS" (ceiling of remaining seconds so 35000 -> "0:35", 0 -> "0:00").
 */
export function formatTimer(msRemaining: number): string {
  const totalSeconds = Math.max(0, Math.ceil(msRemaining / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
