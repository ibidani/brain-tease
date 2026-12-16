import type { ReactNode } from 'react';
import {
  FACE_SPECS,
  getFaceSpec,
  type Expression,
  type EyeStyle,
  type FaceShape,
  type FaceSpec,
  type FaceVariant,
} from '@/lib/games/busFaces/faces';

export interface FaceAvatarProps {
  faceId: string;
  variant?: FaceVariant;
  className?: string;
}

const OUTLINE = 'rgba(41, 26, 72, 0.32)';

const ALT_EXPRESSIONS: Record<Expression, readonly [Expression, Expression]> = {
  smile: ['grin', 'calm'],
  grin: ['smile', 'surprised'],
  neutral: ['smile', 'calm'],
  surprised: ['smile', 'wink'],
  wink: ['smile', 'neutral'],
  calm: ['smile', 'neutral'],
};

const HEAD_RX: Record<FaceShape, number> = {
  oval: 22,
  round: 24.5,
  square: 23,
  heart: 23,
  long: 19.5,
  diamond: 20,
};

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [120, 90, 70];
  const value = Number.parseInt(clean, 16);
  if (Number.isNaN(value)) return [120, 90, 70];
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${[clamp(r), clamp(g), clamp(b)]
    .map((n) => n.toString(16).padStart(2, '0'))
    .join('')}`;
}

function darken(hex: string, amount: number): string {
  const [r, g, b] = parseHex(hex);
  const f = 1 - amount;
  return toHex(r * f, g * f, b * f);
}

function lighten(hex: string, amount: number): string {
  const [r, g, b] = parseHex(hex);
  return toHex(r + (255 - r) * amount, g + (255 - g) * amount, b + (255 - b) * amount);
}

function resolveExpression(base: Expression, variant: FaceVariant): Expression {
  if (variant === 0) return base;
  return ALT_EXPRESSIONS[base][variant - 1] ?? base;
}

function renderHeadShape(shape: FaceShape, fill: string): ReactNode {
  const common = {
    fill,
    stroke: OUTLINE,
    strokeWidth: 1.2,
  };
  switch (shape) {
    case 'round':
      return <ellipse cx="60" cy="52" rx="24.5" ry="23.5" {...common} />;
    case 'square':
      return (
        <path
          d="M37 42 Q37 26 60 26 Q83 26 83 42 L82 62 Q80 78 60 78 Q40 78 38 62 Z"
          {...common}
        />
      );
    case 'heart':
      return (
        <path
          d="M60 25 C76 25 85 37 83 51 C81 65 70 78 60 80 C50 78 39 65 37 51 C35 37 44 25 60 25 Z"
          {...common}
        />
      );
    case 'long':
      return <ellipse cx="60" cy="51" rx="19.5" ry="28.5" {...common} />;
    case 'diamond':
      return (
        <path
          d="M60 23 C68 23 76 32 80 46 C77 62 69 76 60 80 C51 76 43 62 40 46 C44 32 52 23 60 23 Z"
          {...common}
        />
      );
    case 'oval':
    default:
      return <ellipse cx="60" cy="51" rx="22" ry="26" {...common} />;
  }
}

function renderHairBack(spec: FaceSpec): ReactNode {
  const fill = spec.hairColor;
  const stroke = OUTLINE;

  switch (spec.hairStyle) {
    case 'long':
      return (
        <path
          d="M33 46 C31 24 45 16 60 16 C75 16 89 24 87 46 L90 82 C85 88 79 85 78 78 L77 50 C72 38 48 38 43 50 L42 78 C41 85 35 88 30 82 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={1}
        />
      );
    case 'bob':
      return (
        <path
          d="M32 46 C30 24 44 15 60 15 C76 15 90 24 88 46 L88 68 C88 77 79 79 75 72 L74 48 C66 38 54 38 46 48 L45 72 C41 79 32 77 32 68 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={1}
        />
      );
    case 'afro':
      return (
        <g fill={fill} stroke={stroke} strokeWidth={0.8}>
          <circle cx="60" cy="36" r="30" />
          <circle cx="35" cy="42" r="13" />
          <circle cx="45" cy="22" r="14" />
          <circle cx="62" cy="15" r="14" />
          <circle cx="79" cy="24" r="14" />
          <circle cx="86" cy="44" r="13" />
        </g>
      );
    case 'ponytail':
      return (
        <g>
          <path
            d="M78 30 C94 32 101 48 96 66 C93 75 86 78 82 72 C88 62 88 50 80 42 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={1}
          />
          <circle cx="82" cy="33" r="3.4" fill={spec.accessoryColor} stroke={stroke} strokeWidth={0.8} />
        </g>
      );
    case 'braids':
      return (
        <g fill={fill} stroke={stroke} strokeWidth={0.8}>
          {[58, 68, 78].map((cy) => (
            <circle key={`l-${cy}`} cx="33" cy={cy} r="5.6" />
          ))}
          {[58, 68, 78].map((cy) => (
            <circle key={`r-${cy}`} cx="87" cy={cy} r="5.6" />
          ))}
          <circle cx="33" cy="85" r="2.4" fill={spec.accessoryColor} />
          <circle cx="87" cy="85" r="2.4" fill={spec.accessoryColor} />
        </g>
      );
    case 'bun':
      return (
        <g>
          <circle cx="60" cy="14" r="10" fill={fill} stroke={stroke} strokeWidth={1} />
          <path
            d="M52 22 Q60 27 68 22"
            fill="none"
            stroke={darken(fill, 0.25)}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </g>
      );
    case 'wavy':
      return (
        <path
          d="M34 46 C32 25 45 16 60 16 C75 16 88 25 86 46 C89 59 87 70 82 76 C79 67 81 57 79 49 C73 37 47 37 41 49 C39 57 41 67 38 76 C33 70 31 59 34 46 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={1}
        />
      );
    default:
      return null;
  }
}

function renderHairFront(spec: FaceSpec): ReactNode {
  const fill = spec.hairColor;
  const stroke = OUTLINE;
  const shade = darken(fill, 0.28);
  const cap =
    'M36 48 C34 28 46 19 60 19 C74 19 86 28 84 48 C81 35 73 31 60 31 C47 31 39 35 36 48 Z';

  switch (spec.hairStyle) {
    case 'short':
    case 'ponytail':
      return <path d={cap} fill={fill} stroke={stroke} strokeWidth={1} />;
    case 'side-part':
      return (
        <g>
          <path
            d="M37 48 C35 27 47 18 61 18 C75 18 85 28 83 47 C79 34 70 30 59 32 C50 34 43 39 37 48 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={1}
          />
          <path
            d="M58 27 C54 34 47 40 40 45"
            fill="none"
            stroke={shade}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </g>
      );
    case 'curly':
      return (
        <g fill={fill} stroke={stroke} strokeWidth={0.8}>
          <circle cx="43" cy="34" r="9" />
          <circle cx="53" cy="27" r="10" />
          <circle cx="65" cy="26" r="10" />
          <circle cx="77" cy="32" r="9" />
          <circle cx="82" cy="43" r="7" />
          <circle cx="38" cy="44" r="7" />
        </g>
      );
    case 'bun':
      return (
        <g>
          <path d={cap} fill={fill} stroke={stroke} strokeWidth={1} />
          <path
            d="M48 23 Q60 29 72 23"
            fill="none"
            stroke={shade}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </g>
      );
    case 'long':
      return (
        <g>
          <path d={cap} fill={fill} stroke={stroke} strokeWidth={1} />
          <path
            d="M60 19 Q58 26 57 32"
            fill="none"
            stroke={shade}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        </g>
      );
    case 'bob':
      return (
        <path
          d="M36 48 C34 27 46 18 60 18 C74 18 86 27 84 48 C79 36 70 33 58 36 C50 38 43 41 36 48 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={1}
        />
      );
    case 'bald':
      return (
        <g fill={fill} stroke={stroke} strokeWidth={0.8}>
          <ellipse cx="37" cy="46" rx="4.8" ry="7.5" />
          <ellipse cx="83" cy="46" rx="4.8" ry="7.5" />
        </g>
      );
    case 'afro':
      return (
        <path
          d="M40 34 Q60 22 80 34"
          fill="none"
          stroke={fill}
          strokeWidth={5}
          strokeLinecap="round"
        />
      );
    case 'wavy':
      return (
        <g>
          <path
            d="M37 47 C35 27 47 18 60 18 C73 18 85 27 83 47 C79 36 72 32 65 34 C60 30 52 31 48 36 C43 38 40 42 37 47 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={1}
          />
          <path
            d="M48 30 Q55 34 62 30"
            fill="none"
            stroke={shade}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        </g>
      );
    case 'spiky':
      return (
        <path
          d="M36 48 L39 30 L45 22 L50 32 L56 17 L62 30 L68 16 L73 30 L79 21 L84 33 L84 48 C78 36 68 32 60 32 C52 32 42 36 36 48 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={1}
        />
      );
    case 'braids':
      return (
        <g>
          <path d={cap} fill={fill} stroke={stroke} strokeWidth={1} />
          <path
            d="M60 19 L60 31"
            fill="none"
            stroke={shade}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </g>
      );
    default:
      return null;
  }
}

function renderBrows(
  spec: FaceSpec,
  expression: Expression,
  browLift: number,
): ReactNode {
  const color = darken(spec.hairColor, 0.18);
  const y = 41.8 + browLift;
  const isSurprised = expression === 'surprised';
  const lift = isSurprised ? -1.6 : 0;
  const leftCx = 49.5;
  const rightCx = 70.5;

  const buildPath = (cx: number, side: 'left' | 'right'): { d: string; width: number } => {
    const yy = y + lift;
    switch (spec.browStyle) {
      case 'arched':
        return {
          d: `M${cx - 6} ${yy + 1} Q${cx} ${yy - 2.8} ${cx + 6} ${yy + 0.6}`,
          width: 2.2,
        };
      case 'thick':
        return {
          d: `M${cx - 6} ${yy + 0.4} L${cx + 6} ${yy + 0.4}`,
          width: 3.4,
        };
      case 'thin':
        return {
          d: `M${cx - 6} ${yy + 0.8} Q${cx} ${yy - 2.2} ${cx + 6} ${yy + 0.4}`,
          width: 1.45,
        };
      case 'angled': {
        const inner = side === 'left' ? 1 : -1;
        return {
          d: `M${cx - 6} ${yy - 1.2 * inner} L${cx + 6} ${yy + 1.6 * inner}`,
          width: 2.5,
        };
      }
      case 'straight':
      default:
        return {
          d: `M${cx - 6} ${yy + 0.5} L${cx + 6} ${yy + 0.5}`,
          width: 2.4,
        };
    }
  };

  const left = buildPath(leftCx, 'left');
  const right = buildPath(rightCx, 'right');

  return (
    <g fill="none" stroke={color} strokeLinecap="round">
      <path d={left.d} strokeWidth={left.width} />
      <path d={right.d} strokeWidth={right.width} />
    </g>
  );
}

function renderEye(
  spec: FaceSpec,
  expression: Expression,
  side: 'left' | 'right',
  gazeX: number,
): ReactNode {
  const cx = side === 'left' ? 49.5 : 70.5;
  const cy = 51;

  if (expression === 'wink' && side === 'right') {
    return (
      <path
        d={`M${cx - 4.6} ${cy + 0.4} Q${cx} ${cy - 3.2} ${cx + 4.6} ${cy + 0.4}`}
        fill="none"
        stroke={darken(spec.skin, 0.55)}
        strokeWidth={2}
        strokeLinecap="round"
      />
    );
  }

  let rx = 5.2;
  let ry = 5.2;
  let pupil = 2.5;
  switch (spec.eyeStyle) {
    case 'almond':
      rx = 6;
      ry = 3.9;
      pupil = 2.3;
      break;
    case 'small':
      rx = 4;
      ry = 3.5;
      pupil = 1.9;
      break;
    case 'wide':
      rx = 6;
      ry = 6;
      pupil = 3;
      break;
    case 'round':
    default:
      break;
  }

  if (expression === 'calm') ry *= 0.74;
  if (expression === 'grin') ry *= 0.86;
  if (expression === 'surprised') {
    ry *= 1.08;
    pupil = Math.max(1.9, pupil * 0.86);
  }

  return (
    <g>
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill="#FFFFFF"
        stroke={OUTLINE}
        strokeWidth={0.9}
      />
      <circle cx={cx + gazeX} cy={cy + 0.3} r={pupil} fill={spec.eyeColor} />
      <circle cx={cx + gazeX - 0.9} cy={cy - 0.9} r={0.9} fill="#FFFFFF" />
      {spec.eyeStyle === 'almond' ? (
        <path
          d={`M${cx - rx} ${cy - ry * 0.35} Q${cx} ${cy - ry - 1} ${cx + rx} ${cy - ry * 0.35}`}
          fill="none"
          stroke={darken(spec.skin, 0.5)}
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      ) : null}
    </g>
  );
}

function renderGlasses(spec: FaceSpec): ReactNode {
  const color = spec.glassesColor;
  switch (spec.glasses) {
    case 'round':
      return (
        <g fill="rgba(255,255,255,0.18)" stroke={color} strokeWidth={2} strokeLinecap="round">
          <circle cx="49.5" cy="51" r="8" />
          <circle cx="70.5" cy="51" r="8" />
          <path d="M57.5 50.5 Q60 48.5 62.5 50.5" fill="none" />
          <path d="M41.5 50 L36.5 48" fill="none" />
          <path d="M78.5 50 L83.5 48" fill="none" />
        </g>
      );
    case 'rect':
      return (
        <g fill="rgba(255,255,255,0.16)" stroke={color} strokeWidth={2} strokeLinejoin="round">
          <rect x="41.5" y="44.5" width="16.5" height="12.5" rx="3.2" />
          <rect x="62" y="44.5" width="16.5" height="12.5" rx="3.2" />
          <path d="M58 50.5 Q60 48.8 62 50.5" fill="none" />
          <path d="M41.5 48.5 L36.5 47" fill="none" />
          <path d="M78.5 48.5 L83.5 47" fill="none" />
        </g>
      );
    case 'sunglasses':
      return (
        <g stroke={color} strokeWidth={1.8}>
          <rect x="41" y="45.2" width="17.5" height="11.6" rx="4.4" fill="#222B45" />
          <rect x="61.5" y="45.2" width="17.5" height="11.6" rx="4.4" fill="#222B45" />
          <path d="M58.5 49.5 Q60 47.8 61.5 49.5" fill="none" />
          <path d="M41 48.5 L36.5 47" fill="none" />
          <path d="M79 48.5 L83.5 47" fill="none" />
          <path
            d="M45 48.2 L49.5 48.2"
            fill="none"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
          <path
            d="M65.5 48.2 L70 48.2"
            fill="none"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        </g>
      );
    case 'half':
      return (
        <g fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round">
          <path d="M41.5 46.5 L57.5 46.5" />
          <path d="M57.5 46.5 Q57 55.5 49.5 55.5 Q42 55.5 41.5 46.5" />
          <path d="M62.5 46.5 L78.5 46.5" />
          <path d="M62.5 46.5 Q63 55.5 70.5 55.5 Q78 55.5 78.5 46.5" />
          <path d="M57.5 46.5 Q60 44.8 62.5 46.5" />
          <path d="M41.5 46.5 L36.5 45.5" />
          <path d="M78.5 46.5 L83.5 45.5" />
        </g>
      );
    case 'none':
    default:
      return null;
  }
}

function renderMouth(spec: FaceSpec, expression: Expression): ReactNode {
  const line = '#7C3440';
  const dark = '#6E2532';
  switch (expression) {
    case 'grin':
      return (
        <g>
          <path d="M50 66.5 Q60 78.5 70 66.5 Z" fill={dark} stroke={line} strokeWidth={1.2} strokeLinejoin="round" />
          <path d="M52.6 67.4 Q60 71.8 67.4 67.4 L66.5 69.6 Q60 73 53.5 69.6 Z" fill="#FFFFFF" />
        </g>
      );
    case 'neutral':
      return (
        <path
          d="M53 69 L67 69"
          fill="none"
          stroke={line}
          strokeWidth={2.3}
          strokeLinecap="round"
        />
      );
    case 'surprised':
      return (
        <g>
          <ellipse cx="60" cy="69.5" rx="3.6" ry="4.7" fill={dark} />
          <ellipse cx="60" cy="71.3" rx="2" ry="1.6" fill="#D66773" opacity="0.85" />
        </g>
      );
    case 'calm':
      return (
        <path
          d="M53.5 68.2 Q60 72.6 66.5 68.2"
          fill="none"
          stroke={line}
          strokeWidth={2.1}
          strokeLinecap="round"
        />
      );
    case 'smile':
    case 'wink':
    default:
      return (
        <path
          d="M51 66.8 Q60 75.4 69 66.8"
          fill="none"
          stroke={line}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      );
  }
}

function renderFacialHair(spec: FaceSpec, layer: 'jaw' | 'mustache'): ReactNode {
  const fill = spec.hairColor;
  const stroke = OUTLINE;
  if (layer === 'jaw') {
    switch (spec.facialHair) {
      case 'beard':
        return (
          <path
            d="M38 54 C39 71 49 82 60 82 C71 82 81 71 82 54 C78 63 70 67 60 67 C50 67 42 63 38 54 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={0.9}
          />
        );
      case 'goatee':
        return (
          <path
            d="M53.5 73.5 Q60 72 66.5 73.5 Q64.5 81.5 60 82.5 Q55.5 81.5 53.5 73.5 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={0.8}
          />
        );
      case 'stubble':
        return (
          <g>
            <path
              d="M40 57 C42 74 52 80.5 60 80.5 C68 80.5 78 74 80 57 C76 68 68 72.5 60 72.5 C52 72.5 44 68 40 57 Z"
              fill={fill}
              opacity={0.28}
            />
            {[
              [46, 68],
              [51, 74],
              [60, 77],
              [69, 74],
              [74, 68],
              [56, 71],
              [64, 71],
            ].map(([cx, cy]) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="0.9" fill={fill} opacity={0.55} />
            ))}
          </g>
        );
      case 'none':
      case 'mustache':
      default:
        return null;
    }
  }

  if (spec.facialHair === 'mustache') {
    return (
      <path
        d="M50 63.6 Q55 60.2 60 63.4 Q65 60.2 70 63.6 Q64 65.8 60 64.8 Q56 65.8 50 63.6 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={0.7}
      />
    );
  }
  return null;
}

function renderHeadAccessory(spec: FaceSpec): ReactNode {
  const color = spec.accessoryColor;
  const stroke = OUTLINE;
  switch (spec.accessory) {
    case 'cap':
      return (
        <g>
          <path
            d="M35 34 C35 17 47 11 60 11 C73 11 85 17 85 34 Z"
            fill={color}
            stroke={stroke}
            strokeWidth={1}
          />
          <path
            d="M33 34 Q54 28 88 34 Q94 36 89 39 Q60 36 30 38 Z"
            fill={darken(color, 0.16)}
            stroke={stroke}
            strokeWidth={0.9}
          />
          <circle cx="60" cy="12" r="2.6" fill={darken(color, 0.2)} />
          <path
            d="M60 12 Q60 24 60 34"
            fill="none"
            stroke={darken(color, 0.22)}
            strokeWidth={1.2}
          />
        </g>
      );
    case 'beanie':
      return (
        <g>
          <circle cx="60" cy="8.5" r="5.2" fill={lighten(color, 0.25)} stroke={stroke} strokeWidth={0.9} />
          <path
            d="M34 34 C34 16 46 10 60 10 C74 10 86 16 86 34 Z"
            fill={color}
            stroke={stroke}
            strokeWidth={1}
          />
          <rect
            x="33.5"
            y="28"
            width="53"
            height="8.5"
            rx="4.2"
            fill={darken(color, 0.18)}
            stroke={stroke}
            strokeWidth={0.9}
          />
          {[43, 51, 60, 69, 77].map((x) => (
            <path
              key={x}
              d={`M${x} 29.5 L${x} 35`}
              stroke={lighten(color, 0.28)}
              strokeWidth={1.2}
              strokeLinecap="round"
            />
          ))}
        </g>
      );
    case 'bucket':
      return (
        <g>
          <path
            d="M42 15 L78 15 L84 33 L36 33 Z"
            fill={color}
            stroke={stroke}
            strokeWidth={1}
            strokeLinejoin="round"
          />
          <path
            d="M38 27.5 L82 27.5"
            fill="none"
            stroke={darken(color, 0.25)}
            strokeWidth={2.4}
          />
          <path
            d="M27 33 Q60 28 93 33 L89 38 Q60 34 31 38 Z"
            fill={darken(color, 0.15)}
            stroke={stroke}
            strokeWidth={0.9}
          />
        </g>
      );
    case 'beret':
      return (
        <g>
          <ellipse
            cx="58"
            cy="22"
            rx="26"
            ry="11.5"
            transform="rotate(-12 58 22)"
            fill={color}
            stroke={stroke}
            strokeWidth={1}
          />
          <path
            d="M59 11 L61 7"
            stroke={darken(color, 0.25)}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          <path
            d="M37 30 Q60 24 83 29"
            fill="none"
            stroke={darken(color, 0.22)}
            strokeWidth={3}
            strokeLinecap="round"
          />
        </g>
      );
    case 'headband':
      return (
        <path
          d="M36 40 Q60 31.5 84 40 L84 44.5 Q60 36 36 44.5 Z"
          fill={color}
          stroke={stroke}
          strokeWidth={0.9}
        />
      );
    case 'earrings': {
      const rx = HEAD_RX[spec.faceShape];
      return (
        <g fill="#F5D04C" stroke="#B58A16" strokeWidth={0.8}>
          <circle cx={60 - rx - 0.5} cy="62.5" r="3" />
          <circle cx={60 + rx + 0.5} cy="62.5" r="3" />
          <circle cx={60 - rx - 1.3} cy="61.7" r="0.8" fill="#FFF7D6" stroke="none" />
          <circle cx={60 + rx - 0.3} cy="61.7" r="0.8" fill="#FFF7D6" stroke="none" />
        </g>
      );
    }
    case 'flower':
      return (
        <g>
          {[0, 72, 144, 216, 288].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={80 + Math.cos(rad) * 4.2}
                cy={32 + Math.sin(rad) * 4.2}
                r="3.4"
                fill={color}
                stroke={stroke}
                strokeWidth={0.6}
              />
            );
          })}
          <circle cx="80" cy="32" r="2.7" fill="#FFD84D" stroke="#B58A16" strokeWidth={0.7} />
        </g>
      );
    case 'bow':
      return (
        <g fill={color} stroke={stroke} strokeWidth={0.8}>
          <path d="M77 26 L67 20.5 Q65 26 67 31.5 Z" />
          <path d="M77 26 L87 20.5 Q89 26 87 31.5 Z" />
          <circle cx="77" cy="26" r="3" fill={darken(color, 0.18)} />
        </g>
      );
    case 'scarf':
    case 'none':
    default:
      return null;
  }
}

export function FaceAvatar({ faceId, variant = 0, className }: FaceAvatarProps) {
  const spec = getFaceSpec(faceId) ?? FACE_SPECS[0]!;
  const expression = resolveExpression(spec.expression, variant);
  const tilt = variant === 0 ? 0 : variant === 1 ? -4 : 4;
  const gazeX = variant === 1 ? -1.1 : variant === 2 ? 1.1 : 0;
  const browLift = variant === 2 ? -1 : 0;
  const rx = HEAD_RX[spec.faceShape];

  return (
    <svg
      viewBox="0 0 120 120"
      className={className ?? 'h-full w-full'}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="60" cy="60" r="60" fill={spec.backdrop} />
      <path d="M8 120 C12 98 32 89 60 89 C88 89 108 98 112 120 Z" fill={spec.shirtColor} />
      <path
        d="M46 92 L60 102 L74 92"
        fill="none"
        stroke={lighten(spec.shirtColor, 0.28)}
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      <rect
        x="51"
        y="73"
        width="18"
        height="20"
        rx="8"
        fill={spec.skinShade}
        stroke={OUTLINE}
        strokeWidth={0.9}
      />

      <g transform={`rotate(${tilt} 60 58)`}>
        {renderHairBack(spec)}

        <ellipse
          cx={60 - rx + 1}
          cy="54"
          rx="4.4"
          ry="6.4"
          fill={spec.skin}
          stroke={OUTLINE}
          strokeWidth={0.9}
        />
        <ellipse
          cx={60 + rx - 1}
          cy="54"
          rx="4.4"
          ry="6.4"
          fill={spec.skin}
          stroke={OUTLINE}
          strokeWidth={0.9}
        />

        {renderHeadShape(spec.faceShape, spec.skin)}

        {/* Soft cheek blush for warmth */}
        {expression === 'smile' || expression === 'grin' ? (
          <g opacity="0.45">
            <ellipse cx="44" cy="60.5" rx="4.2" ry="2.6" fill={spec.blush} />
            <ellipse cx="76" cy="60.5" rx="4.2" ry="2.6" fill={spec.blush} />
          </g>
        ) : null}

        {renderHairFront(spec)}
        {renderFacialHair(spec, 'jaw')}
        {renderBrows(spec, expression, browLift)}
        {renderEye(spec, expression, 'left', gazeX)}
        {renderEye(spec, expression, 'right', gazeX)}
        {renderGlasses(spec)}

        {/* Nose */}
        <path
          d="M60 53.5 Q57.8 60 61 61.5"
          fill="none"
          stroke={darken(spec.skin, 0.32)}
          strokeWidth={1.5}
          strokeLinecap="round"
        />

        {renderMouth(spec, expression)}
        {renderFacialHair(spec, 'mustache')}
        {renderHeadAccessory(spec)}
      </g>

      {spec.accessory === 'scarf' ? (
        <g>
          <path
            d="M38 86 Q60 78 82 86 L84 96 Q60 89 36 96 Z"
            fill={spec.accessoryColor}
            stroke={OUTLINE}
            strokeWidth={1}
          />
          <path
            d="M72 93 L79 109 L69 109 L65 95 Z"
            fill={darken(spec.accessoryColor, 0.15)}
            stroke={OUTLINE}
            strokeWidth={1}
          />
        </g>
      ) : null}
    </svg>
  );
}
