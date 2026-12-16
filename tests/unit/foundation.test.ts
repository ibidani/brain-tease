import { describe, expect, it } from 'vitest';
import { getStagesForLevel } from '@/lib/demo/config';
import { LEVEL_META } from '@/lib/demo/levels';
import {
  computeOverallScore,
  computeStageScore,
  formatPercent,
  formatSeconds,
  formatTimer,
  round2,
} from '@/lib/demo/scoring';
import { hash32 } from '@/lib/engine/hash';
import { nextInt, shuffleArray } from '@/lib/engine/rng';
import { derivePracticeSeed, parseSeedParam } from '@/lib/engine/seed';

describe('scoring & formatting helpers', () => {
  it('rounds and formats percentages without trailing zeros', () => {
    expect(round2(86.666)).toBe(86.67);
    expect(formatPercent(100)).toBe('100');
    expect(formatPercent(86.666)).toBe('86.67');
    expect(formatPercent(57.3)).toBe('57.3');
    expect(formatPercent(0)).toBe('0');
  });

  it('formats seconds and timer strings accurately', () => {
    expect(formatSeconds(20)).toBe('0.02');
    expect(formatSeconds(1200)).toBe('1.20');
    expect(formatTimer(35_000)).toBe('0:35');
    expect(formatTimer(100)).toBe('0:01');
    expect(formatTimer(0)).toBe('0:00');
  });

  it('computes stage and overall scores from raw 2-decimal stage scores', () => {
    expect(computeStageScore(0, 0, 0)).toBe(0);
    expect(computeStageScore(13, 2, 0)).toBe(86.67);
    expect(computeOverallScore([0, 86.67, 100, 0, 100])).toBe(57.33);
    expect(computeOverallScore([100, 100, 100, 100, 100])).toBe(100);
    expect(computeOverallScore([100, null, 100, 100, 100])).toBeNull();
  });
});

describe('level configuration exactness', () => {
  it('defines exact durations and 5 stages per level', () => {
    expect(LEVEL_META.basic.durationSec).toBe(35);
    expect(LEVEL_META.advanced.durationSec).toBe(40);
    expect(LEVEL_META.difficult.durationSec).toBe(45);

    const basic = getStagesForLevel('basic');
    const advanced = getStagesForLevel('advanced');
    const difficult = getStagesForLevel('difficult');

    expect(basic).toHaveLength(5);
    expect(basic[0]?.params).toMatchObject({
      domain: 'letters-numbers',
      startQuantity: 2,
      maxQuantity: 4,
      exposureMs: 4000,
    });
    expect(advanced[2]?.params).toMatchObject({
      need: 6,
      maxNeed: 9,
      windowPerPickMs: 2000,
      tintPercent: 50,
    });
    expect(difficult[4]?.params).toMatchObject({
      targets: 3,
      distractors: 5,
      lives: 3,
      busSpeedPxPerSec: 480,
    });
  });
});

describe('deterministic PRNG & seeds', () => {
  it('produces identical sequences for identical seeds', () => {
    const seed = derivePracticeSeed(42, 'basic', 'missing-piece', 0);
    expect(seed).toBe(hash32('42:basic:missing-piece:0'));
    expect(parseSeedParam('12345')).toBe(12345);
    expect(parseSeedParam('not-a-number')).toBeNull();

    const a = shuffleArray(seed, ['a', 'b', 'c', 'd', 'e']);
    const b = shuffleArray(seed, ['a', 'b', 'c', 'd', 'e']);
    expect(a.value).toEqual(b.value);
    expect(nextInt(a.nextState, 1, 10).value).toBe(nextInt(b.nextState, 1, 10).value);
  });
});
