'use client';

import { COPY } from '@/lib/demo/copy';
import { MegaphoneIcon } from './icons';

export interface GuidanceBarProps {
  text: string;
  showTutorialBadge: boolean;
}

export function GuidanceBar({ text, showTutorialBadge }: GuidanceBarProps) {
  return (
    <>
      {showTutorialBadge ? (
        <div className="pointer-events-none absolute top-2 start-2 z-30 hidden sm:block min-[901px]:top-3 min-[901px]:start-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2151C7] px-3 py-1.5 text-xs font-extrabold text-white shadow-[0_6px_18px_rgba(8,4,32,0.35)] min-[901px]:text-sm">
            <MegaphoneIcon className="h-4 w-4 shrink-0" />
            <span>{COPY.hud.newTutorialBadge}</span>
          </span>
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-x-0 top-2 z-20 flex flex-col items-center gap-1 px-2.5 sm:px-4 min-[901px]:top-3">
        {showTutorialBadge ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2151C7] px-2.5 py-1 text-[11px] font-extrabold text-white shadow-[0_4px_14px_rgba(8,4,32,0.35)] sm:hidden">
            <MegaphoneIcon className="h-3.5 w-3.5 shrink-0" />
            <span>{COPY.hud.newTutorialBadge}</span>
          </span>
        ) : null}

        <div
          role="status"
          aria-live="polite"
          className="flex max-w-[94%] justify-center sm:max-w-[78%]"
        >
          {text ? (
            <div className="bt-scaled-text line-clamp-3 min-[845px]:line-clamp-2 rounded-[20px] bg-[#0A081E]/90 px-3.5 py-1.5 text-center text-[13px] leading-snug font-bold text-white shadow-[0_8px_24px_rgba(8,4,32,0.35)] sm:rounded-[22px] sm:px-5 sm:py-2 sm:text-base">
              {text}
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
