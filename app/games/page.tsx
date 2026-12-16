import { GamesHub } from '@/components/hub/GamesHub';
import { isValidLevel } from '@/lib/demo/levels';
import { parseSeedParam } from '@/lib/engine/seed';

interface GamesPageProps {
  searchParams: Promise<{ level?: string | string[]; seed?: string | string[] }>;
}

export default async function GamesPage({ searchParams }: GamesPageProps) {
  const sp = await searchParams;
  const rawLevel = Array.isArray(sp.level) ? sp.level[0] : sp.level;
  const initialLevel = rawLevel && isValidLevel(rawLevel) ? rawLevel : 'basic';
  const parsedSeed = parseSeedParam(sp.seed);
  const seedQuery = parsedSeed !== null ? String(parsedSeed) : null;

  return <GamesHub initialLevel={initialLevel} seedQuery={seedQuery} />;
}
