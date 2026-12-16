import Link from 'next/link';
import { Gamepad2, RotateCcw } from 'lucide-react';
import { COPY } from '@/lib/demo/copy';

function BrainNetworkArt() {
  return (
    <svg
      viewBox="0 0 480 420"
      className="h-auto w-full max-w-[440px]"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="bt-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8C6FE8" stopOpacity="0.65" />
          <stop offset="65%" stopColor="#3E96AF" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#1B0B5E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bt-brain" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFB94F" />
          <stop offset="50%" stopColor="#F39200" />
          <stop offset="100%" stopColor="#8C6FE8" />
        </linearGradient>
      </defs>

      <circle cx="240" cy="210" r="195" fill="url(#bt-glow)" />

      {/* Network orbit rings */}
      <circle
        cx="240"
        cy="210"
        r="150"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="2"
        strokeDasharray="8 8"
      />
      <circle
        cx="240"
        cy="210"
        r="108"
        stroke="rgba(255,255,255,0.3)"
        strokeWidth="1.5"
      />

      {/* Connecting neural lines */}
      <g stroke="rgba(255,255,255,0.45)" strokeWidth="2.5">
        <line x1="120" y1="120" x2="210" y2="175" />
        <line x1="365" y1="115" x2="275" y2="175" />
        <line x1="105" y1="275" x2="195" y2="235" />
        <line x1="375" y1="285" x2="285" y2="235" />
        <line x1="240" y1="62" x2="240" y2="140" />
        <line x1="240" y1="290" x2="240" y2="358" />
      </g>

      {/* Abstract stylized brain silhouette */}
      <path
        d="M236 135 C205 125 168 145 162 178 C144 190 144 225 162 240 C166 272 198 292 236 286 Z"
        fill="url(#bt-brain)"
        fillOpacity="0.92"
        stroke="#FFFFFF"
        strokeWidth="3"
      />
      <path
        d="M244 135 C275 125 312 145 318 178 C336 190 336 225 318 240 C314 272 282 292 244 286 Z"
        fill="#3E96AF"
        fillOpacity="0.92"
        stroke="#FFFFFF"
        strokeWidth="3"
      />

      {/* Inner neural folds */}
      <path
        d="M192 175 Q210 190 194 210 Q212 228 198 250"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M288 175 Q270 190 286 210 Q268 228 282 250"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Outer nodes */}
      <circle cx="120" cy="120" r="14" fill="#FFB94F" stroke="#FFFFFF" strokeWidth="3" />
      <circle cx="365" cy="115" r="14" fill="#21B35B" stroke="#FFFFFF" strokeWidth="3" />
      <circle cx="105" cy="275" r="13" fill="#8C6FE8" stroke="#FFFFFF" strokeWidth="3" />
      <circle cx="375" cy="285" r="13" fill="#FF7425" stroke="#FFFFFF" strokeWidth="3" />
      <circle cx="240" cy="62" r="12" fill="#FFFFFF" stroke="#3E96AF" strokeWidth="3" />
      <circle cx="240" cy="358" r="12" fill="#FFFFFF" stroke="#FFB94F" strokeWidth="3" />
    </svg>
  );
}

export function EndScreen() {
  return (
    <main className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-gradient-to-br from-[#1B0B5E] via-[#246692] to-[#3E96AF] text-white">
      <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col justify-between px-6 py-8 sm:px-10 sm:py-12">
        {/* Brand Wordmark */}
        <header className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-3">
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              aria-hidden="true"
              focusable="false"
            >
              <rect width="40" height="40" rx="12" fill="#1B0B5E" />
              <circle cx="15" cy="20" r="7" fill="#FFB94F" />
              <circle cx="25" cy="20" r="7" fill="#3E96AF" fillOpacity="0.9" />
              <circle cx="20" cy="13" r="4" fill="#FFFFFF" />
            </svg>
            <span className="text-2xl font-extrabold text-white" dir="ltr">
              {COPY.brand}
            </span>
          </Link>
        </header>

        {/* Main Split Content */}
        <div className="my-8 grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <section className="flex flex-col items-start text-start">
            <h1 className="text-4xl leading-tight font-extrabold text-white sm:text-6xl">
              {COPY.end.heading}
            </h1>
            <p className="mt-4 text-xl leading-relaxed font-semibold text-[#EDF5FF] sm:text-2xl">
              {COPY.end.subheading}
            </p>
            <p className="mt-3 text-3xl font-extrabold text-[var(--orange-soft)] sm:text-4xl">
              {COPY.end.highlight}
            </p>

            <div className="mt-8 flex w-full flex-col gap-4 sm:w-auto sm:flex-row">
              <Link
                href="/"
                className="inline-flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-[16px] bg-[#1B8A45] px-8 py-3.5 text-xl font-extrabold text-white shadow-[0_5px_0_#116230] transition hover:bg-[#17783C] active:translate-y-0.5 sm:w-auto sm:min-w-[200px]"
              >
                <Gamepad2 className="h-5 w-5" aria-hidden="true" />
                <span>{COPY.end.allGamesCta}</span>
              </Link>
              <Link
                href="/demo/select"
                className="inline-flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-[16px] bg-white px-8 py-3.5 text-xl font-extrabold text-[#1B0B5E] shadow-[0_5px_0_#C9C2E8] transition hover:bg-[#F5F2FF] active:translate-y-0.5 sm:w-auto sm:min-w-[200px]"
              >
                <RotateCcw className="h-5 w-5" aria-hidden="true" />
                <span>{COPY.end.retryDemoCta}</span>
              </Link>
            </div>
          </section>

          <div className="flex items-center justify-center">
            <BrainNetworkArt />
          </div>
        </div>

        {/* Cognitive Skills Footer */}
        <footer className="border-t border-white/20 pt-6">
          <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-base font-bold text-white/95 sm:justify-start">
            {COPY.select.footerSkills.map((skill) => (
              <li key={skill} className="inline-flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="inline-block h-3.5 w-3.5 shrink-0 rounded-full bg-[var(--orange-soft)]"
                />
                <span>{skill}</span>
              </li>
            ))}
          </ul>
        </footer>
      </div>
    </main>
  );
}
