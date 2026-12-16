export function StarfieldBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 65% at 50% 8%, #8C6FE8 0%, #4A2BB5 46%, #1B0B5E 100%)',
        }}
      />
      <div className="bt-starfield absolute inset-0 opacity-85" />
      <svg
        className="absolute bottom-0 left-0 h-[38vh] w-full opacity-35"
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id="bt-aurora" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3E96AF" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#8C6FE8" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#3E96AF" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <path
          d="M0 240 Q 360 120 720 210 T 1440 165 L 1440 360 L 0 360 Z"
          fill="url(#bt-aurora)"
        />
      </svg>
    </div>
  );
}
