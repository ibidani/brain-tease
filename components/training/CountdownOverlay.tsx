'use client';

import { motion } from 'motion/react';

export interface CountdownOverlayProps {
  value: 3 | 2 | 1;
  reducedMotion: boolean;
}

export function CountdownOverlay({ value, reducedMotion }: CountdownOverlayProps) {
  return (
    <div
      data-testid="countdown-overlay"
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-[#1B0B5E]/35"
    >
      <motion.div
        key={value}
        initial={reducedMotion ? false : { scale: 0.82, opacity: 0.35 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.24, ease: 'easeOut' }}
        className="flex h-32 w-32 items-center justify-center rounded-full border-4 border-white bg-white text-6xl font-extrabold text-[#1B0B5E] tabular-nums shadow-[0_18px_50px_rgba(10,4,40,0.45)] min-[901px]:h-40 min-[901px]:w-40 min-[901px]:text-7xl"
      >
        {value}
      </motion.div>
    </div>
  );
}
