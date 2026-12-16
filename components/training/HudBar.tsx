'use client';

import { Button } from '@/components/ui/Button';
import { COPY } from '@/lib/demo/copy';
import { formatTimer } from '@/lib/demo/scoring';
import type { EngineHudState, TrainingPhase } from '@/lib/engine/types';
import { cn } from '@/lib/utils';
import {
  HeartIcon,
  HelpIcon,
  SkipIcon,
  SlidersIcon,
  StarIcon,
} from './icons';

export interface HudBarProps {
  phase: TrainingPhase;
  hud: EngineHudState;
  timerMsRemaining: number;
  onSkipTutorial: () => void;
  onOpenHelp: () => void;
  onOpenOptions: () => void;
}

export function HudBar({
  phase,
  hud,
  timerMsRemaining,
  onSkipTutorial,
  onOpenHelp,
  onOpenOptions,
}: HudBarProps) {
  const canPause = phase === 'tutorial' || phase === 'practice';
  const isPractice = phase === 'practice';
  const isTutorial = phase === 'tutorial';
  const showHearts = hud.hearts !== null && hud.maxHearts !== null;

  return (
    <footer
      dir="ltr"
      data-testid="hud-bar"
      className="flex min-h-16 shrink-0 items-center justify-between gap-1.5 border-t border-[var(--hud-border)] bg-[var(--hud)] px-2 pb-[env(safe-area-inset-bottom)] text-white min-[901px]:px-4"
    >
      {/* Physical left cluster: timer, hearts, streak */}
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-2 min-[901px]:gap-3">
        <span
          role="timer"
          aria-label={COPY.hud.timerAriaLabel}
          className={cn(
            'inline-flex h-9 min-w-[58px] items-center justify-center rounded-full bg-white px-2.5 text-[14px] font-extrabold text-[#1B0B5E] tabular-nums shadow-sm sm:min-w-[68px] sm:px-3 sm:text-[15px]',
            !canPause && 'opacity-90',
          )}
        >
          {isPractice ? formatTimer(timerMsRemaining) : '0:00'}
        </span>

        {showHearts && hud.hearts !== null && hud.maxHearts !== null ? (
          <span
            role="img"
            aria-label={`${COPY.hud.heartsAriaLabel}: ${hud.hearts} מתוך ${hud.maxHearts}`}
            className={cn(
              'inline-flex items-center gap-0.5',
              !canPause && 'opacity-45',
            )}
          >
            {Array.from({ length: hud.maxHearts }, (_, i) => (
              <HeartIcon
                key={i}
                filled={i < (hud.hearts ?? 0)}
                className="h-5 w-5 min-[901px]:h-[22px] min-[901px]:w-[22px]"
              />
            ))}
          </span>
        ) : null}

        <span
          role="img"
          aria-label={`${COPY.hud.streakAriaLabel}: ${hud.streak}`}
          className={cn(
            'inline-flex h-9 items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2 text-xs font-extrabold text-white tabular-nums sm:px-2.5 sm:text-sm',
            !canPause && 'opacity-45',
          )}
        >
          <StarIcon className="h-4 w-4 shrink-0" />
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <span aria-hidden="true">×</span>
            <span>{hud.streak}</span>
          </span>
        </span>
      </div>

      {/* Physical right cluster: HUD actions (RTL order: skip, help, options) */}
      <div dir="rtl" className="flex shrink-0 items-center gap-1.5 min-[901px]:gap-2">
        {isTutorial ? (
          <Button
            data-hud-control="true"
            variant="blue"
            size="sm"
            aria-label={COPY.hud.skipTutorial}
            onClick={onSkipTutorial}
            className="min-w-[44px] gap-1.5 px-3 min-[901px]:px-4"
          >
            <SkipIcon className="h-[18px] w-[18px] shrink-0" />
            <span className="hidden min-[901px]:inline">{COPY.hud.skipTutorial}</span>
          </Button>
        ) : null}

        <Button
          data-hud-control="true"
          variant="secondary"
          size="sm"
          aria-label={COPY.hud.help}
          disabled={!canPause}
          onClick={onOpenHelp}
          className="min-w-[44px] gap-1.5 px-3 min-[901px]:px-4"
        >
          <HelpIcon className="h-[18px] w-[18px] shrink-0" />
          <span className="hidden min-[901px]:inline">{COPY.hud.help}</span>
        </Button>

        <Button
          data-hud-control="true"
          variant="secondary"
          size="sm"
          aria-label={COPY.hud.options}
          disabled={!canPause}
          onClick={onOpenOptions}
          className="min-w-[44px] gap-1.5 px-3 min-[901px]:px-4"
        >
          <SlidersIcon className="h-[18px] w-[18px] shrink-0" />
          <span className="hidden min-[901px]:inline">{COPY.hud.options}</span>
        </Button>
      </div>
    </footer>
  );
}
