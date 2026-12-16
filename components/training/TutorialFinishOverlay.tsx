'use client';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { COPY } from '@/lib/demo/copy';

export interface TutorialFinishOverlayProps {
  open: boolean;
  onFinish: () => void;
}

export function TutorialFinishOverlay({ open, onFinish }: TutorialFinishOverlayProps) {
  return (
    <Modal open={open} title={COPY.tutorialFinish.title} maxWidthClass="max-w-[520px]">
      <p className="text-center font-medium text-[var(--ink-on-light)]">
        {COPY.tutorialFinish.subtitle}
      </p>
      <div className="mt-6 flex justify-center">
        <Button
          size="lg"
          onClick={onFinish}
          className="min-h-[48px] px-10 text-base min-[901px]:min-h-[54px] min-[901px]:text-lg"
        >
          {COPY.tutorialFinish.cta}
        </Button>
      </div>
    </Modal>
  );
}
