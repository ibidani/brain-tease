import type { Level, StageId } from '@/lib/engine/types';
import { LEVEL_META } from './levels';

export type MissingPieceDomain = 'letters-numbers' | 'fruits-vegetables' | 'mandalas';

export interface MissingPieceParams {
  domain: MissingPieceDomain;
  startQuantity: number;
  maxQuantity: number;
  exposureMs: number;
  answerWindowMs: number;
}

export interface RollingParams {
  startTargets: number;
  maxTargets: number;
  distractors: number;
  noGo: number;
  speedPxPerSec: number;
  zoneSwitches: number;
  colorSwitches: number;
  targetColorMode: 'fixed-orange' | 'seeded-non-blue';
}

export interface LostInSpaceParams {
  startItems: number;
  need: number;
  maxNeed: number;
  windowPerPickMs: number;
  lives: number;
  tintPercent: number;
}

export type FishSpecies = 'fish' | 'turtle';

export interface FishTaskParams {
  speed: number;
  responseWindowMs: number;
  switchProbability: number;
  alignProbability: number;
  species: readonly FishSpecies[];
  sizes: boolean;
}

export interface BusFacesParams {
  targets: number;
  distractors: number;
  lives: number;
  busSpeedPxPerSec: number;
}

export interface StageParamsMap {
  'missing-piece': MissingPieceParams;
  rolling: RollingParams;
  'lost-in-space': LostInSpaceParams;
  'swim-with-the-flow': FishTaskParams;
  'frequent-passenger': BusFacesParams;
}

export type AnyStageParams = StageParamsMap[StageId];

export interface StageConfig<K extends StageId = StageId> {
  id: K;
  order: 1 | 2 | 3 | 4 | 5;
  title: string;
  focus: readonly string[];
  deviceHint: 'mouse' | 'keyboard';
  introDescription: string;
  helpText: string;
  durationSec: number;
  durationMs: number;
  params: StageParamsMap[K];
}

export const STAGE_IDS: readonly StageId[] = [
  'missing-piece',
  'rolling',
  'lost-in-space',
  'swim-with-the-flow',
  'frequent-passenger',
] as const;

export function isValidStageId(value: string): value is StageId {
  return (STAGE_IDS as readonly string[]).includes(value);
}

export function getStageIndexById(stageId: StageId): number {
  const index = STAGE_IDS.indexOf(stageId);
  return index >= 0 ? index : 0;
}

const MISSING_PIECE_PARAMS: Record<Level, MissingPieceParams> = {
  basic: {
    domain: 'letters-numbers',
    startQuantity: 2,
    maxQuantity: 4,
    exposureMs: 4000,
    answerWindowMs: 6000,
  },
  advanced: {
    domain: 'fruits-vegetables',
    startQuantity: 3,
    maxQuantity: 4,
    exposureMs: 3500,
    answerWindowMs: 6000,
  },
  difficult: {
    domain: 'mandalas',
    startQuantity: 4,
    maxQuantity: 5,
    exposureMs: 3000,
    answerWindowMs: 6000,
  },
};

const ROLLING_PARAMS: Record<Level, RollingParams> = {
  basic: {
    startTargets: 4,
    maxTargets: 7,
    distractors: 0,
    noGo: 0,
    speedPxPerSec: 180,
    zoneSwitches: 0,
    colorSwitches: 0,
    targetColorMode: 'fixed-orange',
  },
  advanced: {
    startTargets: 6,
    maxTargets: 13,
    distractors: 2,
    noGo: 1,
    speedPxPerSec: 250,
    zoneSwitches: 5,
    colorSwitches: 1,
    targetColorMode: 'seeded-non-blue',
  },
  difficult: {
    startTargets: 8,
    maxTargets: 15,
    distractors: 4,
    noGo: 2,
    speedPxPerSec: 320,
    zoneSwitches: 8,
    colorSwitches: 4,
    targetColorMode: 'seeded-non-blue',
  },
};

const LOST_IN_SPACE_PARAMS: Record<Level, LostInSpaceParams> = {
  basic: {
    startItems: 3,
    need: 4,
    maxNeed: 7,
    windowPerPickMs: 3000,
    lives: 2,
    tintPercent: 0,
  },
  advanced: {
    startItems: 3,
    need: 6,
    maxNeed: 9,
    windowPerPickMs: 2000,
    lives: 2,
    tintPercent: 50,
  },
  difficult: {
    startItems: 3,
    need: 10,
    maxNeed: 13,
    windowPerPickMs: 1500,
    lives: 2,
    tintPercent: 85,
  },
};

const FISH_TASK_PARAMS: Record<Level, FishTaskParams> = {
  basic: {
    speed: 120,
    responseWindowMs: 6000,
    switchProbability: 0.25,
    alignProbability: 0.7,
    species: ['fish'],
    sizes: false,
  },
  advanced: {
    speed: 200,
    responseWindowMs: 4000,
    switchProbability: 0.45,
    alignProbability: 0.45,
    species: ['fish', 'turtle'],
    sizes: false,
  },
  difficult: {
    speed: 300,
    responseWindowMs: 3000,
    switchProbability: 0.55,
    alignProbability: 0.25,
    species: ['fish', 'turtle'],
    sizes: true,
  },
};

const BUS_FACES_PARAMS: Record<Level, BusFacesParams> = {
  basic: {
    targets: 1,
    distractors: 3,
    lives: 3,
    busSpeedPxPerSec: 260,
  },
  advanced: {
    targets: 2,
    distractors: 4,
    lives: 3,
    busSpeedPxPerSec: 360,
  },
  difficult: {
    targets: 3,
    distractors: 5,
    lives: 3,
    busSpeedPxPerSec: 480,
  },
};

export function getStagesForLevel(level: Level): readonly StageConfig[] {
  const durationSec = LEVEL_META[level].durationSec;
  const durationMs = durationSec * 1000;

  return [
    {
      id: 'missing-piece',
      order: 1,
      title: 'החתיכה החסרה',
      focus: ['קישוריות', 'זיכרון עבודה'],
      deviceHint: 'mouse',
      introDescription:
        "תרגיל זה נבחר לאימון שלך כדי לחזק אצלך את היכולת 'להדביק' ביחד פיסות מידע שונות לאותו הפריט, ואת היכולת 'להחזיק' בראש פריטי מידע כדי לבצע משימה (לדוגמה, לזכור קוד אימות).",
      helpText:
        'על המסך יופיעו קוביות ובהן פרטים - ספרות, אותיות או צורות שעליכם לזכור. לאחר פרק זמן הם יעלמו ויופיעו שוב, הפעם ללא אחת הקוביות. יש לבחור את הפרט שנעלם מבין האפשרויות המוצגות בתחתית המסך.',
      durationSec,
      durationMs,
      params: MISSING_PIECE_PARAMS[level],
    },
    {
      id: 'rolling',
      order: 2,
      title: 'מתגלגלים',
      focus: ['קשב מתמשך', 'עיכוב תגובה'],
      deviceHint: 'keyboard',
      introDescription:
        'תרגיל זה נבחר לאימון שלך כדי לחזק אצלך את הקשב המתמשך - היכולת למקד את תשומת הלב לאורך זמן בלי להיות מוסחים - ואת היכולת לזהות גירוי מטרה ולהתעלם מהסחות דעת.',
      helpText:
        'יש ללחוץ כשכדורי המטרה מגיעים למשטח המטרה הצבוע. כדורי המטרה הם אלו שתואמים לצבע המשטח. בשלבים המתקדמים יש להימנע מכדורי מסיחים, מכדורי "אין תגובה" ומהסחות דעת.',
      durationSec,
      durationMs,
      params: ROLLING_PARAMS[level],
    },
    {
      id: 'lost-in-space',
      order: 3,
      title: 'אבודים בחלל',
      focus: ['זיכרון עבודה', 'קשב מרחבי'],
      deviceHint: 'mouse',
      introDescription:
        'תרגיל זה נבחר לאימון שלך כדי לחזק אצלך את היכולת לזכור מיקום של פריטים שונים (לדוגמה, לזכור קוד אימות), ואת היכולת לקלוט באופן מדויק ולזהות שינויים סביב.',
      helpText:
        'על המסך יופיעו מספר פריטים, תתבקשו לבחור וללחוץ על אחד מהם. בכל פעם יתווסף לקבוצה פריט נוסף, עליכם לזכור על אילו פריטים כבר לחצתם וללחוץ על פריט שטרם בחרתם. שימו לב – קיים פרק זמן מוגבל לתגובה.',
      durationSec,
      durationMs,
      params: LOST_IN_SPACE_PARAMS[level],
    },
    {
      id: 'swim-with-the-flow',
      order: 4,
      title: 'לשחות עם הזרם',
      focus: ['גמישות קוגניטיבית', 'עיכוב תגובה'],
      deviceHint: 'keyboard',
      introDescription:
        "תרגיל זה נבחר לאימון שלך כדי לחזק את היכולת לעבור בין משימות שונות בזריזות ובלי להתבלבל, ואת ה'ברקס המנטלי' - היכולת לעצור תגובה אוטומטית לפני שהיא יוצאת לפועל.",
      helpText:
        'אם הדגים כחולים, הגיבו בהתאם לכיוון שאליו הם נעים. אם הדגים כתומים, הגיבו בהתאם לכיוון שאליו פונה הראש שלהם. הצבע יכול להתחלף בהפתעה - שמרו על ריכוז.',
      durationSec,
      durationMs,
      params: FISH_TASK_PARAMS[level],
    },
    {
      id: 'frequent-passenger',
      order: 5,
      title: 'הנוסע המתמיד',
      focus: ['זיהוי פרצופים'],
      deviceHint: 'mouse',
      introDescription:
        'תרגיל זה נבחר לאימון שלך כדי לחזק אצלך את היכולת לשלוף מהזיכרון את מראה הפנים של האדם על פי השם שלו.',
      helpText:
        'בתרגיל זה צריך לזכור את הדמויות המוצגות במרכז המסך. לאחר מכן יש לזהות אותן וללחוץ עליהן לפני שיחלפו. יש מספר מוגבל של טעויות מותרות בכל צעד (מסומן בלבבות האדומים בתחתית המסך).',
      durationSec,
      durationMs,
      params: BUS_FACES_PARAMS[level],
    },
  ] as const;
}

export function getStageConfig(level: Level, stageIndex: number): StageConfig {
  const stages = getStagesForLevel(level);
  const clamped = Math.max(0, Math.min(stages.length - 1, stageIndex));
  const stage = stages[clamped];
  if (!stage) {
    throw new Error(`Invalid stageIndex: ${stageIndex}`);
  }
  return stage;
}
