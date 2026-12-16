'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { COPY } from '@/lib/demo/copy';
import { LEVEL_META, LEVEL_ORDER } from '@/lib/demo/levels';
import { parseSeedParam } from '@/lib/engine/seed';
import { StarfieldBackground } from '@/components/ui/StarfieldBackground';
import { LevelIllustration } from './LevelIllustrations';

export function SelectScreen() {
  const searchParams = useSearchParams();
  const parsedSeed = parseSeedParam(searchParams.get('seed'));
  const seedQuery = parsedSeed !== null ? String(parsedSeed) : null;
  return (
    <main className="relative flex min-h-dvh w-full flex-col items-center px-4 pb-8 text-center">
      <StarfieldBackground />

      <div className="mt-8 flex w-full max-w-[960px] flex-col items-center sm:mt-[clamp(4rem,14vh,10rem)]">
        <h1 className="text-[38px] leading-[45px] font-extrabold text-white drop-shadow-[0_4px_18px_rgba(10,4,40,0.4)] sm:text-[clamp(2.375rem,6vw,5rem)] sm:leading-[1.12]">
          {COPY.select.heading}
        </h1>

        <nav
          aria-label={COPY.select.heading}
          className="mt-10 flex w-full flex-col items-center gap-6 sm:mt-12"
        >
          {LEVEL_ORDER.map((levelId) => {
            const meta = LEVEL_META[levelId];
            const href = seedQuery ? `${meta.href}?seed=${encodeURIComponent(seedQuery)}` : meta.href;
            return (
              <Link
                key={meta.id}
                href={href}
                style={{ backgroundColor: meta.bgColor }}
                className="group relative flex h-[81px] w-full max-w-[340px] items-center justify-center rounded-[16px] px-6 text-[32px] font-extrabold text-[#1B0B5E] shadow-[0_14px_34px_rgba(10,4,40,0.34)] transition duration-150 hover:-translate-y-0.5 hover:brightness-[1.04] hover:shadow-[0_18px_42px_rgba(10,4,40,0.44)] active:scale-[0.985] sm:h-[80px] sm:max-w-[560px] sm:rounded-[16px_50px_50px_16px] sm:text-[37px]"
              >
                <span className="pointer-events-none absolute -top-2 right-0 hidden -translate-y-1 translate-x-3 sm:block">
                  <LevelIllustration kind={meta.illustration} />
                </span>
                <span>{meta.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-7">
          <Link
            href={seedQuery ? `/?seed=${encodeURIComponent(seedQuery)}` : '/'}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/25 bg-white/10 px-6 py-2.5 text-base font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
          >
            {COPY.select.allGamesLink}
          </Link>
        </div>
      </div>

      <footer className="mt-auto w-full max-w-[1140px] pt-10 sm:pt-24">
        <ul className="mx-6 my-4 flex flex-col-reverse items-center justify-center gap-6 text-[18px] leading-[24px] font-bold text-white sm:mx-0 sm:my-0 sm:flex-row sm:flex-wrap sm:gap-x-12 sm:gap-y-5 sm:text-[clamp(1.125rem,2vw,2.1875rem)] sm:leading-[1.25]">
          {COPY.select.footerSkills.map((skill) => (
            <li key={skill} className="inline-flex items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-block h-4 w-4 shrink-0 rounded-full bg-[var(--teal)] shadow-[0_0_12px_rgba(62,150,175,0.75)] sm:h-6 sm:w-6"
              />
              <span>{skill}</span>
            </li>
          ))}
        </ul>
      </footer>
    </main>
  );
}
