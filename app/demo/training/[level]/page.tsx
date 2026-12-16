import { redirect } from 'next/navigation';
import { isValidLevel } from '@/lib/demo/levels';
import { parseSeedParam } from '@/lib/engine/seed';
import { TrainingRoot } from '@/components/training/TrainingRoot';

interface TrainingPageProps {
  params: Promise<{ level: string }>;
  searchParams: Promise<{ seed?: string | string[] }>;
}

export default async function TrainingPage({ params, searchParams }: TrainingPageProps) {
  const { level } = await params;
  if (!isValidLevel(level)) {
    redirect('/demo/select');
  }

  const sp = await searchParams;
  const initialSeed = parseSeedParam(sp.seed);

  return <TrainingRoot level={level} initialSeed={initialSeed} />;
}
