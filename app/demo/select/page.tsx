import { Suspense } from 'react';
import { SelectScreen } from '@/components/select/SelectScreen';

export default function SelectPage() {
  return (
    <Suspense fallback={null}>
      <SelectScreen />
    </Suspense>
  );
}
