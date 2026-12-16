import { parseSeedParam } from '@/lib/engine/seed';
import { SelectScreen } from '@/components/select/SelectScreen';

interface SelectPageProps {
  searchParams: Promise<{ seed?: string | string[] }>;
}

export default async function SelectPage({ searchParams }: SelectPageProps) {
  const params = await searchParams;
  const parsedSeed = parseSeedParam(params.seed);
  const seedQuery = parsedSeed !== null ? String(parsedSeed) : null;
  return <SelectScreen seedQuery={seedQuery} />;
}
