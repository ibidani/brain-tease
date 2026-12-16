'use client';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { StageConfig } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import { KeyboardIcon, MouseIcon } from './icons';
import { StageIntroArt } from './stageArt';

export interface StageIntroCardProps {
  stage: StageConfig;
  introSkipsLeft: number;
  onStart: () => void;
  onSkip: () => void;
}

const CHIP_TONES = ['purple', 'teal', 'blue'] as const;

export function StageIntroCard({
  stage,
  introSkipsLeft,
  onStart,
  onSkip,
}: StageIntroCardProps) {
  const isMouse = stage.deviceHint === 'mouse';

  return (
    <div className="flex h-full w-full items-center justify-center overflow-y-auto p-2 min-[901px]:p-4">
      <div className="relative my-auto w-full max-w-[700px] shrink-0 rounded-[24px] bg-white px-4 pt-12 pb-5 text-center text-[var(--ink-on-light)] shadow-[var(--shadow-purple)] min-[901px]:px-8 min-[901px]:pt-11 min-[901px]:pb-7">
        {/* Tilted device hint ribbon at physical top-left */}
        <div
          dir="rtl"
          className="absolute top-2 left-2 z-10 inline-flex -rotate-[5deg] items-center gap-1.5 rounded-[12px] bg-[#1B0B5E] px-2.5 py-1.5 text-[11px] font-extrabold text-white shadow-[0_6px_16px_rgba(8,4,32,0.35)] min-[901px]:top-3 min-[901px]:left-3 min-[901px]:gap-2 min-[901px]:px-3.5 min-[901px]:text-sm"
        >
          {isMouse ? (
            <MouseIcon className="h-3.5 w-3.5 shrink-0 min-[901px]:h-4 min-[901px]:w-4" />
          ) : (
            <KeyboardIcon className="h-3.5 w-3.5 shrink-0 min-[901px]:h-4 min-[901px]:w-4" />
          )}
          <span>
            {isMouse
              ? COPY.stageIntro.deviceHintMouse
              : COPY.stageIntro.deviceHintKeyboard}
          </span>
        </div>

        {/* Original per-stage illustration card */}
        <div
          aria-hidden="true"
          className="mx-auto flex h-14 w-[104px] items-center justify-center rounded-[18px] bg-[#F1EDFF] min-[901px]:h-[104px] min-[901px]:w-[176px] min-[901px]:rounded-[22px]"
        >
          <StageIntroArt stageId={stage.id} className="h-full w-full" />
        </div>

        <h2 className="bt-scaled-lg mt-2 font-extrabold text-[#1B3FD0] min-[901px]:mt-3">
          {stage.title}
        </h2>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 min-[901px]:mt-3">
          <span className="text-xs font-bold text-[#4A3F8A] min-[901px]:text-sm">
            {COPY.stageIntro.focusLabel}
          </span>
          {stage.focus.map((chip, idx) => (
            <Badge
              key={chip}
              tone={CHIP_TONES[idx % CHIP_TONES.length] ?? 'purple'}
              className="px-2.5 py-0.5 text-xs min-[901px]:px-3 min-[901px]:py-1 min-[901px]:text-sm"
            >
              {chip}
            </Badge>
          ))}
        </div>

        <p className="bt-scaled-sm mx-auto mt-2 max-w-[580px] leading-snug font-medium text-[#2A2470] min-[901px]:mt-3 min-[901px]:leading-relaxed">
          {stage.introDescription}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 min-[901px]:mt-5 min-[901px]:gap-3">
          <Button
            size="lg"
            onClick={onStart}
            className="min-h-[46px] px-6 text-base min-[901px]:min-h-[54px] min-[901px]:px-8 min-[901px]:text-lg"
          >
            {COPY.stageIntro.startCta}
          </Button>
          {introSkipsLeft > 0 ? (
            <Button
              variant="secondary"
              onClick={onSkip}
              className="min-h-[46px] px-5 text-sm min-[901px]:min-h-[54px] min-[901px]:px-6 min-[901px]:text-base"
            >
              {COPY.stageIntro.skipLabel}{' '}
              {COPY.stageIntro.remainingCount(introSkipsLeft)}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
