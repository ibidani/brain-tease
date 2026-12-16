'use client';

import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { COPY } from '@/lib/demo/copy';

export interface HelpModalProps {
  open: boolean;
  helpText: string;
  onClose: () => void;
}

export function HelpModal({ open, helpText, onClose }: HelpModalProps) {
  return (
    <Modal
      open={open}
      title={COPY.help.title}
      dismissible
      onClose={onClose}
      maxWidthClass="max-w-[640px]"
    >
      <p className="leading-relaxed font-medium text-[var(--ink-on-light)]">{helpText}</p>
      <div className="mt-6 flex justify-center">
        <Button
          size="lg"
          onClick={onClose}
          className="min-h-[48px] px-8 text-base min-[901px]:min-h-[54px] min-[901px]:text-lg"
        >
          {COPY.help.backCta}
        </Button>
      </div>
    </Modal>
  );
}
