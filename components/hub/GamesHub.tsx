'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Clock, Keyboard, Mouse, Play, Sparkles, Zap } from 'lucide-react';
import { STAGE_MEDALLION_BG, StageIntroArt } from '@/components/training/stageArt';
import { Badge } from '@/components/ui/Badge';
import { StarfieldBackground } from '@/components/ui/StarfieldBackground';
import { getStagesForLevel } from '@/lib/demo/config';
import { COPY } from '@/lib/demo/copy';
import { isValidLevel, LEVEL_META, LEVEL_ORDER } from '@/lib/demo/levels';
import { parseSeedParam } from '@/lib/engine/seed';
import type { Level } from '@/lib/engine/types';
import { cn } from '@/lib/utils';

export function GamesHub() {
  const searchParams = useSearchParams();
  const rawLevel = searchParams.get('level');
  const queryLevel: Level = rawLevel && isValidLevel(rawLevel) ? rawLevel : 'basic';
  const parsedSeed = parseSeedParam(searchParams.get('seed'));
  const seedQuery = parsedSeed !== null ? String(parsedSeed) : null;

  const [selectedLevel, setSelectedLevel] = useState<Level>(queryLevel);
  useEffect(() => {
    if (rawLevel && isValidLevel(rawLevel)) {
      setSelectedLevel(rawLevel);
    }
  }, [rawLevel]);
  const stages = getStagesForLevel(selectedLevel);
  const levelMeta = LEVEL_META[selectedLevel];
  const seedSuffix = seedQuery ? `&seed=${encodeURIComponent(seedQuery)}` : '';
  const selectHref = seedQuery
    ? `/demo/select?seed=${encodeURIComponent(seedQuery)}`
    : '/demo/select';
  const fullTrainingHref = seedQuery
    ? `${levelMeta.href}?seed=${encodeURIComponent(seedQuery)}`
    : levelMeta.href;

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-hidden text-white">
      <StarfieldBackground />

      {/* Top Navigation */}
      <header className="mx-auto flex w-full max-w-[1220px] flex-wrap items-center justify-between gap-4 px-4 pt-5 pb-2 sm:px-8 sm:pt-7">
        <Link href="/" className="inline-flex items-center gap-3">
          <svg
            width="42"
            height="42"
            viewBox="0 0 40 40"
            fill="none"
            aria-hidden="true"
            focusable="false"
          >
            <rect width="40" height="40" rx="12" fill="#0B0824" />
            <circle cx="15" cy="21" r="7" fill="#FFB94F" />
            <circle cx="25" cy="21" r="7" fill="#3E96AF" fillOpacity="0.95" />
            <circle cx="20" cy="13" r="4.5" fill="#FFFFFF" />
          </svg>
          <span className="text-2xl font-extrabold text-white" dir="ltr">
            {COPY.brand}
          </span>
        </Link>

        <nav aria-label={COPY.hub.backToHub} className="flex items-center gap-2.5">
          <Link
            href={selectHref}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20 sm:text-base"
          >
            <Sparkles className="h-4 w-4 text-[var(--orange-soft)]" aria-hidden="true" />
            <span>{COPY.hub.fullDemoCta}</span>
          </Link>
        </nav>
      </header>

      <main className="mx-auto flex w-full max-w-[1220px] flex-1 flex-col px-4 py-6 sm:px-8 sm:py-10">
        {/* Hero Section */}
        <section className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0B0824]/60 px-4 py-1.5 text-sm font-bold text-[var(--orange-soft)] shadow-sm">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {COPY.hub.badge}
          </span>

          <h1 className="mt-4 text-4xl leading-tight font-extrabold text-white drop-shadow-[0_4px_18px_rgba(10,4,40,0.4)] sm:text-6xl">
            {COPY.hub.heading}
          </h1>

          <p className="mt-3 max-w-[680px] text-base leading-relaxed font-medium text-[var(--ink-muted)] sm:text-xl">
            {COPY.hub.subheading}
          </p>

          {/* Level Picker + Full Sequence CTA */}
          <div className="mt-7 flex w-full max-w-[820px] flex-col items-center justify-center gap-4 rounded-[24px] border border-white/15 bg-[#0B0824]/65 p-4 shadow-[var(--shadow-purple)] backdrop-blur-sm sm:flex-row sm:justify-between sm:px-6 sm:py-4">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span className="text-sm font-bold text-[var(--ink-muted)] sm:text-base">
                {COPY.hub.levelSelectorLabel}
              </span>
              <div
                role="group"
                aria-label={COPY.hub.levelSelectorLabel}
                className="flex flex-wrap items-center justify-center gap-2"
              >
                {LEVEL_ORDER.map((lvl) => {
                  const meta = LEVEL_META[lvl];
                  const isActive = lvl === selectedLevel;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedLevel(lvl)}
                      style={isActive ? { backgroundColor: meta.bgColor } : undefined}
                      className={cn(
                        'inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full px-5 py-2 text-sm font-extrabold transition sm:text-base',
                        isActive
                          ? 'text-[#1B0B5E] shadow-[0_4px_16px_rgba(243,146,0,0.35)]'
                          : 'border border-white/20 bg-white/10 text-white hover:bg-white/20',
                      )}
                    >
                      {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <Link
              href={fullTrainingHref}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-[16px] bg-[#1B8A45] px-6 py-2.5 text-base font-extrabold text-white shadow-[0_4px_0_#116230] transition hover:bg-[#17783C] active:translate-y-0.5"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>{COPY.hub.fullDemoCta}</span>
            </Link>
          </div>
        </section>

        {/* All 5 Games Grid */}
        <section
          aria-label={COPY.hub.badge}
          className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {stages.map((stage) => {
            const tutorialHref = `/games/${stage.id}?level=${selectedLevel}${seedSuffix}`;
            const quickHref = `/games/${stage.id}?level=${selectedLevel}&quick=1${seedSuffix}`;
            return (
              <article
                key={stage.id}
                data-testid={`game-card-${stage.id}`}
                className="flex flex-col overflow-hidden rounded-[26px] border border-white/15 bg-white text-[var(--ink-on-light)] shadow-[var(--shadow-purple)] transition duration-150 hover:-translate-y-1"
              >
                {/* Art Banner */}
                <div
                  style={{ backgroundColor: STAGE_MEDALLION_BG[stage.id] }}
                  className="relative flex h-[154px] items-center justify-center border-b border-[#E5E0FA] px-4"
                >
                  <span className="absolute top-3 start-3 rounded-full bg-[#1B0B5E] px-3 py-1 text-xs font-extrabold text-white">
                    {COPY.hub.stageOrderBadge(stage.order)}
                  </span>

                  <div className="absolute top-3 end-3 flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-[#1B0B5E] shadow-xs">
                      {stage.deviceHint === 'mouse' ? (
                        <Mouse className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {stage.deviceHint === 'mouse'
                        ? COPY.hub.deviceMouseShort
                        : COPY.hub.deviceKeyboardShort}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-[#1B0B5E] shadow-xs">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {COPY.hub.durationLabel(stage.durationSec)}
                    </span>
                  </div>

                  <StageIntroArt stageId={stage.id} className="h-[104px] w-[174px]" />
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="text-2xl font-extrabold text-[#1B3FD0]">{stage.title}</h2>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {stage.focus.map((chip) => (
                      <Badge key={chip} tone="purple" className="text-xs">
                        {chip}
                      </Badge>
                    ))}
                  </div>

                  <p className="mt-3 flex-1 text-sm leading-relaxed font-medium text-[#2A1A7A]">
                    {stage.introDescription}
                  </p>

                  {/* Direct Play CTAs */}
                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <Link
                      href={tutorialHref}
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-[14px] bg-[#1B8A45] px-4 py-2.5 text-sm font-extrabold text-white shadow-[0_3px_0_#116230] transition hover:bg-[#17783C] active:translate-y-0.5"
                    >
                      <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                      <span>{COPY.hub.playWithTutorial}</span>
                    </Link>
                    <Link
                      href={quickHref}
                      className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-[14px] border border-[#D9D2FA] bg-[#F5F2FF] px-4 py-2.5 text-sm font-extrabold text-[#1B0B5E] transition hover:bg-[#EAE3FF] active:translate-y-0.5"
                    >
                      <Zap className="h-4 w-4 text-[#F39200]" aria-hidden="true" />
                      <span>{COPY.hub.quickPlay}</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </main>

      {/* Footer */}
      <footer className="mx-auto mt-auto w-full max-w-[1220px] border-t border-white/15 px-4 py-8 sm:px-8">
        <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-base font-bold text-white/95 sm:text-lg">
          {COPY.select.footerSkills.map((skill) => (
            <li key={skill} className="inline-flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-block h-3.5 w-3.5 shrink-0 rounded-full bg-[var(--teal)]"
              />
              <span>{skill}</span>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  );
}
