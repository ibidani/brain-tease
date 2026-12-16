import type { SVGProps } from 'react';

type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'>;

function baseProps({ className, ...rest }: IconProps) {
  return {
    viewBox: '0 0 24 24',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    'aria-hidden': true,
    focusable: 'false' as const,
    className,
    ...rest,
  };
}

export function HeartIcon({ filled, className, ...rest }: IconProps & { filled: boolean }) {
  return (
    <svg {...baseProps({ className, ...rest })} viewBox="0 0 24 24">
      <path
        d="M12 20.2c-.3 0-.6-.1-.8-.3C7.4 16.6 3.5 13.4 3.5 9.2 3.5 6.4 5.6 4.4 8.2 4.4c1.6 0 3 .8 3.8 2 .8-1.2 2.2-2 3.8-2 2.6 0 4.7 2 4.7 4.8 0 4.2-3.9 7.4-7.7 10.7-.2.2-.5.3-.8.3Z"
        fill={filled ? '#F25F5C' : 'rgba(255,255,255,0.14)'}
        stroke={filled ? '#FF8A87' : 'rgba(255,255,255,0.4)'}
        strokeWidth={filled ? 1.2 : 1.6}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StarIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...baseProps({ className, ...rest })} viewBox="0 0 24 24">
      <path
        d="M12 3.2 14.7 8.9l6.2.8-4.6 4.3 1.2 6.2L12 17.2 6.5 20.2l1.2-6.2L3.1 9.7l6.2-.8L12 3.2Z"
        fill="#FFB94F"
      />
    </svg>
  );
}

export function MegaphoneIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...baseProps({ className, ...rest })} viewBox="0 0 24 24">
      <path
        d="M4 10.5v3a1.5 1.5 0 0 0 1.5 1.5H7l2.5 4a1 1 0 0 0 1.8-.5V16l6.9 2.7A1 1 0 0 0 19.5 18V6a1 1 0 0 0-1.3-.95L11.3 7.7H5.5A1.5 1.5 0 0 0 4 9.2v1.3Z"
        fill="currentColor"
      />
      <path
        d="M21 9.5v5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MouseIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...baseProps({ className, ...rest })} viewBox="0 0 24 24">
      <rect
        x="6.5"
        y="2.8"
        width="11"
        height="18.4"
        rx="5.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M12 7v3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function KeyboardIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...baseProps({ className, ...rest })} viewBox="0 0 24 24">
      <rect
        x="2.5"
        y="5.5"
        width="19"
        height="13"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M6.5 9.5h.1M10 9.5h.1M13.5 9.5h.1M17 9.5h.1M6.5 12.8h.1M10 12.8h.1M13.5 12.8h.1M17 12.8h.1M8 15.5h8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PinIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...baseProps({ className, ...rest })} viewBox="0 0 24 24">
      <path
        d="M12 21.5s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0c0 5.4 6.5 11 6.5 11Z"
        fill="#FF7425"
        stroke="#C24D0F"
        strokeWidth="1.3"
      />
      <circle cx="12" cy="10.2" r="2.6" fill="#fff" />
    </svg>
  );
}

export function FlagIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...baseProps({ className, ...rest })} viewBox="0 0 24 24">
      <path d="M6 21V3.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M7 4.2c3.6-1.5 6 1.2 9.5-.2v8.2c-3.5 1.4-5.9-1.3-9.5.2V4.2Z"
        fill="#F25F5C"
        stroke="#B8322F"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CheckIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...baseProps({ className, ...rest })} viewBox="0 0 24 24">
      <path
        d="M5 12.5 9.8 17.2 19 7.5"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HelpIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...baseProps({ className, ...rest })} viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path
        d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="16.8" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function SlidersIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...baseProps({ className, ...rest })} viewBox="0 0 24 24">
      <path
        d="M4 7h10M18 7h2M4 17h2M10 17h10M4 12h4M12 12h8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="16" cy="7" r="2.2" fill="currentColor" />
      <circle cx="8" cy="12" r="2.2" fill="currentColor" />
      <circle cx="8" cy="17" r="2.2" fill="currentColor" />
    </svg>
  );
}

export function SkipIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...baseProps({ className, ...rest })} viewBox="0 0 24 24">
      <path d="M5 5.5 13 12l-8 6.5v-13Z" fill="currentColor" />
      <path d="M14.5 5.5 22.5 12l-8 6.5v-13Z" fill="currentColor" />
      <path d="M3 5v14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function PlayTriangleIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...baseProps({ className, ...rest })} viewBox="0 0 24 24">
      <path d="M8 5.2 19 12 8 18.8V5.2Z" fill="currentColor" />
    </svg>
  );
}

export function RotatePhoneIcon({ className, ...rest }: IconProps) {
  return (
    <svg {...baseProps({ className, ...rest })} viewBox="0 0 120 120">
      <path
        d="M96 38a42 42 0 0 0-72-9"
        stroke="#8C6FE8"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="2 11"
      />
      <path
        d="M24 82a42 42 0 0 0 72 9"
        stroke="#8C6FE8"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="2 11"
      />
      <rect
        x="40"
        y="20"
        width="40"
        height="68"
        rx="9"
        fill="#EDE8FF"
        stroke="#FFFFFF"
        strokeWidth="4"
      />
      <rect x="46" y="28" width="28" height="46" rx="4" fill="#3E96AF" />
      <circle cx="60" cy="81" r="3" fill="#1B0B5E" />
      <path
        d="M30 28a44 44 0 0 1 14-11"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M26 19l6 10 11-4" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}
