import type { ReactNode } from 'react';
import type { SpaceIconKind, SpaceItem } from '@/lib/games/lostInSpace/items';
import { cn } from '@/lib/utils';

const INK = '#1B0B5E';
const WHITE = '#FFFFFF';
const ICE = '#8BE9FF';
const WARM = '#FFD166';
const DARK = '#0B0824';

function starPoints(
  cx: number,
  cy: number,
  spikes: number,
  outer: number,
  inner: number,
  rotationDeg = -90,
): string {
  const points: string[] = [];
  for (let i = 0; i < spikes * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = ((rotationDeg + (i * 180) / spikes) * Math.PI) / 180;
    points.push(`${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`);
  }
  return points.join(' ');
}

type IconRenderer = (primary: string, accent: string) => ReactNode;

/**
 * 44 original space icons. Every glyph is drawn on a 100×100 canvas with a
 * consistent deep-indigo outline and uses the item's primary/accent palette.
 */
const ICONS: Record<SpaceIconKind, IconRenderer> = {
  rocket: (p, a) => (
    <>
      <path d="M42 62 C42 78 47 88 50 93 C53 88 58 78 58 62 Z" fill={WARM} />
      <path d="M34 50 C24 58 20 68 22 80 L34 66 Z" fill={a} />
      <path d="M66 50 C76 58 80 68 78 80 L66 66 Z" fill={a} />
      <path d="M36 30 C36 20 42 12 50 7 C58 12 64 20 64 30 L66 62 L34 62 Z" fill={p} />
      <path d="M50 7 C58 12 64 20 64 30 L66 62 L56 62 L54 30 C54 20 52 13 50 7 Z" fill={a} />
      <circle cx="50" cy="38" r="7.5" fill={ICE} />
      <circle cx="47.5" cy="35.5" r="2.2" fill={WHITE} stroke="none" />
    </>
  ),
  moon: (p, a) => (
    <>
      <circle cx="50" cy="50" r="31" fill={p} />
      <circle cx="38" cy="38" r="7" fill={a} opacity="0.75" />
      <circle cx="60" cy="34" r="4.5" fill={a} opacity="0.65" />
      <circle cx="58" cy="60" r="8.5" fill={a} opacity="0.75" />
      <circle cx="36" cy="62" r="4" fill={a} opacity="0.6" />
      <path d="M28 44 C30 30 42 20 54 20" fill="none" stroke={WHITE} strokeWidth="3" opacity="0.55" />
    </>
  ),
  'ringed-planet': (p, a) => (
    <>
      <g transform="rotate(-18 50 52)">
        <ellipse cx="50" cy="52" rx="43" ry="11" fill="none" stroke={a} strokeWidth="6" />
      </g>
      <circle cx="50" cy="50" r="21" fill={p} />
      <path d="M31 43 Q50 36 69 43" fill="none" stroke={a} strokeWidth="5" opacity="0.85" />
      <path d="M32 57 Q50 64 68 57" fill="none" stroke={a} strokeWidth="4" opacity="0.6" />
      <g transform="rotate(-18 50 52)">
        <path d="M7 52 A43 11 0 0 1 93 52" fill="none" stroke={a} strokeWidth="6" />
      </g>
      <circle cx="42" cy="41" r="4.5" fill={WHITE} opacity="0.4" stroke="none" />
    </>
  ),
  satellite: (p, a) => (
    <>
      <path d="M50 34 V20" fill="none" stroke={a} strokeWidth="4" />
      <circle cx="50" cy="17" r="4.5" fill={a} />
      <path d="M38 24 Q50 10 62 24" fill="none" stroke={a} strokeWidth="3" opacity="0.85" />
      <rect x="6" y="34" width="28" height="22" rx="4" fill={a} />
      <path
        d="M6 41.3 H34 M6 48.7 H34 M15.3 34 V56 M24.7 34 V56"
        stroke={INK}
        strokeWidth="2"
        fill="none"
        opacity="0.55"
      />
      <rect x="66" y="34" width="28" height="22" rx="4" fill={a} />
      <path
        d="M66 41.3 H94 M66 48.7 H94 M75.3 34 V56 M84.7 34 V56"
        stroke={INK}
        strokeWidth="2"
        fill="none"
        opacity="0.55"
      />
      <path d="M34 45 H40 M60 45 H66" stroke={INK} strokeWidth="5" />
      <rect x="40" y="33" width="20" height="30" rx="7" fill={p} />
      <circle cx="50" cy="48" r="5" fill={a} />
      <path d="M50 63 L44 76 L50 72 L56 76 Z" fill={a} />
    </>
  ),
  robot: (p, a) => (
    <>
      <path d="M50 26 V14" fill="none" stroke={INK} strokeWidth="4" />
      <circle cx="50" cy="12" r="5" fill={a} />
      <rect x="12" y="40" width="10" height="20" rx="4" fill={a} />
      <rect x="78" y="40" width="10" height="20" rx="4" fill={a} />
      <rect x="22" y="26" width="56" height="50" rx="15" fill={p} />
      <circle cx="38" cy="46" r="8" fill={WHITE} />
      <circle cx="62" cy="46" r="8" fill={WHITE} />
      <circle cx="39" cy="47" r="3.6" fill={DARK} stroke="none" />
      <circle cx="61" cy="47" r="3.6" fill={DARK} stroke="none" />
      <rect x="38" y="61" width="24" height="6" rx="3" fill={a} />
    </>
  ),
  comet: (p, a) => (
    <>
      <path d="M42 42 L92 82 L74 86 L36 54 Z" fill={a} opacity="0.85" />
      <path d="M50 34 L94 62 L82 74 L42 48 Z" fill={p} opacity="0.75" />
      <path d="M38 26 L72 22 L62 32 Z" fill={a} opacity="0.6" />
      <circle cx="32" cy="36" r="16" fill={p} />
      <circle cx="27" cy="31" r="6" fill={WHITE} opacity="0.65" stroke="none" />
      <circle cx="38" cy="42" r="4" fill={a} />
    </>
  ),
  star: (p, a) => (
    <>
      <polygon points={starPoints(50, 52, 5, 36, 16, -90)} fill={p} />
      <polygon points={starPoints(50, 52, 5, 20, 9, -90)} fill={a} opacity="0.75" />
      <circle cx="45" cy="45" r="4" fill={WHITE} opacity="0.7" stroke="none" />
    </>
  ),
  'astronaut-helmet': (p, a) => (
    <>
      <rect x="20" y="62" width="60" height="14" rx="7" fill={a} />
      <path d="M22 62 C22 34 34 14 50 14 C66 14 78 34 78 62 Z" fill={p} />
      <rect x="30" y="32" width="40" height="28" rx="14" fill={a} />
      <path d="M37 39 C42 34 50 33 56 36" fill="none" stroke={WHITE} strokeWidth="3.5" opacity="0.75" />
      <circle cx="79" cy="52" r="6" fill={a} />
      <circle cx="79" cy="52" r="2.5" fill={WHITE} stroke="none" />
    </>
  ),
  ufo: (p, a) => (
    <>
      <path d="M34 66 L66 66 L78 90 L22 90 Z" fill={a} opacity="0.3" />
      <path d="M32 50 C32 32 40 22 50 22 C60 22 68 32 68 50 Z" fill={a} />
      <ellipse cx="50" cy="54" rx="40" ry="14" fill={p} />
      <circle cx="30" cy="56" r="4" fill={WARM} />
      <circle cx="50" cy="60" r="4.5" fill={WARM} />
      <circle cx="70" cy="56" r="4" fill={WARM} />
      <path d="M20 50 Q50 42 80 50" fill="none" stroke={WHITE} strokeWidth="2.5" opacity="0.55" />
    </>
  ),
  telescope: (p, a) => (
    <>
      <path d="M44 64 L28 92 M56 64 L72 92 M50 64 L50 92" fill="none" stroke={a} strokeWidth="5" />
      <g transform="rotate(-28 50 46)">
        <rect x="24" y="38" width="50" height="18" rx="6" fill={p} />
        <rect x="74" y="33" width="11" height="28" rx="4" fill={a} />
        <rect x="14" y="42" width="12" height="10" rx="3" fill={a} />
        <rect x="40" y="56" width="14" height="8" rx="3" fill={a} />
      </g>
      <circle cx="78" cy="16" r="4" fill={WARM} />
      <path d="M78 8 V10 M78 22 V24 M70 16 H72 M84 16 H86" stroke={WARM} strokeWidth="2.5" />
    </>
  ),
  meteor: (p, a) => (
    <>
      <path d="M10 16 L34 34 M6 36 L26 46 M30 8 L42 26" fill="none" stroke={a} strokeWidth="5" />
      <path d="M42 44 L62 36 L77 48 L80 67 L64 80 L44 74 L32 57 Z" fill={p} />
      <circle cx="52" cy="52" r="5" fill={a} opacity="0.8" />
      <circle cx="66" cy="63" r="6.5" fill={a} opacity="0.7" />
      <circle cx="44" cy="64" r="3.5" fill={a} opacity="0.7" />
      <path d="M46 42 L59 39" stroke={WHITE} strokeWidth="3" opacity="0.5" fill="none" />
    </>
  ),
  galaxy: (p, a) => (
    <>
      <path d="M50 50 C42 36 24 34 14 48 C8 58 16 70 30 68" fill="none" stroke={p} strokeWidth="7" />
      <g transform="rotate(180 50 50)">
        <path d="M50 50 C42 36 24 34 14 48 C8 58 16 70 30 68" fill="none" stroke={a} strokeWidth="7" />
      </g>
      <ellipse cx="50" cy="50" rx="13" ry="10" fill={WARM} transform="rotate(-25 50 50)" />
      <ellipse cx="50" cy="50" rx="6" ry="4.5" fill={WHITE} stroke="none" transform="rotate(-25 50 50)" />
      <circle cx="82" cy="22" r="3" fill={WHITE} stroke="none" />
      <circle cx="18" cy="80" r="2.5" fill={WHITE} stroke="none" />
      <circle cx="80" cy="76" r="2" fill={WARM} stroke="none" />
    </>
  ),
  shuttle: (p, a) => (
    <>
      <path d="M40 44 L50 22 L62 26 L54 44 Z" fill={a} />
      <path d="M40 56 L48 80 L62 76 L54 56 Z" fill={a} />
      <path d="M12 50 C24 37 52 35 80 45 L90 50 L80 56 C52 65 24 63 12 50 Z" fill={p} />
      <path d="M12 50 L26 44 L26 57 Z" fill={a} opacity="0.75" />
      <ellipse cx="70" cy="49" rx="7" ry="4.5" fill={ICE} />
      <path d="M28 52 C44 50 56 52 66 54" fill="none" stroke={a} strokeWidth="3" opacity="0.7" />
      <path d="M18 48 C28 42 44 40 60 42" fill="none" stroke={WHITE} strokeWidth="2.5" opacity="0.6" />
    </>
  ),
  alien: (p, a) => (
    <>
      <path d="M36 26 C30 16 24 12 18 12 M64 26 C70 16 76 12 82 12" fill="none" stroke={INK} strokeWidth="3.5" />
      <circle cx="18" cy="12" r="5" fill={a} />
      <circle cx="82" cy="12" r="5" fill={a} />
      <path d="M50 18 C31 18 22 34 22 50 C22 70 38 84 50 92 C62 84 78 70 78 50 C78 34 69 18 50 18 Z" fill={p} />
      <ellipse cx="38" cy="48" rx="6.5" ry="11" fill={DARK} stroke="none" transform="rotate(18 38 48)" />
      <ellipse cx="62" cy="48" rx="6.5" ry="11" fill={DARK} stroke="none" transform="rotate(-18 62 48)" />
      <circle cx="36" cy="43" r="2.3" fill={WHITE} stroke="none" />
      <circle cx="60" cy="43" r="2.3" fill={WHITE} stroke="none" />
      <path d="M44 70 Q50 75 56 70" fill="none" stroke={INK} strokeWidth="3" />
    </>
  ),
  sun: (p, a) => (
    <>
      <g stroke={a} strokeWidth="5.5">
        <path d="M50 6 V18 M50 82 V94 M6 50 H18 M82 50 H94 M19 19 L28 28 M72 72 L81 81 M81 19 L72 28 M28 72 L19 81" />
      </g>
      <circle cx="50" cy="50" r="24" fill={p} />
      <circle cx="50" cy="50" r="13" fill={WHITE} opacity="0.35" stroke="none" />
      <path d="M38 43 C42 36 50 33 57 35" fill="none" stroke={WHITE} strokeWidth="3.5" opacity="0.6" />
    </>
  ),
  earth: (p, a) => (
    <>
      <circle cx="50" cy="50" r="31" fill={p} />
      <path d="M28 32 C38 25 49 31 47 43 C45 53 33 56 27 48 C23 42 23 36 28 32 Z" fill={a} />
      <path d="M56 54 C65 47 78 52 77 63 C74 73 59 76 52 67 C49 62 51 57 56 54 Z" fill={a} />
      <path d="M58 24 C66 21 74 26 72 34 C66 38 58 34 56 28 Z" fill={a} />
      <path d="M30 44 C25 56 32 72 46 79" fill="none" stroke={WHITE} strokeWidth="3" opacity="0.45" />
    </>
  ),
  crystal: (p, a) => (
    <>
      <polygon points="50,8 75,34 67,82 50,93 33,82 25,34" fill={p} />
      <polygon points="50,8 61,34 50,62 39,34" fill={a} opacity="0.9" />
      <path
        d="M25 34 L39 34 L50 62 L61 34 L75 34 M50 62 V93 M33 82 L50 62 L67 82"
        fill="none"
        stroke={INK}
        strokeWidth="2"
        opacity="0.65"
      />
      <path d="M42 20 L34 34" fill="none" stroke={WHITE} strokeWidth="3" opacity="0.7" />
    </>
  ),
  battery: (p, a) => (
    <>
      <rect x="14" y="30" width="62" height="40" rx="9" fill={p} />
      <rect x="78" y="41" width="11" height="18" rx="4" fill={a} />
      <path
        d="M14 40 C14 34.5 18.5 30 24 30 H30 V70 H24 C18.5 70 14 65.5 14 60 Z"
        fill={WHITE}
        opacity="0.25"
        stroke="none"
      />
      <path d="M47 34 L35 53 H46 L41 66 L58 46 H47 Z" fill={a} />
      <path d="M26 42 V58" stroke={WHITE} strokeWidth="4" opacity="0.4" fill="none" />
    </>
  ),
  compass: (p, a) => (
    <>
      <circle cx="50" cy="50" r="34" fill={p} />
      <circle cx="50" cy="50" r="25" fill={WHITE} opacity="0.88" />
      <path d="M50 20 V25 M50 75 V80 M20 50 H25 M75 50 H80" stroke={INK} strokeWidth="2.5" fill="none" opacity="0.5" />
      <polygon points="50,24 58,50 42,50" fill={a} />
      <polygon points="50,78 42,50 58,50" fill="#3A2A8C" />
      <circle cx="50" cy="50" r="4" fill={p} />
    </>
  ),
  nebula: (p, a) => (
    <>
      <ellipse cx="36" cy="52" rx="22" ry="18" fill={p} opacity="0.85" />
      <ellipse cx="62" cy="42" rx="23" ry="19" fill={a} opacity="0.8" />
      <ellipse cx="55" cy="63" rx="20" ry="13" fill={p} opacity="0.7" />
      <path d="M32 48 C42 34 62 32 72 46 C64 40 48 42 40 56" fill="none" stroke={WHITE} strokeWidth="3" opacity="0.5" />
      <path d="M76 18 L79 25 L86 28 L79 31 L76 38 L73 31 L66 28 L73 25 Z" fill={WARM} />
      <circle cx="22" cy="24" r="3" fill={WHITE} stroke="none" />
    </>
  ),
  'black-hole-orb': (p, a) => (
    <>
      <g transform="rotate(-20 50 50)">
        <ellipse cx="50" cy="50" rx="40" ry="14" fill="none" stroke={p} strokeWidth="7" />
        <path d="M10 50 A40 14 0 0 1 90 50" fill="none" stroke={a} strokeWidth="5" />
      </g>
      <circle cx="50" cy="50" r="17" fill="#05020F" stroke={a} strokeWidth="3.5" />
      <circle cx="45" cy="45" r="3" fill={p} stroke="none" opacity="0.8" />
      <circle cx="82" cy="24" r="2.5" fill={WHITE} stroke="none" />
    </>
  ),
  rover: (p, a) => (
    <>
      <path d="M62 46 L66 22" fill="none" stroke={a} strokeWidth="4" />
      <circle cx="67" cy="19" r="5" fill={a} />
      <rect x="30" y="30" width="26" height="18" rx="5" fill={a} />
      <rect x="36" y="35" width="14" height="8" rx="2" fill={ICE} />
      <rect x="20" y="44" width="58" height="22" rx="7" fill={p} />
      <path d="M26 52 H72" stroke={a} strokeWidth="4" />
      <circle cx="34" cy="72" r="10" fill={DARK} />
      <circle cx="34" cy="72" r="4" fill={a} />
      <circle cx="52" cy="72" r="10" fill={DARK} />
      <circle cx="52" cy="72" r="4" fill={a} />
      <circle cx="70" cy="72" r="10" fill={DARK} />
      <circle cx="70" cy="72" r="4" fill={a} />
      <path d="M42 82 H62" stroke={DARK} strokeWidth="4" />
    </>
  ),
  radar: (p, a) => (
    <>
      <path d="M34 58 L30 84 H70 L66 58 Z" fill={a} />
      <rect x="28" y="82" width="44" height="8" rx="4" fill={p} />
      <path d="M50 58 V34" stroke={INK} strokeWidth="4" />
      <path d="M20 44 A30 30 0 0 1 80 44 Z" fill={p} />
      <path d="M32 42 A18 18 0 0 1 68 42" fill="none" stroke={a} strokeWidth="3.5" />
      <circle cx="50" cy="32" r="5" fill={a} />
      <path d="M42 10 A12 12 0 0 1 58 10" fill="none" stroke={a} strokeWidth="3.5" opacity="0.9" />
      <path d="M35 3 A20 20 0 0 1 65 3" fill="none" stroke={a} strokeWidth="3" opacity="0.65" />
    </>
  ),
  wrench: (p, a) => (
    <>
      <g transform="rotate(-40 50 50)">
        <rect x="43" y="34" width="14" height="48" rx="7" fill={p} />
        <circle cx="50" cy="30" r="17" fill={a} />
        <rect x="42" y="10" width="16" height="22" rx="4" fill={DARK} />
        <path d="M47 44 V72" stroke={WHITE} strokeWidth="3" opacity="0.5" fill="none" />
      </g>
    </>
  ),
  'solar-panel': (p, a) => (
    <>
      <path d="M50 70 V86 M32 88 H68" fill="none" stroke={a} strokeWidth="5" />
      <g transform="rotate(-10 50 48)">
        <rect x="12" y="26" width="76" height="44" rx="5" fill={p} />
        <path d="M37 26 V70 M63 26 V70 M12 40.7 H88 M12 55.3 H88" fill="none" stroke={a} strokeWidth="3" />
        <path d="M16 30 H32" fill="none" stroke={WHITE} strokeWidth="3" opacity="0.55" />
      </g>
      <circle cx="82" cy="16" r="6" fill={WARM} />
    </>
  ),
  flask: (p, a) => (
    <>
      <path d="M40 34 L20 78 C17 84 21 90 28 90 H72 C79 90 83 84 80 78 L60 34 Z" fill={p} />
      <path d="M28 62 H72 L80 78 C83 84 79 90 72 90 H28 C21 90 17 84 20 78 Z" fill={a} />
      <rect x="38" y="10" width="24" height="9" rx="3" fill={p} />
      <path d="M43 19 V34 M57 19 V34" fill="none" stroke={INK} strokeWidth="3" />
      <path d="M42 38 L26 72" fill="none" stroke={WHITE} strokeWidth="3" opacity="0.6" />
      <circle cx="43" cy="74" r="4" fill={WHITE} opacity="0.7" />
      <circle cx="57" cy="80" r="2.8" fill={WHITE} opacity="0.7" />
    </>
  ),
  asteroid: (p, a) => (
    <>
      <path d="M28 30 L52 18 L76 30 L86 56 L70 82 L42 86 L18 66 L16 44 Z" fill={p} />
      <circle cx="38" cy="44" r="8" fill={a} opacity="0.8" />
      <circle cx="62" cy="54" r="10" fill={a} opacity="0.75" />
      <circle cx="48" cy="70" r="5" fill={a} opacity="0.75" />
      <path d="M24 56 L32 62 L30 72" fill="none" stroke={INK} strokeWidth="2.5" opacity="0.6" />
      <path d="M34 30 L44 24" fill="none" stroke={WHITE} strokeWidth="3" opacity="0.45" />
    </>
  ),
  constellation: (p, a) => (
    <>
      <polyline points="16,64 32,38 52,48 68,24 86,44" fill="none" stroke={a} strokeWidth="3" />
      <polyline points="52,48 62,72 84,70" fill="none" stroke={a} strokeWidth="2.5" opacity="0.75" />
      <circle cx="16" cy="64" r="5.5" fill={p} />
      <circle cx="32" cy="38" r="5" fill={p} />
      <circle cx="52" cy="48" r="6.5" fill={p} />
      <circle cx="68" cy="24" r="5.5" fill={p} />
      <circle cx="86" cy="44" r="5" fill={p} />
      <circle cx="62" cy="72" r="5" fill={p} />
      <circle cx="84" cy="70" r="4.5" fill={p} />
    </>
  ),
  dome: (p, a) => (
    <>
      <path d="M50 12 V22" fill="none" stroke={INK} strokeWidth="4" />
      <circle cx="50" cy="10" r="4.5" fill={a} />
      <path d="M18 64 C18 34 32 20 50 20 C68 20 82 34 82 64 Z" fill={p} />
      <path d="M36 64 C36 46 42 34 50 26" fill="none" stroke={a} strokeWidth="3" opacity="0.8" />
      <path d="M64 64 C64 46 58 34 50 26" fill="none" stroke={a} strokeWidth="3" opacity="0.8" />
      <path d="M40 64 V52 C40 44 60 44 60 52 V64 Z" fill={a} />
      <rect x="12" y="64" width="76" height="12" rx="5" fill={a} />
      <circle cx="50" cy="70" r="3.5" fill={p} />
    </>
  ),
  capsule: (p, a) => (
    <>
      <rect x="10" y="32" width="80" height="36" rx="18" fill={p} />
      <path d="M60 32 H72 C82 32 90 40 90 50 C90 60 82 68 72 68 H60 Z" fill={a} />
      <path d="M60 32 V68" stroke={INK} strokeWidth="2.5" fill="none" opacity="0.6" />
      <circle cx="36" cy="50" r="10" fill={ICE} />
      <circle cx="33" cy="47" r="3" fill={WHITE} stroke="none" />
      <path d="M48 40 H54 M48 60 H54" stroke={INK} strokeWidth="3" fill="none" opacity="0.5" />
      <path d="M16 42 H26" stroke={WHITE} strokeWidth="3" opacity="0.5" fill="none" />
    </>
  ),
  jetpack: (p, a) => (
    <>
      <path d="M31 72 C27 82 31 92 37 92 C43 92 47 82 43 72 Z" fill={WARM} />
      <path d="M57 72 C53 82 57 92 63 92 C69 92 73 82 69 72 Z" fill={WARM} />
      <rect x="22" y="24" width="20" height="48" rx="9" fill={p} />
      <rect x="58" y="24" width="20" height="48" rx="9" fill={p} />
      <rect x="26" y="16" width="12" height="10" rx="4" fill={a} />
      <rect x="62" y="16" width="12" height="10" rx="4" fill={a} />
      <rect x="42" y="34" width="16" height="20" rx="5" fill={a} />
      <path d="M26 40 H38 M62 40 H74" stroke={WHITE} strokeWidth="3" opacity="0.5" fill="none" />
      <path d="M42 44 C34 44 30 50 28 56 M58 44 C66 44 70 50 72 56" fill="none" stroke={INK} strokeWidth="3" opacity="0.6" />
    </>
  ),
  flag: (p, a) => (
    <>
      <path d="M32 14 V88" fill="none" stroke={a} strokeWidth="6" />
      <ellipse cx="32" cy="88" rx="12" ry="4.5" fill={a} />
      <path d="M32 16 C46 10 54 24 72 16 V48 C54 56 46 42 32 48 Z" fill={p} />
      <path d="M32 26 C46 20 54 34 72 26" fill="none" stroke={a} strokeWidth="4" opacity="0.9" />
      <circle cx="52" cy="34" r="5" fill={a} />
    </>
  ),
  'crown-star': (p, a) => (
    <>
      <path d="M20 68 L14 34 L34 48 L50 20 L66 48 L86 34 L80 68 Z" fill={p} />
      <rect x="20" y="68" width="60" height="13" rx="5" fill={a} />
      <circle cx="14" cy="34" r="5" fill={WARM} />
      <circle cx="50" cy="20" r="5" fill={WARM} />
      <circle cx="86" cy="34" r="5" fill={WARM} />
      <polygon points={starPoints(50, 54, 5, 11, 5, -90)} fill={WHITE} opacity="0.85" stroke="none" />
      <circle cx="34" cy="74" r="3" fill={WHITE} stroke="none" />
      <circle cx="50" cy="74" r="3" fill={WHITE} stroke="none" />
      <circle cx="66" cy="74" r="3" fill={WHITE} stroke="none" />
    </>
  ),
  prism: (p, a) => (
    <>
      <path d="M6 32 L40 44" fill="none" stroke={WHITE} strokeWidth="4" opacity="0.75" />
      <path d="M54 44 L94 26 M56 50 L96 50 M54 56 L94 74" fill="none" stroke={a} strokeWidth="4" />
      <polygon points="50,12 86,80 14,80" fill={p} opacity="0.9" />
      <path d="M50 12 L50 80 M50 12 L34 80 M50 12 L66 80" fill="none" stroke={WHITE} strokeWidth="2.5" opacity="0.55" />
      <path d="M24 74 L42 46" fill="none" stroke={WHITE} strokeWidth="3" opacity="0.65" />
    </>
  ),
  'ring-station': (p, a) => (
    <>
      <circle cx="50" cy="50" r="32" fill="none" stroke={p} strokeWidth="12" />
      <path d="M50 30 V70 M30 50 H70 M36 36 L64 64 M64 36 L36 64" fill="none" stroke={a} strokeWidth="4" />
      <circle cx="50" cy="50" r="12" fill={p} />
      <circle cx="50" cy="50" r="6" fill={a} />
      <circle cx="50" cy="18" r="3" fill={WARM} />
      <circle cx="82" cy="50" r="3" fill={WARM} />
      <circle cx="50" cy="82" r="3" fill={WARM} />
      <circle cx="18" cy="50" r="3" fill={WARM} />
    </>
  ),
  probe: (p, a) => (
    <>
      <path d="M22 34 H78" stroke={a} strokeWidth="4" fill="none" />
      <circle cx="18" cy="34" r="7" fill={p} />
      <circle cx="82" cy="34" r="7" fill={p} />
      <path d="M50 18 V34" stroke={INK} strokeWidth="4" fill="none" />
      <circle cx="50" cy="16" r="5" fill={a} />
      <path d="M32 34 A18 18 0 0 1 68 34 Z" fill={a} />
      <path d="M40 46 H60 L66 62 L50 76 L34 62 Z" fill={p} />
      <circle cx="50" cy="58" r="6" fill={a} />
      <path d="M50 76 L44 88 H56 Z" fill={a} />
    </>
  ),
  'laser-beacon': (p, a) => (
    <>
      <path d="M42 40 L20 8 H80 L58 40 Z" fill={a} opacity="0.35" />
      <path d="M48 16 L38 4 M50 14 V2 M52 16 L62 4" fill="none" stroke={a} strokeWidth="3" opacity="0.9" />
      <path d="M34 86 H66 L60 72 H40 Z" fill={a} />
      <rect x="42" y="48" width="16" height="26" rx="5" fill={p} />
      <circle cx="50" cy="44" r="9" fill={a} />
      <circle cx="47" cy="41" r="3" fill={WHITE} stroke="none" />
      <path d="M42 58 H58 M42 64 H58" stroke={INK} strokeWidth="2.5" opacity="0.5" fill="none" />
    </>
  ),
  'cryo-pod': (p, a) => (
    <>
      <rect x="26" y="12" width="48" height="76" rx="22" fill={p} />
      <rect x="34" y="20" width="32" height="54" rx="15" fill={a} opacity="0.85" />
      <path d="M50 36 V60 M40 42 L60 54 M60 42 L40 54" fill="none" stroke={WHITE} strokeWidth="3" />
      <path d="M40 28 C38 36 37 44 37 52" fill="none" stroke={WHITE} strokeWidth="3" opacity="0.7" />
      <rect x="32" y="74" width="36" height="8" rx="4" fill={INK} opacity="0.35" />
      <circle cx="50" cy="84" r="3" fill={a} />
    </>
  ),
  orbiter: (p, a) => (
    <>
      <g transform="rotate(-22 50 50)">
        <ellipse
          cx="50"
          cy="50"
          rx="42"
          ry="15"
          fill="none"
          stroke={a}
          strokeWidth="3.5"
          strokeDasharray="5 5"
        />
      </g>
      <circle cx="50" cy="54" r="21" fill={p} />
      <path d="M32 48 C40 54 58 60 68 56" fill="none" stroke={WHITE} strokeWidth="4" opacity="0.4" />
      <circle cx="88" cy="35" r="7" fill={a} />
      <path d="M84 35 H92 M88 31 V39" stroke={INK} strokeWidth="2" fill="none" />
      <circle cx="14" cy="66" r="4" fill={WARM} />
    </>
  ),
  crescent: (p, a) => (
    <>
      <path
        d="M62 12 C30 22 18 48 28 68 C38 86 62 90 78 80 C54 78 40 62 42 44 C43 30 50 18 62 12 Z"
        fill={p}
      />
      <circle cx="76" cy="28" r="4.5" fill={a} />
      <path d="M76 16 V18 M76 38 V40 M64 28 H66 M86 28 H88" stroke={a} strokeWidth="2.5" fill="none" />
    </>
  ),
  nova: (p, a) => (
    <>
      <polygon points={starPoints(50, 50, 8, 43, 15, 0)} fill={a} />
      <polygon points={starPoints(50, 50, 8, 27, 10, 22.5)} fill={p} />
      <circle cx="50" cy="50" r="10" fill={WARM} />
      <circle cx="50" cy="50" r="5" fill={WHITE} stroke="none" />
    </>
  ),
  pulsar: (p, a) => (
    <>
      <path d="M44 38 L36 6 L50 16 L64 6 L56 38 Z" fill={a} opacity="0.85" />
      <path d="M44 62 L36 94 L50 84 L64 94 L56 62 Z" fill={a} opacity="0.85" />
      <path d="M30 30 C14 42 14 58 30 70 M70 30 C86 42 86 58 70 70" fill="none" stroke={p} strokeWidth="4.5" />
      <circle cx="50" cy="50" r="11" fill={p} />
      <circle cx="50" cy="50" r="5" fill={WHITE} stroke="none" />
    </>
  ),
  'docking-port': (p, a) => (
    <>
      <circle cx="50" cy="50" r="34" fill={p} />
      <path d="M35 35 L42 42 M65 35 L58 42 M35 65 L42 58 M65 65 L58 58" stroke={p} strokeWidth="4" fill="none" />
      <circle cx="50" cy="50" r="23" fill="#22135F" />
      <circle cx="50" cy="50" r="13" fill={a} />
      <circle cx="50" cy="50" r="6" fill="#22135F" />
      <circle cx="50" cy="22" r="3.5" fill={WHITE} />
      <circle cx="50" cy="78" r="3.5" fill={WHITE} />
      <circle cx="22" cy="50" r="3.5" fill={WHITE} />
      <circle cx="78" cy="50" r="3.5" fill={WHITE} />
    </>
  ),
  'star-map': (p, a) => (
    <>
      <path d="M14 28 L38 20 L62 28 L86 20 V74 L62 82 L38 74 L14 82 Z" fill={p} />
      <path d="M38 20 V74 M62 28 V82" fill="none" stroke={INK} strokeWidth="2.5" opacity="0.55" />
      <polyline points="24,46 38,38 52,52 68,38" fill="none" stroke={a} strokeWidth="3" />
      <circle cx="24" cy="46" r="3.5" fill={a} />
      <circle cx="38" cy="38" r="3.5" fill={a} />
      <circle cx="52" cy="52" r="4.5" fill={a} />
      <circle cx="68" cy="38" r="3.5" fill={a} />
      <path d="M74 58 L76 64 L82 66 L76 68 L74 74 L72 68 L66 66 L72 64 Z" fill={a} opacity="0.9" />
    </>
  ),
};

export interface SpaceItemIconProps {
  item: SpaceItem;
  className?: string;
}

export function SpaceItemIcon({ item, className }: SpaceItemIconProps) {
  const render = ICONS[item.kind];
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('h-full w-full overflow-visible', className)}
      aria-hidden="true"
      focusable="false"
    >
      <g stroke={INK} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round">
        {render(item.primary, item.accent)}
      </g>
    </svg>
  );
}
