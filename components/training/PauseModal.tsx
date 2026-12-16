'use client';

import { useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { COPY } from '@/lib/demo/copy';
import {
  useSettingsStore,
  type TextSizeToken,
} from '@/lib/store/settingsStore';
import { cn } from '@/lib/utils';

export interface PauseModalProps {
  open: boolean;
  onClose: () => void;
  onExit: () => void;
}

const TEXT_SIZE_OPTIONS: readonly TextSizeToken[] = ['regular', 'large', 'xl'];

function ToggleRow({
  label,
  pressed,
  onToggle,
}: {
  label: string;
  pressed: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onToggle}
      className={cn(
        'flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 rounded-[16px] border px-4 py-2.5 text-start font-bold transition duration-150',
        pressed
          ? 'border-[#A9DFBC] bg-[#F0FBF4] text-[#14532D]'
          : 'border-[#E3DDFB] bg-white text-[var(--ink-on-light)] hover:bg-[#F8F6FF]',
      )}
    >
      <span>{label}</span>
      <span className="flex shrink-0 items-center gap-2">
        <span className="text-[0.85em] font-bold opacity-80">
          {pressed ? COPY.pause.toggleOn : COPY.pause.toggleOff}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition duration-150',
            pressed ? 'bg-[#17783C]' : 'bg-[#C9C3E6]',
          )}
        >
          <span
            className={cn(
              'inline-block h-5 w-5 rounded-full bg-white shadow-sm transition duration-150',
              pressed ? 'translate-x-[22px]' : 'translate-x-[2px]',
            )}
          />
        </span>
      </span>
    </button>
  );
}

export function PauseModal({ open, onClose, onExit }: PauseModalProps) {
  const textSize = useSettingsStore((s) => s.textSize);
  const soundsOn = useSettingsStore((s) => s.soundsOn);
  const narrationOn = useSettingsStore((s) => s.narrationOn);
  const activeFeedback = useSettingsStore((s) => s.activeFeedback);
  const fullscreen = useSettingsStore((s) => s.fullscreen);

  const setTextSize = useSettingsStore((s) => s.setTextSize);
  const setSoundsOn = useSettingsStore((s) => s.setSoundsOn);
  const setNarrationOn = useSettingsStore((s) => s.setNarrationOn);
  const setActiveFeedback = useSettingsStore((s) => s.setActiveFeedback);
  const setFullscreen = useSettingsStore((s) => s.setFullscreen);

  // Keep fullscreen state in sync with the live browser state.
  useEffect(() => {
    if (!open) return;
    const sync = () => {
      setFullscreen(Boolean(document.fullscreenElement));
    };
    sync();
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, [open, setFullscreen]);

  const handleToggleFullscreen = useCallback(() => {
    const apply = async () => {
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        } else {
          await document.documentElement.requestFullscreen();
        }
      } catch {
        // Fullscreen may be blocked or unsupported; swallow errors.
      } finally {
        setFullscreen(Boolean(document.fullscreenElement));
      }
    };
    void apply();
  }, [setFullscreen]);

  return (
    <Modal
      open={open}
      title={COPY.pause.title}
      dismissible
      onClose={onClose}
      maxWidthClass="max-w-[560px]"
    >
      <div className="flex flex-col gap-3">
        {/* Text size segmented control */}
        <div className="rounded-[18px] border border-[#E3DDFB] bg-[#F7F5FF] p-3">
          <p className="mb-2 font-bold text-[var(--ink-on-light)]">
            {COPY.pause.textSizeLabel}
          </p>
          <div
            role="group"
            aria-label={COPY.pause.textSizeLabel}
            className="grid grid-cols-3 gap-1.5 rounded-[14px] bg-white p-1"
          >
            {TEXT_SIZE_OPTIONS.map((token) => {
              const selected = textSize === token;
              return (
                <button
                  key={token}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setTextSize(token)}
                  className={cn(
                    'min-h-[44px] cursor-pointer rounded-[11px] px-2 py-2 font-bold transition duration-150',
                    selected
                      ? 'bg-[#2151C7] text-white shadow-sm'
                      : 'bg-transparent text-[#1F2A8A] hover:bg-[#EEE9FF]',
                  )}
                >
                  {COPY.pause.textSizes[token]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Toggle rows */}
        <div className="flex flex-col gap-2">
          <ToggleRow
            label={COPY.pause.soundsLabel}
            pressed={soundsOn}
            onToggle={() => setSoundsOn(!soundsOn)}
          />
          <ToggleRow
            label={COPY.pause.narrationLabel}
            pressed={narrationOn}
            onToggle={() => setNarrationOn(!narrationOn)}
          />
          <ToggleRow
            label={COPY.pause.fullscreenLabel}
            pressed={fullscreen}
            onToggle={handleToggleFullscreen}
          />
          <ToggleRow
            label={COPY.pause.activeFeedbackLabel}
            pressed={activeFeedback}
            onToggle={() => setActiveFeedback(!activeFeedback)}
          />
        </div>

        {/* Actions */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
          <Button
            size="lg"
            onClick={onClose}
            className="min-h-[48px] px-6 text-base min-[901px]:min-h-[54px] min-[901px]:px-8 min-[901px]:text-lg"
          >
            {COPY.pause.resumeCta}
          </Button>
          <Button
            variant="secondary"
            onClick={onExit}
            className="min-h-[48px] px-5 text-sm min-[901px]:min-h-[54px] min-[901px]:px-6 min-[901px]:text-base"
          >
            {COPY.pause.exitCta}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
