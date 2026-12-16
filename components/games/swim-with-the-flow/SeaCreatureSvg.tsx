'use client';

import type { CSSProperties } from 'react';
import type { FishSpecies } from '@/lib/demo/config';
import type { FishVariant } from '@/lib/games/fishTask/engine';

export const SEA_PALETTE: Record<
  FishVariant,
  { main: string; light: string; dark: string; fin: string }
> = {
  movement: {
    main: '#45B6FF',
    light: '#B6E6FF',
    dark: '#1E6FD9',
    fin: '#6CC8FF',
  },
  pointing: {
    main: '#FFA13D',
    light: '#FFE0B5',
    dark: '#D9660A',
    fin: '#FFB866',
  },
};

export interface SeaCreatureSvgProps {
  species: FishSpecies;
  variant: FishVariant;
  reducedMotion: boolean;
}

function FishShape({
  variant,
  reducedMotion,
}: {
  variant: FishVariant;
  reducedMotion: boolean;
}) {
  const palette = SEA_PALETTE[variant];
  const transition = reducedMotion
    ? undefined
    : 'fill 300ms ease, stroke 300ms ease, opacity 300ms ease';
  const fill = (color: string, extra?: CSSProperties): CSSProperties => ({
    fill: color,
    transition,
    ...extra,
  });
  const stroke = (color: string, extra?: CSSProperties): CSSProperties => ({
    stroke: color,
    fill: 'none',
    transition,
    ...extra,
  });

  return (
    <svg
      viewBox="0 0 100 72"
      className="h-full w-full overflow-visible"
      role="presentation"
      aria-hidden="true"
    >
      {/* Tail (behind, pointing left — opposite the head on the right) */}
      <path
        d="M24 36 C16 27 8 21 3 18 C6 26 7 31 8 36 C7 41 6 46 3 54 C8 51 16 45 24 36 Z"
        style={fill(palette.fin)}
      />
      {/* Dorsal fin */}
      <path
        d="M38 19 C44 7 57 6 65 18 C57 15 47 15 38 19 Z"
        style={fill(palette.fin, { opacity: 0.9 })}
      />
      {/* Pectoral fin */}
      <path
        d="M46 41 C54 47 61 52 69 49 C62 43 55 38 46 41 Z"
        style={fill(palette.dark, { opacity: 0.8 })}
      />
      {/* Body + head (right) */}
      <path
        d="M20 36 C28 18 49 12 68 19 C77 22.5 83 29 87 36 C83 43 77 49.5 68 53 C49 60 28 54 20 36 Z"
        style={fill(palette.main)}
      />
      {/* Belly highlight */}
      <path
        d="M28 41 C40 51 60 52 74 43 C62 56 40 56 28 41 Z"
        style={fill(palette.light, { opacity: 0.6 })}
      />
      {/* Body stripes */}
      <path
        d="M40 21 C36 30 36 42 40 51"
        style={stroke(palette.light, { strokeWidth: 3, strokeLinecap: 'round', opacity: 0.45 })}
      />
      <path
        d="M50 17 C46 28 46 44 50 55"
        style={stroke(palette.light, { strokeWidth: 3, strokeLinecap: 'round', opacity: 0.35 })}
      />
      {/* Gill */}
      <path
        d="M65 25 C61 31 61 41 65 47"
        style={stroke(palette.dark, { strokeWidth: 2.2, strokeLinecap: 'round', opacity: 0.55 })}
      />
      {/* Mouth */}
      <path
        d="M86 37.5 C83 38.8 80.5 38.8 78.5 37.6"
        style={stroke(palette.dark, { strokeWidth: 2.2, strokeLinecap: 'round', opacity: 0.7 })}
      />
      {/* Eye near the head (right side) */}
      <circle cx="72" cy="31" r="4.4" style={fill('#1B0B5E')} />
      <circle cx="73.5" cy="29.6" r="1.6" style={fill('#FFFFFF')} />
    </svg>
  );
}

function TurtleShape({
  variant,
  reducedMotion,
}: {
  variant: FishVariant;
  reducedMotion: boolean;
}) {
  const palette = SEA_PALETTE[variant];
  const transition = reducedMotion
    ? undefined
    : 'fill 300ms ease, stroke 300ms ease, opacity 300ms ease';
  const fill = (color: string, extra?: CSSProperties): CSSProperties => ({
    fill: color,
    transition,
    ...extra,
  });
  const stroke = (color: string, extra?: CSSProperties): CSSProperties => ({
    stroke: color,
    fill: 'none',
    transition,
    ...extra,
  });

  return (
    <svg
      viewBox="0 0 100 72"
      className="h-full w-full overflow-visible"
      role="presentation"
      aria-hidden="true"
    >
      {/* Tail (left) */}
      <path
        d="M17 36 C11 36 7 34 4 32 C8 38 8 38 4 41 C7 39 11 37 17 36 Z"
        style={fill(palette.fin)}
      />
      {/* Rear flippers (left) */}
      <path
        d="M22 26 C14 18 7 16 2 20 C8 27 15 30 22 32 Z"
        style={fill(palette.fin)}
      />
      <path
        d="M22 46 C14 54 7 56 2 52 C8 45 15 42 22 40 Z"
        style={fill(palette.fin)}
      />
      {/* Front flippers (near head, right) */}
      <path
        d="M56 24 C62 12 71 7 77 11 C74 20 67 26 60 30 Z"
        style={fill(palette.fin)}
      />
      <path
        d="M56 48 C62 60 71 65 77 61 C74 52 67 46 60 42 Z"
        style={fill(palette.fin)}
      />
      {/* Neck + head (right) */}
      <ellipse cx="66" cy="34" rx="10" ry="8.5" style={fill(palette.main)} />
      <ellipse cx="79" cy="31" rx="13" ry="10" style={fill(palette.main)} />
      {/* Shell */}
      <ellipse cx="43" cy="36" rx="27" ry="19.5" style={fill(palette.dark)} />
      <ellipse
        cx="43"
        cy="36"
        rx="27"
        ry="19.5"
        style={stroke(palette.light, { strokeWidth: 2, opacity: 0.65 })}
      />
      <path
        d="M43 25 L54 30.5 L54 41.5 L43 47 L32 41.5 L32 30.5 Z"
        style={fill(palette.main, { opacity: 0.85 })}
      />
      <path
        d="M43 16.5 L43 25 M67 25 L54 30.5 M66.5 47 L54 41.5 M43 55.5 L43 47 M19 47 L32 41.5 M19.5 25 L32 30.5"
        style={stroke(palette.light, { strokeWidth: 2, strokeLinecap: 'round', opacity: 0.5 })}
      />
      {/* Eye on right side of head */}
      <circle cx="84" cy="29" r="3.2" style={fill('#1B0B5E')} />
      <circle cx="85.1" cy="27.9" r="1.15" style={fill('#FFFFFF')} />
      {/* Mouth */}
      <path
        d="M89 35.2 C87 36.4 84.8 36.5 83 35.8"
        style={stroke(palette.dark, { strokeWidth: 2, strokeLinecap: 'round', opacity: 0.7 })}
      />
    </svg>
  );
}

export function SeaCreatureSvg({
  species,
  variant,
  reducedMotion,
}: SeaCreatureSvgProps) {
  if (species === 'turtle') {
    return <TurtleShape variant={variant} reducedMotion={reducedMotion} />;
  }
  return <FishShape variant={variant} reducedMotion={reducedMotion} />;
}
