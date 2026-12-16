import type { MissingPieceDomain } from '@/lib/demo/config';

/** Shared token palette for Game 1 tiles. */
export const TILE_PALETTE = [
  '#2C8CA8',
  '#3B6FD9',
  '#F39200',
  '#7A54D6',
  '#D85C9A',
] as const;

function paletteAt(index: number): string {
  const size = TILE_PALETTE.length;
  const safe = ((index % size) + size) % size;
  return TILE_PALETTE[safe] ?? TILE_PALETTE[0];
}

export interface MandalaSpec {
  petalCount: number;
  ringCount: number;
  innerColor: string;
  outerColor: string;
  accentColor: string;
  rotationOffset: number;
}

export interface GameItem {
  id: string;
  label: string;
  glyph?: string;
  color: string;
  domain: MissingPieceDomain;
  mandala?: MandalaSpec;
}

// ---------------------------------------------------------------------------
// Domain 1 — letters & numbers
// ---------------------------------------------------------------------------

const HEBREW_LETTERS = [
  'א',
  'ב',
  'ג',
  'ד',
  'ה',
  'ו',
  'ז',
  'ח',
  'ט',
  'י',
  'כ',
  'ל',
  'מ',
  'נ',
  'ס',
  'ע',
  'פ',
  'צ',
  'ק',
  'ר',
  'ש',
  'ת',
] as const;

const DIGIT_COLORS: Readonly<Record<string, string>> = {
  '1': '#7A54D6',
  '2': '#D85C9A',
  '3': '#F39200',
  '4': '#D85C9A',
  '5': '#7A54D6',
  '6': '#2C8CA8',
  '7': '#F39200',
  '8': '#3B6FD9',
  '9': '#D85C9A',
};

const DIGIT_ITEMS: readonly GameItem[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(
  (digit, index) => ({
    id: `digit-${digit}`,
    label: digit,
    glyph: digit,
    color: DIGIT_COLORS[digit] ?? paletteAt(index),
    domain: 'letters-numbers',
  }),
);

const LATIN_ITEMS: readonly GameItem[] = Array.from({ length: 26 }, (_, index) => {
  const letter = String.fromCharCode(65 + index);
  return {
    id: `latin-${letter}`,
    label: letter,
    glyph: letter,
    color: paletteAt(index),
    domain: 'letters-numbers' as const,
  };
});

const HEBREW_ITEMS: readonly GameItem[] = HEBREW_LETTERS.map((letter, index) => ({
  id: `heb-${String(index + 1).padStart(2, '0')}`,
  label: letter,
  glyph: letter,
  color: paletteAt(index + 2),
  domain: 'letters-numbers',
}));

const LETTERS_NUMBERS_ITEMS: readonly GameItem[] = [
  ...DIGIT_ITEMS,
  ...LATIN_ITEMS,
  ...HEBREW_ITEMS,
];

// ---------------------------------------------------------------------------
// Domain 2 — fruits & vegetables
// ---------------------------------------------------------------------------

const PRODUCE_DEFS: readonly { id: string; label: string }[] = [
  { id: 'apple', label: 'תפוח' },
  { id: 'banana', label: 'בננה' },
  { id: 'grapes', label: 'ענבים' },
  { id: 'strawberry', label: 'תות' },
  { id: 'lemon', label: 'לימון' },
  { id: 'watermelon', label: 'אבטיח' },
  { id: 'pear', label: 'אגס' },
  { id: 'peach', label: 'אפרסק' },
  { id: 'pineapple', label: 'אננס' },
  { id: 'cherries', label: 'דובדבנים' },
  { id: 'avocado', label: 'אבוקדו' },
  { id: 'carrot', label: 'גזר' },
  { id: 'broccoli', label: 'ברוקולי' },
  { id: 'corn', label: 'תירס' },
  { id: 'eggplant', label: 'חציל' },
  { id: 'cucumber', label: 'מלפפון' },
  { id: 'pepper', label: 'פלפל' },
  { id: 'tomato', label: 'עגבנייה' },
];

const FRUITS_VEGETABLES_ITEMS: readonly GameItem[] = PRODUCE_DEFS.map((def, index) => ({
  id: def.id,
  label: def.label,
  color: paletteAt(index + 1),
  domain: 'fruits-vegetables',
}));

// ---------------------------------------------------------------------------
// Domain 3 — mandalas
// ---------------------------------------------------------------------------

const MANDALA_TILE_COLOR = '#241368';

const MANDALA_ITEMS: readonly GameItem[] = Array.from({ length: 24 }, (_, index) => {
  const number = index + 1;
  const id = `mandala-${String(number).padStart(2, '0')}`;
  const petalCount = 6 + ((index * 5 + Math.floor(index / 4)) % 9);
  const ringCount = 2 + (index % 3);
  return {
    id,
    label: `מנדלה ${number}`,
    color: MANDALA_TILE_COLOR,
    domain: 'mandalas' as const,
    mandala: {
      petalCount,
      ringCount,
      innerColor: paletteAt(index + 1),
      outerColor: paletteAt(index + 2),
      accentColor: index % 2 === 0 ? '#FFFFFF' : paletteAt(index + 3),
      rotationOffset: (index * 11) % 30,
    },
  };
});

// ---------------------------------------------------------------------------
// Lookup helpers
// ---------------------------------------------------------------------------

const ALL_ITEMS: readonly GameItem[] = [
  ...LETTERS_NUMBERS_ITEMS,
  ...FRUITS_VEGETABLES_ITEMS,
  ...MANDALA_ITEMS,
];

const ITEMS_BY_ID: ReadonlyMap<string, GameItem> = new Map(
  ALL_ITEMS.map((item) => [item.id, item]),
);

export function getItemsForDomain(domain: MissingPieceDomain): readonly GameItem[] {
  switch (domain) {
    case 'letters-numbers':
      return LETTERS_NUMBERS_ITEMS;
    case 'fruits-vegetables':
      return FRUITS_VEGETABLES_ITEMS;
    case 'mandalas':
      return MANDALA_ITEMS;
  }
}

export function getItemById(id: string): GameItem | undefined {
  return ITEMS_BY_ID.get(id);
}
