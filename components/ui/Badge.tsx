import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type BadgeTone = 'purple' | 'blue' | 'orange' | 'green' | 'teal' | 'light';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  purple: 'bg-[#EDE8FF] text-[#2A1A7A]',
  blue: 'bg-[#2151C7] text-white',
  orange: 'bg-[var(--orange-soft)] text-[#1B0B5E]',
  green: 'bg-[#E3F8EB] text-[#116230]',
  teal: 'bg-[#E1F3F7] text-[#174A68]',
  light: 'bg-white/15 text-white border border-white/20',
};

export function Badge({ tone = 'purple', className, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[14px] px-3 py-1 text-sm font-bold',
        TONE_CLASSES[tone],
        className,
      )}
      {...rest}
    />
  );
}
