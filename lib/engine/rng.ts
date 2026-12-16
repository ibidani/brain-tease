/**
 * Pure deterministic Mulberry32 PRNG utilities.
 * Engines store `rngState: number` (uint32) in state and advance it purely via these helpers.
 */

export interface RngStep<T> {
  value: T;
  nextState: number;
}

/** Advance Mulberry32 by one step, returning a float in [0, 1) and the next uint32 state. */
export function nextRandom(state: number): RngStep<number> {
  const nextState = (state + 0x6d2b79f5) >>> 0;
  let t = Math.imul(nextState ^ (nextState >>> 15), 1 | nextState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return { value, nextState };
}

/** Integer in [min, max] inclusive. */
export function nextInt(state: number, min: number, max: number): RngStep<number> {
  const step = nextRandom(state);
  const span = max - min + 1;
  const value = min + Math.floor(step.value * span);
  return { value, nextState: step.nextState };
}

/** Float in [min, max). */
export function nextFloat(state: number, min: number, max: number): RngStep<number> {
  const step = nextRandom(state);
  return { value: min + step.value * (max - min), nextState: step.nextState };
}

/** Pick one element from a non-empty readonly array. */
export function pickOne<T>(state: number, items: readonly T[]): RngStep<T> {
  if (items.length === 0) {
    throw new Error('pickOne requires a non-empty array');
  }
  const step = nextInt(state, 0, items.length - 1);
  const item = items[step.value];
  if (item === undefined) {
    throw new Error('pickOne index out of bounds');
  }
  return { value: item, nextState: step.nextState };
}

/** Pure Fisher-Yates shuffle returning a new array + updated rngState. */
export function shuffleArray<T>(state: number, items: readonly T[]): RngStep<T[]> {
  const result = [...items];
  let current = state;
  for (let i = result.length - 1; i > 0; i--) {
    const step = nextInt(current, 0, i);
    current = step.nextState;
    const j = step.value;
    const a = result[i];
    const b = result[j];
    if (a !== undefined && b !== undefined) {
      result[i] = b;
      result[j] = a;
    }
  }
  return { value: result, nextState: current };
}

/**
 * Stateful convenience wrapper (for initialization / one-off layout generation).
 * Never store the closure itself in immutable engine state; store the numeric `rngState` instead.
 */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    const step = nextRandom(state);
    state = step.nextState;
    return step.value;
  };
}
