import { redirect } from 'next/navigation';
import { SingleGameRoot } from '@/components/games/SingleGameRoot';
import { isValidStageId } from '@/lib/demo/config';
import { isValidLevel } from '@/lib/demo/levels';
import { parseSeedParam } from '@/lib/engine/seed';

interface SingleGamePageProps {
  params: Promise<{ stageId: string }>;
  searchParams: Promise<{
    level?: string | string[];
    seed?: string | string[];
    quick?: string | string[];
  }>;
}

export default async function SingleGamePage({ params, searchParams }: SingleGamePageProps) {
  const { stageId } = await params;
  if (!isValidStageId(stageId)) {
    redirect('/');
  }

  const sp = await searchParams;
  const rawLevel = Array.isArray(sp.level) ? sp.level[0] : sp.level;
  const level = rawLevel && isValidLevel(rawLevel) ? rawLevel : 'basic';
  const initialSeed = parseSeedParam(sp.seed);
  const rawQuick = Array.isArray(sp.quick) ? sp.quick[0] : sp.quick;
  const skipTutorial = rawQuick === '1' || rawQuick === 'true';

  return (
    <SingleGameRoot
      stageId={stageId}
      level={level}
      initialSeed={initialSeed}
      skipTutorial={skipTutorial}
    />
  );
}
