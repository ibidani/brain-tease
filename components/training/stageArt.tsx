import type { StageId } from '@/lib/engine/types';

export const STAGE_MEDALLION_BG: Record<StageId, string> = {
  'missing-piece': '#FFF4DC',
  rolling: '#FFF0D1',
  'lost-in-space': '#E8E2FF',
  'swim-with-the-flow': '#DDF3F9',
  'frequent-passenger': '#FFE8D8',
};

export function StageMedallionArt({
  stageId,
  className,
}: {
  stageId: StageId;
  className?: string;
}) {
  const common = {
    viewBox: '0 0 64 64',
    className,
    'aria-hidden': true,
    focusable: 'false' as const,
    xmlns: 'http://www.w3.org/2000/svg',
  };

  switch (stageId) {
    case 'missing-piece':
      return (
        <svg {...common}>
          <rect x="13" y="13" width="17" height="17" rx="4" fill="#FFFFFF" stroke="#1B0B5E" strokeWidth="2" />
          <path d="M21.5 17.5 26 26.5H17L21.5 17.5Z" fill="#FF7425" />
          <rect x="34" y="13" width="17" height="17" rx="4" fill="#FFFFFF" stroke="#1B0B5E" strokeWidth="2" />
          <circle cx="42.5" cy="21.5" r="4.5" fill="#3E96AF" />
          <rect x="13" y="34" width="17" height="17" rx="4" fill="#FFFFFF" stroke="#1B0B5E" strokeWidth="2" />
          <rect x="18" y="39" width="7" height="7" rx="1.5" fill="#8C6FE8" />
          <rect
            x="34"
            y="34"
            width="17"
            height="17"
            rx="4"
            fill="#FFF8EC"
            stroke="#FF7425"
            strokeWidth="2"
            strokeDasharray="3.5 3"
          />
          <text x="42.5" y="46.5" textAnchor="middle" fontSize="12" fontWeight="800" fill="#FF7425">
            ?
          </text>
        </svg>
      );
    case 'rolling':
      return (
        <svg {...common}>
          <path d="M10 47H54" stroke="#1B0B5E" strokeWidth="3" strokeLinecap="round" />
          <rect x="37" y="38" width="15" height="13" rx="4" fill="#FFB94F" stroke="#1B0B5E" strokeWidth="2" />
          <circle cx="24" cy="33" r="7" fill="#FF7425" stroke="#1B0B5E" strokeWidth="2" />
          <path d="M11 29Q15 24 20 25" stroke="#3E96AF" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M11 37H17" stroke="#3E96AF" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="47" cy="20" r="5" fill="#4A2BB5" stroke="#1B0B5E" strokeWidth="2" />
          <path d="M44.8 17.8 49.2 22.2 M49.2 17.8 44.8 22.2" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'lost-in-space':
      return (
        <svg {...common}>
          <circle cx="32" cy="33" r="12" fill="#4A2BB5" stroke="#1B0B5E" strokeWidth="2" />
          <ellipse
            cx="32"
            cy="33"
            rx="21"
            ry="6.5"
            fill="none"
            stroke="#3E96AF"
            strokeWidth="2.5"
            transform="rotate(-18 32 33)"
          />
          <circle cx="24" cy="28" r="2.4" fill="#8C6FE8" />
          <circle cx="37" cy="38" r="1.8" fill="#8C6FE8" />
          <circle cx="14" cy="16" r="3.5" fill="#FFB94F" />
          <circle cx="51" cy="17" r="2.8" fill="#FF7425" />
          <path d="M50 43v8M46 47h8" stroke="#3E96AF" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'swim-with-the-flow':
      return (
        <svg {...common}>
          <path
            d="M9 48Q18 42 27 48T45 48T59 48"
            fill="none"
            stroke="#3E96AF"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.6"
          />
          <path d="M16 30Q28 18 43 30 28 42 16 30Z" fill="#3E96AF" stroke="#1B0B5E" strokeWidth="2" />
          <path d="M42 30 52 22V38Z" fill="#3E96AF" stroke="#1B0B5E" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="25" cy="28" r="2.2" fill="#FFFFFF" />
          <path
            d="M22 15H33M28.5 10.5 33 15l-4.5 4.5"
            fill="none"
            stroke="#FF7425"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'frequent-passenger':
      return (
        <svg {...common}>
          <rect x="9" y="21" width="46" height="25" rx="9" fill="#FFB94F" stroke="#1B0B5E" strokeWidth="2" />
          <rect x="15" y="27" width="11" height="9" rx="2.5" fill="#FFFFFF" stroke="#1B0B5E" strokeWidth="1.5" />
          <circle cx="40" cy="31" r="7" fill="#FFFFFF" stroke="#1B0B5E" strokeWidth="1.8" />
          <circle cx="37.5" cy="30" r="1.2" fill="#1B0B5E" />
          <circle cx="42.5" cy="30" r="1.2" fill="#1B0B5E" />
          <path d="M37.5 34Q40 36 42.5 34" fill="none" stroke="#1B0B5E" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="21" cy="47" r="4.5" fill="#1B0B5E" />
          <circle cx="21" cy="47" r="1.8" fill="#D9D2FA" />
          <circle cx="43" cy="47" r="4.5" fill="#1B0B5E" />
          <circle cx="43" cy="47" r="1.8" fill="#D9D2FA" />
        </svg>
      );
  }
}

export function StageIntroArt({
  stageId,
  className,
}: {
  stageId: StageId;
  className?: string;
}) {
  const common = {
    viewBox: '0 0 120 72',
    className,
    'aria-hidden': true,
    focusable: 'false' as const,
    xmlns: 'http://www.w3.org/2000/svg',
  };

  switch (stageId) {
    case 'missing-piece':
      return (
        <svg {...common}>
          <rect x="10" y="12" width="28" height="28" rx="8" fill="#FFFFFF" stroke="#1B0B5E" strokeWidth="2.5" />
          <path d="M24 18 33 34H15L24 18Z" fill="#FF7425" />
          <rect x="46" y="12" width="28" height="28" rx="8" fill="#FFFFFF" stroke="#1B0B5E" strokeWidth="2.5" />
          <circle cx="60" cy="26" r="8" fill="#3E96AF" />
          <rect
            x="82"
            y="12"
            width="28"
            height="28"
            rx="8"
            fill="#FFF8EC"
            stroke="#FF7425"
            strokeWidth="2.5"
            strokeDasharray="5 4"
          />
          <text x="96" y="32" textAnchor="middle" fontSize="18" fontWeight="800" fill="#FF7425">
            ?
          </text>
          <rect x="24" y="48" width="72" height="14" rx="7" fill="#FFFFFF" stroke="#1B0B5E" strokeWidth="2" />
          <circle cx="40" cy="55" r="3" fill="#3E96AF" />
          <circle cx="60" cy="55" r="3" fill="#8C6FE8" />
          <circle cx="80" cy="55" r="3" fill="#FFB94F" />
        </svg>
      );
    case 'rolling':
      return (
        <svg {...common}>
          <rect x="8" y="40" width="104" height="16" rx="8" fill="#FFFFFF" stroke="#1B0B5E" strokeWidth="2.5" />
          <rect x="74" y="35" width="26" height="26" rx="7" fill="#FFB94F" stroke="#1B0B5E" strokeWidth="2.5" />
          <circle cx="38" cy="27" r="12" fill="#FF7425" stroke="#1B0B5E" strokeWidth="2.5" />
          <path d="M14 25H24M10 34H20" stroke="#3E96AF" strokeWidth="3" strokeLinecap="round" />
          <circle cx="98" cy="15" r="8" fill="#4A2BB5" stroke="#1B0B5E" strokeWidth="2.5" />
          <path d="M95 12 101 18 M101 12 95 18" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'lost-in-space':
      return (
        <svg {...common}>
          <rect x="8" y="10" width="104" height="52" rx="16" fill="#FFFFFF" opacity="0.65" />
          <circle cx="32" cy="36" r="13" fill="#FFB94F" stroke="#1B0B5E" strokeWidth="2.5" />
          <path d="M32 23A13 13 0 0 1 32 49" fill="none" stroke="#F39200" strokeWidth="2.5" />
          <circle cx="62" cy="36" r="13" fill="#3E96AF" stroke="#1B0B5E" strokeWidth="2.5" />
          <circle cx="58" cy="32" r="3" fill="#FFFFFF" opacity="0.85" />
          <rect
            x="84"
            y="23"
            width="26"
            height="26"
            rx="8"
            fill="#FFF8EC"
            stroke="#FF7425"
            strokeWidth="2.5"
            strokeDasharray="4 3"
          />
          <path d="M97 30v12M91 36h12" stroke="#FF7425" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'swim-with-the-flow':
      return (
        <svg {...common}>
          <path
            d="M8 56Q22 48 36 56T64 56T92 56T114 56"
            fill="none"
            stroke="#3E96AF"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path d="M22 32Q40 16 60 32 40 48 22 32Z" fill="#3E96AF" stroke="#1B0B5E" strokeWidth="2.5" />
          <path d="M59 32 74 20V44Z" fill="#3E96AF" stroke="#1B0B5E" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="34" cy="29" r="3" fill="#FFFFFF" />
          <path
            d="M78 26H94M88 20l6 6-6 6"
            fill="none"
            stroke="#FF7425"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'frequent-passenger':
      return (
        <svg {...common}>
          <rect x="10" y="16" width="100" height="38" rx="12" fill="#FFB94F" stroke="#1B0B5E" strokeWidth="2.5" />
          <rect x="20" y="24" width="20" height="14" rx="4" fill="#FFFFFF" stroke="#1B0B5E" strokeWidth="2" />
          <circle cx="58" cy="31" r="10" fill="#FFFFFF" stroke="#1B0B5E" strokeWidth="2" />
          <circle cx="54" cy="29" r="1.6" fill="#1B0B5E" />
          <circle cx="62" cy="29" r="1.6" fill="#1B0B5E" />
          <path d="M54 34Q58 37 62 34" fill="none" stroke="#1B0B5E" strokeWidth="2" strokeLinecap="round" />
          <circle cx="88" cy="31" r="9" fill="#EDE8FF" stroke="#1B0B5E" strokeWidth="2" />
          <circle cx="85" cy="29" r="1.5" fill="#1B0B5E" />
          <circle cx="91" cy="29" r="1.5" fill="#1B0B5E" />
          <path d="M85 34H91" stroke="#1B0B5E" strokeWidth="2" strokeLinecap="round" />
          <circle cx="30" cy="56" r="7" fill="#1B0B5E" />
          <circle cx="30" cy="56" r="3" fill="#D9D2FA" />
          <circle cx="88" cy="56" r="7" fill="#1B0B5E" />
          <circle cx="88" cy="56" r="3" fill="#D9D2FA" />
        </svg>
      );
  }
}
