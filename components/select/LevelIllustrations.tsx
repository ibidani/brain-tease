export function LevelIllustration({
  kind,
}: {
  kind: 'checklist' | 'gauge' | 'rocket';
}) {
  if (kind === 'checklist') {
    return (
      <svg
        width="85"
        height="85"
        viewBox="0 0 85 85"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="42.5" cy="42.5" r="39" fill="#FFF4DC" stroke="#1B0B5E" strokeWidth="2.5" />
        <rect x="24" y="21" width="37" height="45" rx="7" fill="#FFFFFF" stroke="#1B0B5E" strokeWidth="2.5" />
        <rect x="33" y="16" width="19" height="9" rx="4" fill="#3E96AF" stroke="#1B0B5E" strokeWidth="2" />
        <path d="M31 35 L35 39 L42 31" stroke="#1B8A45" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="46" y1="35" x2="55" y2="35" stroke="#1B0B5E" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M31 46 L35 50 L42 42" stroke="#1B8A45" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="46" y1="46" x2="55" y2="46" stroke="#1B0B5E" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="34" cy="56" r="2.5" fill="#F39200" />
        <line x1="42" y1="56" x2="55" y2="56" stroke="#1B0B5E" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'gauge') {
    return (
      <svg
        width="85"
        height="85"
        viewBox="0 0 85 85"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="42.5" cy="42.5" r="39" fill="#FFF0D1" stroke="#1B0B5E" strokeWidth="2.5" />
        <path
          d="M19 52 A25 25 0 0 1 66 52"
          stroke="#1B0B5E"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M23 48 A21 21 0 0 1 42.5 27"
          stroke="#21B35B"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M42.5 27 A21 21 0 0 1 62 48"
          stroke="#FF7425"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <line x1="42.5" y1="53" x2="56" y2="37" stroke="#1B0B5E" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="42.5" cy="53" r="5" fill="#3E96AF" stroke="#1B0B5E" strokeWidth="2" />
        <circle cx="28" cy="62" r="5" fill="#F39200" stroke="#1B0B5E" strokeWidth="2" />
        <circle cx="57" cy="62" r="5" fill="#4A2BB5" stroke="#1B0B5E" strokeWidth="2" />
      </svg>
    );
  }

  return (
    <svg
      width="85"
      height="85"
      viewBox="0 0 85 85"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="42.5" cy="42.5" r="39" fill="#FFE6D4" stroke="#1B0B5E" strokeWidth="2.5" />
      <circle cx="42.5" cy="42.5" r="24" stroke="#8C6FE8" strokeWidth="2" strokeDasharray="4 4" />
      <path
        d="M42.5 18 C52 28 54 41 51 54 L34 54 C31 41 33 28 42.5 18 Z"
        fill="#FFFFFF"
        stroke="#1B0B5E"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="42.5" cy="36" r="5.5" fill="#3E96AF" stroke="#1B0B5E" strokeWidth="2" />
      <path d="M34 45 L25 54 L34 54 Z" fill="#FF7425" stroke="#1B0B5E" strokeWidth="2" strokeLinejoin="round" />
      <path d="M51 45 L60 54 L51 54 Z" fill="#FF7425" stroke="#1B0B5E" strokeWidth="2" strokeLinejoin="round" />
      <path d="M38 56 L42.5 67 L47 56 Z" fill="#FFB94F" stroke="#1B0B5E" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}
