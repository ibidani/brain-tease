import { round2 } from '@/lib/demo/scoring';
import { nextFloat } from '@/lib/engine/rng';

/**
 * Deterministic non-overlapping constellation layout for Game 3 (אבודים בחלל).
 *
 * Positions are percentages of the playfield, placed on rings 13%–36% around the
 * central black hole (50%, 50%). A seeded attempt builds the whole layout
 * sequentially; any pair of 44×44 CSS-pixel hit boxes that would overlap at
 * 844×390 is rejected (up to 60 attempts), then a fixed evenly spaced fallback
 * (15 slots) is used.
 */

export interface ItemPosition {
  xPct: number;
  yPct: number;
}

/** Conservative playfield sizes at 844×390 landscape and 360×740 portrait mobile. */
export const LOST_LAYOUT_CHECK_WIDTH = 820;
export const LOST_LAYOUT_CHECK_HEIGHT = 300;
export const LOST_LAYOUT_PORTRAIT_WIDTH = 360;
export const LOST_LAYOUT_PORTRAIT_HEIGHT = 560;
export const LOST_LAYOUT_HIT_PX = 44;
export const LOST_LAYOUT_GAP_PX = 4;

export const LOST_LAYOUT_MAX_ITEMS = 15;
export const LOST_RING_MIN_PCT = 13;
export const LOST_RING_MAX_PCT = 36;
/** Minimum y-percentage so hit boxes stay clear of the top guidance bar. */
export const LOST_SAFE_TOP_PCT = 28;

const CENTER_PCT = 50;
const TWO_PI = Math.PI * 2;
const MAX_ATTEMPTS = 60;
const SAMPLES_PER_ITEM = 24;
const MIN_SEPARATION_PX = LOST_LAYOUT_HIT_PX + LOST_LAYOUT_GAP_PX;

/**
 * Fixed fallback slots (within r=13..36, y>=28, x∈[14,86]) that are
 * pairwise non-overlapping at BOTH 844×390 landscape and 360×740 portrait.
 */
export const FALLBACK_SLOTS: readonly ItemPosition[] = [
  { xPct: 40.16, yPct: 63.05 },
  { xPct: 37.37, yPct: 42.34 },
  { xPct: 70.96, yPct: 69.97 },
  { xPct: 67.22, yPct: 31.64 },
  { xPct: 45.12, yPct: 31.63 },
  { xPct: 62.14, yPct: 82.86 },
  { xPct: 17.18, yPct: 45.56 },
  { xPct: 32.7, yPct: 75.86 },
  { xPct: 60.8, yPct: 61.35 },
  { xPct: 22.34, yPct: 65.67 },
  { xPct: 26.03, yPct: 29.38 },
  { xPct: 80.71, yPct: 42.29 },
  { xPct: 61.29, yPct: 43.03 },
  { xPct: 82.79, yPct: 58.81 },
  { xPct: 49.74, yPct: 72.03 },
];

function boxesOverlapInViewport(
  a: ItemPosition,
  b: ItemPosition,
  width: number,
  height: number,
): boolean {
  const dxPx = (Math.abs(a.xPct - b.xPct) / 100) * width;
  const dyPx = (Math.abs(a.yPct - b.yPct) / 100) * height;
  return dxPx < MIN_SEPARATION_PX && dyPx < MIN_SEPARATION_PX;
}

function boxesOverlap(a: ItemPosition, b: ItemPosition): boolean {
  return (
    boxesOverlapInViewport(a, b, LOST_LAYOUT_CHECK_WIDTH, LOST_LAYOUT_CHECK_HEIGHT) ||
    boxesOverlapInViewport(
      a,
      b,
      LOST_LAYOUT_PORTRAIT_WIDTH,
      LOST_LAYOUT_PORTRAIT_HEIGHT,
    )
  );
}

export function computeConstellationLayout(count: number, seed: number): ItemPosition[] {
  const safeCount = Number.isFinite(count) ? Math.floor(count) : 0;
  const clamped = Math.max(0, Math.min(LOST_LAYOUT_MAX_ITEMS, safeCount));
  if (clamped === 0) return [];

  let state = (Number.isFinite(seed) ? Math.trunc(seed) : 0) >>> 0;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const placed: ItemPosition[] = [];
    let failed = false;

    for (let i = 0; i < clamped; i += 1) {
      let found = false;
      for (let sample = 0; sample < SAMPLES_PER_ITEM; sample += 1) {
        const angleStep = nextFloat(state, 0, TWO_PI);
        state = angleStep.nextState;
        const radiusStep = nextFloat(state, LOST_RING_MIN_PCT, LOST_RING_MAX_PCT);
        state = radiusStep.nextState;

        const candidate: ItemPosition = {
          xPct: round2(CENTER_PCT + radiusStep.value * Math.cos(angleStep.value)),
          yPct: round2(CENTER_PCT + radiusStep.value * Math.sin(angleStep.value)),
        };

        if (candidate.yPct < LOST_SAFE_TOP_PCT) continue;
        if (placed.some((other) => boxesOverlap(candidate, other))) continue;

        placed.push(candidate);
        found = true;
        break;
      }

      if (!found) {
        failed = true;
        break;
      }
    }

    if (!failed) return placed;
  }

  return FALLBACK_SLOTS.slice(0, clamped).map((slot) => ({ ...slot }));
}
