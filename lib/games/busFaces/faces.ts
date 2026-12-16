import { COPY } from '@/lib/demo/copy';
import { nextInt } from '@/lib/engine/rng';

export type FaceVariant = 0 | 1 | 2;

export type FaceShape = 'oval' | 'round' | 'square' | 'heart' | 'long' | 'diamond';
export type HairStyle =
  | 'short'
  | 'side-part'
  | 'curly'
  | 'bun'
  | 'long'
  | 'bob'
  | 'bald'
  | 'ponytail'
  | 'afro'
  | 'wavy'
  | 'spiky'
  | 'braids';
export type BrowStyle = 'straight' | 'arched' | 'thick' | 'thin' | 'angled';
export type EyeStyle = 'round' | 'almond' | 'small' | 'wide';
export type GlassesStyle = 'none' | 'round' | 'rect' | 'sunglasses' | 'half';
export type FacialHairStyle = 'none' | 'mustache' | 'beard' | 'goatee' | 'stubble';
export type Expression = 'smile' | 'grin' | 'neutral' | 'surprised' | 'wink' | 'calm';
export type AccessoryStyle =
  | 'none'
  | 'cap'
  | 'beanie'
  | 'bucket'
  | 'beret'
  | 'headband'
  | 'earrings'
  | 'scarf'
  | 'flower'
  | 'bow';

export interface FaceSpec {
  id: string;
  num: number;
  label: string;
  skin: string;
  skinShade: string;
  blush: string;
  faceShape: FaceShape;
  hairStyle: HairStyle;
  hairColor: string;
  browStyle: BrowStyle;
  eyeStyle: EyeStyle;
  eyeColor: string;
  glasses: GlassesStyle;
  glassesColor: string;
  facialHair: FacialHairStyle;
  expression: Expression;
  accessory: AccessoryStyle;
  accessoryColor: string;
  shirtColor: string;
  backdrop: string;
}

interface SkinTone {
  base: string;
  shade: string;
  blush: string;
}

const SKIN_TONES: readonly SkinTone[] = [
  { base: '#FBE0CC', shade: '#ECC2A5', blush: '#F3A6A0' },
  { base: '#F4CBA8', shade: '#DFAF88', blush: '#E89088' },
  { base: '#E8B58C', shade: '#CE9870', blush: '#DD7F78' },
  { base: '#D59A6E', shade: '#B97D54', blush: '#C96A62' },
  { base: '#B97A50', shade: '#9C6039', blush: '#AE564E' },
  { base: '#8F5A38', shade: '#744426', blush: '#8A423C' },
  { base: '#6B4128', shade: '#53301C', blush: '#6E322E' },
  { base: '#FAD8C9', shade: '#E9BBAE', blush: '#F2A2A8' },
];

const FACE_SHAPES: readonly FaceShape[] = [
  'oval',
  'round',
  'square',
  'heart',
  'long',
  'diamond',
];

const HAIR_STYLES: readonly HairStyle[] = [
  'short',
  'side-part',
  'curly',
  'bun',
  'long',
  'bob',
  'bald',
  'ponytail',
  'afro',
  'wavy',
  'spiky',
  'braids',
];

const HAIR_COLORS: readonly string[] = [
  '#2B2118',
  '#4A2E1E',
  '#6B3F24',
  '#8C5A2E',
  '#B97A3A',
  '#D9B26A',
  '#E6D08A',
  '#A63D2F',
  '#C9563A',
  '#6E6E7A',
  '#3B3B4A',
  '#D6D4DC',
];

const BROW_STYLES: readonly BrowStyle[] = [
  'straight',
  'arched',
  'thick',
  'thin',
  'angled',
];

const EYE_STYLES: readonly EyeStyle[] = ['round', 'almond', 'small', 'wide'];

const EYE_COLORS: readonly string[] = [
  '#3B2A20',
  '#4A6FA5',
  '#3E7A5A',
  '#6B4A8F',
  '#2F6E86',
  '#5A4632',
];

const GLASSES_STYLES: readonly GlassesStyle[] = [
  'none',
  'none',
  'none',
  'round',
  'rect',
  'sunglasses',
  'half',
];

const GLASSES_COLORS: readonly string[] = [
  '#2A2B3D',
  '#5B3A29',
  '#1F4E79',
  '#8A2F4A',
  '#2F6156',
];

const FACIAL_HAIR_STYLES: readonly FacialHairStyle[] = [
  'none',
  'none',
  'none',
  'mustache',
  'beard',
  'goatee',
  'stubble',
];

const EXPRESSIONS: readonly Expression[] = [
  'smile',
  'grin',
  'neutral',
  'surprised',
  'wink',
  'calm',
];

const ACCESSORY_STYLES: readonly AccessoryStyle[] = [
  'none',
  'none',
  'none',
  'none',
  'cap',
  'beanie',
  'bucket',
  'beret',
  'headband',
  'earrings',
  'scarf',
  'flower',
  'bow',
];

const ACCESSORY_COLORS: readonly string[] = [
  '#E4572E',
  '#F2B134',
  '#2E86AB',
  '#6A4C93',
  '#1B998B',
  '#D64550',
  '#45936C',
  '#EA6F8A',
  '#3D5A80',
  '#F28F3B',
];

const SHIRT_COLORS: readonly string[] = [
  '#3B6FD9',
  '#2F8F6B',
  '#D9534F',
  '#E39A2D',
  '#7A56C2',
  '#2A8FA8',
  '#C25E9B',
  '#4C7A34',
  '#B5543A',
  '#4B5FA8',
  '#C98A2B',
  '#2D7D8F',
  '#8C4A6B',
  '#5E6B7A',
];

const BACKDROPS: readonly string[] = [
  '#EAF3FF',
  '#FFF2DC',
  '#E6F9EF',
  '#FDEBF4',
  '#EFEAFF',
  '#E9F7FB',
  '#FFF0EA',
  '#F1F8E4',
];

/**
 * Deterministic 64-face table. Each entry receives a seeded mixture of
 * skin, face shape, hair, eyes/brows, glasses, facial hair, expression,
 * accessory and shirt color, with a guaranteed unique trait signature.
 */
function buildFaceSpecs(): readonly FaceSpec[] {
  const specs: FaceSpec[] = [];
  const signatures = new Set<string>();
  let state = 0x0b5f4ce5;

  const pickIndex = (length: number): number => {
    const step = nextInt(state, 0, length - 1);
    state = step.nextState;
    return step.value;
  };

  for (let num = 1; num <= 64; num += 1) {
    let spec: FaceSpec | null = null;
    let attempts = 0;

    while (spec === null) {
      attempts += 1;

      const skinTone = SKIN_TONES[pickIndex(SKIN_TONES.length)] ?? SKIN_TONES[0]!;
      const faceShape = FACE_SHAPES[pickIndex(FACE_SHAPES.length)] ?? 'oval';
      const hairStyle = HAIR_STYLES[pickIndex(HAIR_STYLES.length)] ?? 'short';
      const hairColor = HAIR_COLORS[pickIndex(HAIR_COLORS.length)] ?? '#2B2118';
      const browStyle = BROW_STYLES[pickIndex(BROW_STYLES.length)] ?? 'straight';
      const eyeStyle = EYE_STYLES[pickIndex(EYE_STYLES.length)] ?? 'round';
      const eyeColor = EYE_COLORS[pickIndex(EYE_COLORS.length)] ?? '#3B2A20';
      const glasses = GLASSES_STYLES[pickIndex(GLASSES_STYLES.length)] ?? 'none';
      const glassesColor =
        GLASSES_COLORS[pickIndex(GLASSES_COLORS.length)] ?? '#2A2B3D';
      const facialHair =
        FACIAL_HAIR_STYLES[pickIndex(FACIAL_HAIR_STYLES.length)] ?? 'none';
      const expression = EXPRESSIONS[pickIndex(EXPRESSIONS.length)] ?? 'smile';
      const accessory =
        ACCESSORY_STYLES[pickIndex(ACCESSORY_STYLES.length)] ?? 'none';
      const accessoryColor =
        ACCESSORY_COLORS[pickIndex(ACCESSORY_COLORS.length)] ?? '#E4572E';
      const shirtColor =
        SHIRT_COLORS[pickIndex(SHIRT_COLORS.length)] ?? '#3B6FD9';
      const backdrop = BACKDROPS[pickIndex(BACKDROPS.length)] ?? '#EAF3FF';

      const signature = [
        skinTone.base,
        faceShape,
        hairStyle,
        hairColor,
        browStyle,
        eyeStyle,
        glasses,
        facialHair,
        expression,
        accessory,
        shirtColor,
      ].join('|');

      if (signatures.has(signature) && attempts <= 500) continue;

      signatures.add(signature);
      spec = {
        id: `f${String(num).padStart(2, '0')}`,
        num,
        label: COPY.games.busFaces.faceAria(num),
        skin: skinTone.base,
        skinShade: skinTone.shade,
        blush: skinTone.blush,
        faceShape,
        hairStyle,
        hairColor,
        browStyle,
        eyeStyle,
        eyeColor,
        glasses,
        glassesColor,
        facialHair,
        expression,
        accessory,
        accessoryColor,
        shirtColor,
        backdrop,
      };
    }

    specs.push(spec);
  }

  return specs;
}

export const FACE_SPECS: readonly FaceSpec[] = buildFaceSpecs();

export const FACE_IDS: readonly string[] = FACE_SPECS.map((spec) => spec.id);

const FACE_BY_ID = new Map<string, FaceSpec>(
  FACE_SPECS.map((spec) => [spec.id, spec] as const),
);

export function getFaceSpec(faceId: string): FaceSpec | undefined {
  return FACE_BY_ID.get(faceId);
}
