import type { Level } from '@/lib/engine/types';

export interface LevelMeta {
  id: Level;
  label: string;
  href: `/demo/training/${Level}`;
  bgColor: string;
  durationSec: number;
  estimatedMinutes: number;
  illustration: 'checklist' | 'gauge' | 'rocket';
}

export const LEVEL_ORDER: readonly Level[] = ['basic', 'advanced', 'difficult'] as const;

export const LEVEL_META: Record<Level, LevelMeta> = {
  basic: {
    id: 'basic',
    label: 'התחלתית',
    href: '/demo/training/basic',
    bgColor: '#FFB94F',
    durationSec: 35,
    estimatedMinutes: 3,
    illustration: 'checklist',
  },
  advanced: {
    id: 'advanced',
    label: 'בינונית',
    href: '/demo/training/advanced',
    bgColor: '#F39200',
    durationSec: 40,
    estimatedMinutes: 4,
    illustration: 'gauge',
  },
  difficult: {
    id: 'difficult',
    label: 'מאתגרת',
    href: '/demo/training/difficult',
    bgColor: '#FF7425',
    durationSec: 45,
    estimatedMinutes: 4,
    illustration: 'rocket',
  },
};

export function isValidLevel(value: string): value is Level {
  return value === 'basic' || value === 'advanced' || value === 'difficult';
}

export function getLevelDurationMs(level: Level): number {
  return LEVEL_META[level].durationSec * 1000;
}
