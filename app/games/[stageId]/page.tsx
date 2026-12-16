import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { SingleGameRoot } from '@/components/games/SingleGameRoot';
import { isValidStageId, STAGE_IDS } from '@/lib/demo/config';

export function generateStaticParams() {
  return STAGE_IDS.map((stageId) => ({ stageId }));
}

interface SingleGamePageProps {
  params: Promise<{ stageId: string }>;
}

export default async function SingleGamePage({ params }: SingleGamePageProps) {
  const { stageId } = await params;
  if (!isValidStageId(stageId)) {
    redirect('/');
  }

  return (
    <Suspense fallback={null}>
      <SingleGameRoot stageId={stageId} />
    </Suspense>
  );
}
