import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { isValidLevel, LEVEL_ORDER } from '@/lib/demo/levels';
import { TrainingRoot } from '@/components/training/TrainingRoot';

export function generateStaticParams() {
  return LEVEL_ORDER.map((level) => ({ level }));
}

interface TrainingPageProps {
  params: Promise<{ level: string }>;
}

export default async function TrainingPage({ params }: TrainingPageProps) {
  const { level } = await params;
  if (!isValidLevel(level)) {
    redirect('/demo/select');
  }

  return (
    <Suspense fallback={null}>
      <TrainingRoot level={level} />
    </Suspense>
  );
}
