'use client';

import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'blue' | 'orange' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#17783C] text-white shadow-[0_4px_0_#0E5228] hover:bg-[#136A34] active:translate-y-0.5',
  secondary:
    'bg-white text-[var(--ink-on-light)] border border-[#D9D2FA] hover:bg-[#F4F1FF] active:translate-y-0.5',
  blue: 'bg-[#2151C7] text-white shadow-[0_4px_0_#163890] hover:bg-[#1B44AB] active:translate-y-0.5',
  orange:
    'bg-[var(--orange)] text-[#1B0B5E] shadow-[0_4px_0_#C27000] hover:brightness-105 active:translate-y-0.5',
  ghost:
    'bg-transparent text-white border border-white/25 hover:bg-white/10 active:translate-y-0.5',
  danger:
    'bg-[#C93431] text-white shadow-[0_4px_0_#8F211F] hover:bg-[#B62C2A] active:translate-y-0.5',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] px-4 py-2 text-sm rounded-[14px]',
  md: 'min-h-[48px] px-6 py-2.5 text-base rounded-[16px]',
  lg: 'min-h-[54px] px-8 py-3 text-lg rounded-[16px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 font-bold transition duration-150 select-none disabled:cursor-not-allowed disabled:opacity-50',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...rest}
    />
  );
}
