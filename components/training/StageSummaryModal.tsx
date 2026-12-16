'use client';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { COPY } from '@/lib/demo/copy';
import { formatPercent, formatSeconds } from '@/lib/demo/scoring';
import type { StageResult } from '@/lib/engine/types';

export interface StageSummaryModalProps {
  open: boolean;
  stageTitle: string;
  result: StageResult | null;
  redoLeft: number;
  onRetry: () => void;
  onContinue: () => void;
}

export function StageSummaryModal({
  open,
  stageTitle,
  result,
  redoLeft,
  onRetry,
  onContinue,
}: StageSummaryModalProps) {
  const canRetry = redoLeft > 0;

  return (
    <Modal
      open={open && result !== null}
      title={stageTitle}
      maxWidthClass="max-w-[560px]"
      badge={
        <span className="inline-flex items-center gap-2 rounded-full border border-[#9BDBB2] bg-[#E3F8EB] px-4 py-1.5 text-sm font-extrabold text-[#116230]">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full bg-[#21B35B]"
          />
          {COPY.stageSummary.ribbon}
        </span>
      }
    >
      {result ? (
        <div className="flex flex-col items-center gap-3 text-center">
          {result.avgResponseMs !== null ? (
            <p className="w-full rounded-[16px] bg-[#F5F2FF] px-4 py-3 font-bold text-[var(--ink-on-light)]">
              {COPY.stageSummary.avgResponseRow(formatSeconds(result.avgResponseMs))}
            </p>
          ) : null}

          <p className="w-full rounded-[16px] bg-[#F0FBF4] px-4 py-3 font-extrabold text-[#14532D]">
            {COPY.stageSummary.scoreRow(formatPercent(result.score))}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5 min-[901px]:gap-3">
            <Button
              size="lg"
              onClick={onContinue}
              className="min-h-[48px] px-6 text-base min-[901px]:min-h-[54px] min-[901px]:px-8 min-[901px]:text-lg"
            >
              {COPY.stageSummary.continueCta}
            </Button>
            <Button
              variant="secondary"
              onClick={onRetry}
              disabled={!canRetry}
              className="min-h-[48px] px-5 text-sm min-[901px]:min-h-[54px] min-[901px]:px-6 min-[901px]:text-base"
            >
              {COPY.stageSummary.retryCta}{' '}
              {COPY.stageSummary.remainingCount(Math.max(0, redoLeft))}
            </Button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
