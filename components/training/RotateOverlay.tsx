'use client';

import { motion } from 'motion/react';
import { COPY } from '@/lib/demo/copy';
import { RotatePhoneIcon } from './icons';

export interface RotateOverlayProps {
  reducedMotion: boolean;
}

export function RotateOverlay({ reducedMotion }: RotateOverlayProps) {
  return (
    <div
      data-testid="rotate-overlay"
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-6 bg-[#1B0B5E] p-6 text-center text-white"
    >
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={reducedMotion ? { rotate: 0 } : { rotate: [0, 90, 90, 0] }}
        transition={
          reducedMotion
            ? undefined
            : { duration: 2.6, times: [0, 0.35, 0.75, 1], repeat: Infinity, ease: 'easeInOut' }
        }
        className="flex h-36 w-36 items-center justify-center"
      >
        <RotatePhoneIcon className="h-full w-full" />
      </motion.div>
      <p className="bt-scaled-xl max-w-[18ch] font-extrabold text-white">
        {COPY.rotate.message}
      </p>
    </div>
  );
}
