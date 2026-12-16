import { Suspense } from 'react';
import { GamesHub } from '@/components/hub/GamesHub';

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <GamesHub />
    </Suspense>
  );
}
