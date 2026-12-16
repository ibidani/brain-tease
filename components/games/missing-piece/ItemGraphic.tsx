import type { ReactNode } from 'react';
import type { GameItem, MandalaSpec } from '@/lib/games/items';

export function GlyphArtwork({ glyph }: { glyph: string }) {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true" focusable="false">
      <text
        x="50"
        y="52"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#FFFFFF"
        fontSize="66"
        fontWeight={700}
        fontFamily="var(--font-rubik), Rubik, system-ui, sans-serif"
      >
        {glyph}
      </text>
    </svg>
  );
}

function ProduceSvg({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className="h-full w-full overflow-visible"
      aria-hidden="true"
      focusable="false"
    >
      <g
        stroke="#1B0B5E"
        strokeWidth={2.4}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {children}
      </g>
    </svg>
  );
}

function AppleArt() {
  return (
    <ProduceSvg>
      <path
        d="M50 34 C41 24 23 27 22 46 C21 65 36 84 50 86 C64 84 79 65 78 46 C77 27 59 24 50 34 Z"
        fill="#E8413C"
      />
      <path d="M50 33 C50 24 52 17 58 12" fill="none" stroke="#7A4A21" strokeWidth={4} />
      <path d="M55 22 C62 12 75 11 82 16 C76 26 64 29 55 22 Z" fill="#3FAE5A" />
      <ellipse
        cx="37"
        cy="47"
        rx="6"
        ry="10"
        fill="#FFFFFF"
        opacity="0.35"
        stroke="none"
        transform="rotate(-20 37 47)"
      />
    </ProduceSvg>
  );
}

function BananaArt() {
  return (
    <ProduceSvg>
      <path
        d="M21 36 C17 60 35 84 65 82 C78 81 86 72 85 59 C77 70 61 72 47 64 C35 57 29 47 31 36 Z"
        fill="#FFD84D"
      />
      <path d="M27 43 C31 60 48 71 68 71" fill="none" stroke="#D19A18" strokeWidth={3} />
      <path d="M25 34 L21 28" fill="none" stroke="#7A4A21" strokeWidth={4} />
      <path d="M84 58 L89 53" fill="none" stroke="#7A4A21" strokeWidth={4} />
      <ellipse
        cx="40"
        cy="52"
        rx="4"
        ry="9"
        fill="#FFFFFF"
        opacity="0.28"
        stroke="none"
        transform="rotate(-35 40 52)"
      />
    </ProduceSvg>
  );
}

function GrapesArt() {
  return (
    <ProduceSvg>
      <path d="M52 22 C52 14 56 9 62 6" fill="none" stroke="#7A4A21" strokeWidth={4} />
      <path d="M55 16 C64 7 76 8 82 14 C75 23 64 24 55 16 Z" fill="#3FAE5A" />
      <circle cx="38" cy="34" r="9.5" fill="#8A4FD8" />
      <circle cx="62" cy="34" r="9.5" fill="#7A3FC8" />
      <circle cx="50" cy="46" r="9.5" fill="#9B63E6" />
      <circle cx="31" cy="52" r="9.5" fill="#7A3FC8" />
      <circle cx="69" cy="52" r="9.5" fill="#8A4FD8" />
      <circle cx="42" cy="63" r="9.5" fill="#8A4FD8" />
      <circle cx="58" cy="63" r="9.5" fill="#9B63E6" />
      <circle cx="50" cy="76" r="9.5" fill="#7A3FC8" />
    </ProduceSvg>
  );
}

function StrawberryArt() {
  return (
    <ProduceSvg>
      <path
        d="M50 86 C31 74 23 56 27 43 C31 31 43 29 50 37 C57 29 69 31 73 43 C77 56 69 74 50 86 Z"
        fill="#E83D55"
      />
      <path
        d="M50 38 C45 28 36 27 31 32 C36 38 43 40 50 38 C57 40 64 38 69 32 C64 27 55 28 50 38 Z"
        fill="#3FAE5A"
      />
      <path d="M50 24 L50 32" fill="none" stroke="#2E8A45" strokeWidth={4} />
      <g fill="#FFE9A8" stroke="none">
        <ellipse cx="38" cy="50" rx="2.2" ry="3" />
        <ellipse cx="55" cy="48" rx="2.2" ry="3" />
        <ellipse cx="47" cy="60" rx="2.2" ry="3" />
        <ellipse cx="62" cy="60" rx="2.2" ry="3" />
        <ellipse cx="42" cy="70" rx="2.2" ry="3" />
        <ellipse cx="56" cy="72" rx="2.2" ry="3" />
      </g>
      <ellipse
        cx="34"
        cy="48"
        rx="3.5"
        ry="7"
        fill="#FFFFFF"
        opacity="0.3"
        stroke="none"
        transform="rotate(-18 34 48)"
      />
    </ProduceSvg>
  );
}

function LemonArt() {
  return (
    <ProduceSvg>
      <g transform="rotate(-20 50 50)">
        <circle cx="21" cy="54" r="5" fill="#FFE04B" />
        <circle cx="79" cy="54" r="5" fill="#FFE04B" />
        <ellipse cx="50" cy="54" rx="29" ry="20" fill="#FFE04B" />
        <ellipse cx="40" cy="46" rx="9" ry="4" fill="#FFFFFF" opacity="0.4" stroke="none" />
        <path d="M62 56 C68 54 74 55 79 58" fill="none" stroke="#D9B21C" strokeWidth={2} opacity={0.7} />
      </g>
      <path d="M47 30 C51 22 60 19 68 21 C63 29 55 33 47 30 Z" fill="#3FAE5A" />
    </ProduceSvg>
  );
}

function WatermelonArt() {
  return (
    <ProduceSvg>
      <path d="M14 56 A36 36 0 0 0 86 56 Z" fill="#2E9E5B" />
      <path d="M21 56 A29 29 0 0 0 79 56 Z" fill="#F0455A" />
      <path d="M14 56 L86 56" fill="none" stroke="#1E7442" strokeWidth={2.5} />
      <g fill="#1B0B5E" stroke="none">
        <ellipse cx="36" cy="63" rx="2" ry="3.5" transform="rotate(20 36 63)" />
        <ellipse cx="50" cy="69" rx="2" ry="3.5" />
        <ellipse cx="64" cy="63" rx="2" ry="3.5" transform="rotate(-20 64 63)" />
        <ellipse cx="43" cy="73" rx="2" ry="3.5" transform="rotate(15 43 73)" />
        <ellipse cx="58" cy="73" rx="2" ry="3.5" transform="rotate(-15 58 73)" />
      </g>
    </ProduceSvg>
  );
}

function PearArt() {
  return (
    <ProduceSvg>
      <path
        d="M50 88 C33 88 25 73 32 60 C36 52 42 48 43 39 C44 29 56 29 57 39 C58 48 64 52 68 60 C75 73 67 88 50 88 Z"
        fill="#C7D94C"
      />
      <path d="M50 31 C50 23 52 18 56 14" fill="none" stroke="#7A4A21" strokeWidth={4} />
      <path d="M54 22 C61 13 73 13 79 18 C73 27 62 29 54 22 Z" fill="#3FAE5A" />
      <ellipse
        cx="38"
        cy="65"
        rx="5"
        ry="9"
        fill="#FFFFFF"
        opacity="0.3"
        stroke="none"
        transform="rotate(-15 38 65)"
      />
    </ProduceSvg>
  );
}

function PeachArt() {
  return (
    <ProduceSvg>
      <path
        d="M50 29 C34 21 20 33 22 52 C24 72 39 85 50 88 C61 85 76 72 78 52 C80 33 66 21 50 29 Z"
        fill="#FF9A6B"
      />
      <path d="M50 30 C45 46 45 68 50 87" fill="none" stroke="#D96B44" strokeWidth={2.5} />
      <path d="M50 28 C47 20 52 14 58 12 C58 20 55 26 50 28 Z" fill="#3FAE5A" />
      <ellipse
        cx="34"
        cy="47"
        rx="5"
        ry="8"
        fill="#FFFFFF"
        opacity="0.35"
        stroke="none"
        transform="rotate(-15 34 47)"
      />
    </ProduceSvg>
  );
}

function PineappleArt() {
  return (
    <ProduceSvg>
      <path d="M50 36 C42 26 38 16 40 8 C46 15 49 24 50 34 Z" fill="#3FAE5A" />
      <path d="M50 36 C52 24 58 14 66 10 C65 20 59 29 50 36 Z" fill="#4FB85F" />
      <path d="M50 36 C44 26 44 14 50 6 C56 14 56 26 50 36 Z" fill="#5CC46A" />
      <ellipse cx="50" cy="64" rx="22" ry="28" fill="#F6C945" />
      <g fill="none" stroke="#C08A1B" strokeWidth={2} opacity={0.75}>
        <path d="M50 38 L50 90" />
        <path d="M39 42 L39 86" />
        <path d="M61 42 L61 86" />
        <path d="M32 54 L68 54" />
        <path d="M29 66 L71 66" />
        <path d="M32 78 L68 78" />
        <path d="M40 40 L32 54 M60 40 L68 54 M32 54 L30 76 M68 54 L70 76 M36 82 L68 74 M30 66 L62 86" />
      </g>
      <ellipse cx="41" cy="48" rx="3.5" ry="7" fill="#FFFFFF" opacity="0.3" stroke="none" transform="rotate(-15 41 48)" />
    </ProduceSvg>
  );
}

function CherriesArt() {
  return (
    <ProduceSvg>
      <path d="M36 62 C36 42 46 26 60 18" fill="none" stroke="#4B8B3B" strokeWidth={4} />
      <path d="M64 58 C62 42 60 28 60 18" fill="none" stroke="#4B8B3B" strokeWidth={4} />
      <path d="M60 18 C68 8 80 8 86 14 C79 22 68 24 60 18 Z" fill="#3FAE5A" />
      <circle cx="34" cy="69" r="15" fill="#E0304A" />
      <circle cx="65" cy="65" r="15" fill="#D02440" />
      <ellipse cx="29" cy="63" rx="4" ry="5" fill="#FFFFFF" opacity="0.4" stroke="none" />
      <ellipse cx="60" cy="59" rx="4" ry="5" fill="#FFFFFF" opacity="0.4" stroke="none" />
    </ProduceSvg>
  );
}

function AvocadoArt() {
  return (
    <ProduceSvg>
      <path
        d="M50 88 C32 88 23 72 31 57 C37 47 42 43 43 33 C44 22 56 22 57 33 C58 43 63 47 69 57 C77 72 68 88 50 88 Z"
        fill="#4E8C3A"
      />
      <path
        d="M50 80 C38 80 31 69 37 59 C41 53 45 49 46 41 C46 34 54 34 54 41 C55 49 59 53 63 59 C69 69 62 80 50 80 Z"
        fill="#D9E89A"
      />
      <circle cx="50" cy="64" r="10" fill="#7A4A2A" />
      <ellipse cx="46.5" cy="60" rx="2.5" ry="3.5" fill="#FFFFFF" opacity="0.35" stroke="none" />
    </ProduceSvg>
  );
}

function CarrotArt() {
  return (
    <ProduceSvg>
      <g transform="rotate(-30 50 50)">
        <path d="M32 36 C26 28 28 18 30 12 C37 18 39 27 38 36 Z" fill="#3FAE5A" />
        <path d="M50 36 C50 24 54 14 60 10 C63 19 60 30 56 37 Z" fill="#4FB85F" />
        <path d="M60 38 C68 30 78 28 84 30 C78 38 68 42 60 41 Z" fill="#5CC46A" />
        <path
          d="M38 42 C38 34 62 34 62 42 L54 86 C53 90 47 90 46 86 Z"
          fill="#F39200"
        />
        <path
          d="M44 52 L58 48 M46 64 L58 61 M48 76 L56 74"
          fill="none"
          stroke="#C27000"
          strokeWidth={2.4}
        />
      </g>
    </ProduceSvg>
  );
}

function BroccoliArt() {
  return (
    <ProduceSvg>
      <path d="M41 55 L41 84 C41 88 59 88 59 84 L59 55 Z" fill="#8ED17A" />
      <circle cx="33" cy="45" r="15" fill="#3E9E4F" />
      <circle cx="67" cy="45" r="15" fill="#3E9E4F" />
      <circle cx="50" cy="32" r="17" fill="#4FB85F" />
      <circle cx="42" cy="53" r="12" fill="#3E9E4F" />
      <circle cx="58" cy="53" r="12" fill="#4FB85F" />
      <g fill="#2E7D3E" stroke="none">
        <circle cx="41" cy="38" r="3" />
        <circle cx="59" cy="34" r="3" />
        <circle cx="64" cy="50" r="3" />
        <circle cx="34" cy="50" r="2.5" />
      </g>
    </ProduceSvg>
  );
}

function CornArt() {
  return (
    <ProduceSvg>
      <path d="M38 48 C24 46 18 58 20 74 C28 70 36 62 40 54 Z" fill="#4FB85F" />
      <path d="M62 48 C76 46 82 58 80 74 C72 70 64 62 60 54 Z" fill="#3FAE5A" />
      <ellipse cx="50" cy="50" rx="18" ry="32" fill="#FFD84D" />
      <g fill="none" stroke="#C99A1C" strokeWidth={2} opacity={0.8}>
        <path d="M34 42 L66 42 M34 52 L66 52 M34 62 L66 62 M43 26 L57 26 M43 74 L57 74" />
        <path d="M42 32 L42 72 M50 20 L50 82 M58 32 L58 72" />
      </g>
      <path d="M34 64 C38 78 44 86 48 89 C46 78 44 68 42 60 Z" fill="#4FB85F" />
      <path d="M66 64 C62 78 56 86 52 89 C54 78 56 68 58 60 Z" fill="#3FAE5A" />
    </ProduceSvg>
  );
}

function EggplantArt() {
  return (
    <ProduceSvg>
      <path
        d="M64 24 C76 28 80 42 72 58 C64 74 44 88 30 82 C21 78 21 67 32 61 C46 53 48 34 64 24 Z"
        fill="#7A3FA8"
      />
      <path d="M62 24 C58 14 66 8 74 10 C72 18 68 22 62 24 Z" fill="#3FAE5A" />
      <path d="M64 26 C68 31 70 35 70 41" fill="none" stroke="#4B1E78" strokeWidth={3} />
      <ellipse
        cx="42"
        cy="64"
        rx="5"
        ry="9"
        fill="#FFFFFF"
        opacity="0.25"
        stroke="none"
        transform="rotate(40 42 64)"
      />
    </ProduceSvg>
  );
}

function CucumberArt() {
  return (
    <ProduceSvg>
      <g transform="rotate(-32 50 50)">
        <path d="M80 46 C84 46 87 49 88 52 C85 51 82 51 80 52 Z" fill="#3FAE5A" />
        <rect x="20" y="38" width="60" height="24" rx="12" fill="#4FAE5C" />
        <g fill="none" stroke="#2F7A3D" strokeWidth={2.2} opacity={0.55}>
          <path d="M32 38 L32 62 M44 38 L44 62 M56 38 L56 62 M68 38 L68 62" />
        </g>
        <path d="M26 45 C30 43 34 43 38 45" fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.35} />
        <g fill="#2F7A3D" stroke="none" opacity={0.6}>
          <circle cx="36" cy="51" r="1.4" />
          <circle cx="50" cy="49" r="1.4" />
          <circle cx="64" cy="52" r="1.4" />
        </g>
      </g>
    </ProduceSvg>
  );
}

function PepperArt() {
  return (
    <ProduceSvg>
      <path
        d="M50 34 C44 30 35 29 30 37 C24 47 25 72 35 82 C42 88 50 83 50 78 C50 83 58 88 65 82 C75 72 76 47 70 37 C65 29 56 30 50 34 Z"
        fill="#E8483C"
      />
      <path d="M50 34 C50 26 52 20 57 16" fill="none" stroke="#3F8E45" strokeWidth={4.5} />
      <path d="M51 30 C56 22 66 20 72 24 C66 31 58 33 51 30 Z" fill="#3FAE5A" />
      <ellipse cx="36" cy="53" rx="4" ry="11" fill="#FFFFFF" opacity="0.3" stroke="none" />
    </ProduceSvg>
  );
}

function TomatoArt() {
  return (
    <ProduceSvg>
      <circle cx="50" cy="56" r="28" fill="#E63B37" />
      <path
        d="M50 32 C44 26 34 27 27 33 C37 37 44 37 50 34 C56 37 63 37 73 33 C66 27 56 26 50 32 Z"
        fill="#3FAE5A"
      />
      <path d="M50 34 C50 27 52 22 56 18" fill="none" stroke="#2E8A45" strokeWidth={4} />
      <ellipse
        cx="37"
        cy="47"
        rx="5"
        ry="8"
        fill="#FFFFFF"
        opacity="0.35"
        stroke="none"
        transform="rotate(-20 37 47)"
      />
    </ProduceSvg>
  );
}

export function ProduceArtwork({ id }: { id: string }) {
  switch (id) {
    case 'apple':
      return <AppleArt />;
    case 'banana':
      return <BananaArt />;
    case 'grapes':
      return <GrapesArt />;
    case 'strawberry':
      return <StrawberryArt />;
    case 'lemon':
      return <LemonArt />;
    case 'watermelon':
      return <WatermelonArt />;
    case 'pear':
      return <PearArt />;
    case 'peach':
      return <PeachArt />;
    case 'pineapple':
      return <PineappleArt />;
    case 'cherries':
      return <CherriesArt />;
    case 'avocado':
      return <AvocadoArt />;
    case 'carrot':
      return <CarrotArt />;
    case 'broccoli':
      return <BroccoliArt />;
    case 'corn':
      return <CornArt />;
    case 'eggplant':
      return <EggplantArt />;
    case 'cucumber':
      return <CucumberArt />;
    case 'pepper':
      return <PepperArt />;
    case 'tomato':
      return <TomatoArt />;
    default:
      return (
        <ProduceSvg>
          <circle cx="50" cy="52" r="26" fill="#4FB85F" />
          <path d="M50 26 C54 16 64 14 70 16 C66 24 58 28 50 26 Z" fill="#3FAE5A" />
        </ProduceSvg>
      );
  }
}

export function MandalaArtwork({ spec }: { spec: MandalaSpec }) {
  const { petalCount, ringCount, innerColor, outerColor, accentColor, rotationOffset } = spec;
  const outerAngles = Array.from(
    { length: petalCount },
    (_, index) => (index * 360) / petalCount + rotationOffset,
  );
  const innerAngles = Array.from(
    { length: petalCount },
    (_, index) =>
      (index * 360) / petalCount + rotationOffset + 180 / petalCount,
  );
  const dotAngles = Array.from(
    { length: petalCount * 2 },
    (_, index) => (index * 360) / (petalCount * 2) + rotationOffset,
  );
  const outerRx = petalCount >= 11 ? 6 : 7.5;
  const outerRy = petalCount >= 11 ? 15 : 17;

  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true" focusable="false">
      <circle
        cx="50"
        cy="50"
        r="47"
        fill="none"
        stroke={accentColor}
        strokeWidth={ringCount >= 4 ? 1.6 : 0.9}
        opacity={0.5}
      />
      {outerAngles.map((angle, index) => (
        <ellipse
          key={`outer-${index}`}
          cx="50"
          cy="25"
          rx={outerRx}
          ry={outerRy}
          fill={outerColor}
          opacity={0.95}
          stroke="#FFFFFF"
          strokeOpacity={0.28}
          strokeWidth={0.8}
          transform={`rotate(${angle} 50 50)`}
        />
      ))}
      <circle
        cx="50"
        cy="50"
        r="24"
        fill="#170A45"
        fillOpacity={0.28}
        stroke={accentColor}
        strokeWidth={1.4}
        strokeDasharray={ringCount === 3 ? '3 3' : undefined}
      />
      {innerAngles.map((angle, index) => (
        <ellipse
          key={`inner-${index}`}
          cx="50"
          cy="37"
          rx="4.2"
          ry="10.5"
          fill={innerColor}
          opacity={0.95}
          stroke="#FFFFFF"
          strokeOpacity={0.3}
          strokeWidth={0.7}
          transform={`rotate(${angle} 50 50)`}
        />
      ))}
      {ringCount >= 3 ? (
        <g fill={accentColor} opacity={0.85}>
          {dotAngles.map((angle, index) => (
            <circle
              key={`dot-${index}`}
              cx="50"
              cy="10.5"
              r="1.5"
              transform={`rotate(${angle} 50 50)`}
            />
          ))}
        </g>
      ) : null}
      {ringCount >= 4 ? (
        <circle
          cx="50"
          cy="50"
          r="14"
          fill="none"
          stroke={innerColor}
          strokeWidth={2}
          opacity={0.9}
        />
      ) : null}
      <circle cx="50" cy="50" r="9" fill={accentColor} />
      <circle cx="50" cy="50" r="4" fill={outerColor} />
      <circle cx="50" cy="50" r="1.6" fill={innerColor} />
    </svg>
  );
}

export function ItemArtwork({ item }: { item: GameItem }) {
  if (item.mandala) {
    return <MandalaArtwork spec={item.mandala} />;
  }
  if (item.glyph !== undefined) {
    return <GlyphArtwork glyph={item.glyph} />;
  }
  return <ProduceArtwork id={item.id} />;
}
