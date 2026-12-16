import Link from 'next/link';
import { COPY } from '@/lib/demo/copy';

export default function NotFoundPage() {
  return (
    <main className="bt-starfield flex min-h-dvh flex-col items-center justify-center px-6 py-12 text-center">
      <div className="max-w-md rounded-3xl bg-white/95 p-8 text-[var(--ink-on-light)] shadow-[var(--shadow-purple)]">
        <h1 className="text-3xl font-extrabold text-[#1B3FD0]">{COPY.notFound.title}</h1>
        <p className="mt-4 text-base font-medium leading-relaxed text-[#2A1A7A]">
          {COPY.notFound.body}
        </p>
        <Link
          href="/demo/select"
          className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-[#198744] px-7 py-3 text-lg font-bold text-white shadow-[0_4px_0_#116230] transition hover:bg-[#157439] active:translate-y-0.5"
        >
          {COPY.notFound.backCta}
        </Link>
      </div>
    </main>
  );
}
