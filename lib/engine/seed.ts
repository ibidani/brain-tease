import { hash32 } from './hash';
import type { Level, StageId } from './types';

export function parseSeedParam(raw: string | string[] | null | undefined): number | null {
  const single = Array.isArray(raw) ? raw[0] : raw;
  if (!single) return null;
  const trimmed = single.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < 0 || parsed > 0xffffffff) {
    return null;
  }
  return parsed >>> 0;
}

export function generateRandomSeed(): number {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return (buf[0] ?? 1337) >>> 0;
  }
  return 20261215;
}

export function derivePracticeSeed(
  baseSeed: number,
  level: Level,
  stageId: StageId,
  retryIndex: number,
): number {
  return hash32(`${baseSeed}:${level}:${stageId}:${retryIndex}`);
}

export function deriveTutorialSeed(
  baseSeed: number,
  level: Level,
  stageId: StageId,
): number {
  return hash32(`${baseSeed}:${level}:${stageId}:tutorial`);
}
