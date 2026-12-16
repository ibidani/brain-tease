/**
 * Pure arc-length parametrized geometry for the "מתגלגלים" (rolling) track.
 *
 * World: 1280×720. Closed rounded-rectangle loop x∈[180,1100], y∈[155,565],
 * corner radius 140. Balls roll clockwise. Arc-length s wraps modulo
 * TRACK_LENGTH, with origin s=0 at the top-left bend (start of the top
 * straight, 320px before the top station) so respawned balls never spawn
 * inside an active station zone.
 */

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;

export const BALL_RADIUS = 16;
export const STRICT_ZONE_RADIUS = 56;
export const OUTER_RING_RADIUS = 96;

const X_LEFT = 180;
const X_RIGHT = 1100;
const Y_TOP = 155;
const Y_BOTTOM = 565;
const CORNER_RADIUS = 140;

const STRAIGHT_TOP = X_RIGHT - CORNER_RADIUS - (X_LEFT + CORNER_RADIUS); // 640
const STRAIGHT_SIDE = Y_BOTTOM - CORNER_RADIUS - (Y_TOP + CORNER_RADIUS); // 130
const ARC_LENGTH = (Math.PI * CORNER_RADIUS) / 2;

// Cumulative segment boundaries along the clockwise loop.
const SEG_TOP_END = STRAIGHT_TOP; // 640
const SEG_TR_ARC_END = SEG_TOP_END + ARC_LENGTH;
const SEG_RIGHT_END = SEG_TR_ARC_END + STRAIGHT_SIDE;
const SEG_BR_ARC_END = SEG_RIGHT_END + ARC_LENGTH;
const SEG_BOTTOM_END = SEG_BR_ARC_END + STRAIGHT_TOP;
const SEG_BL_ARC_END = SEG_BOTTOM_END + ARC_LENGTH;
const SEG_LEFT_END = SEG_BL_ARC_END + STRAIGHT_SIDE;

export const TRACK_LENGTH = SEG_LEFT_END + ARC_LENGTH;

/** Origin s=0 is at (320, 155) — the top-left bend, never inside a station. */
export const TRACK_ORIGIN = { x: X_LEFT + CORNER_RADIUS, y: Y_TOP } as const;

export interface TrackPoint {
  s: number;
  x: number;
  y: number;
  /** Tangent direction in radians (screen coordinates). */
  angle: number;
}

export interface RollingStation {
  index: 0 | 1 | 2 | 3;
  id: 'top' | 'right' | 'bottom' | 'left';
  x: number;
  y: number;
  /** Arc-length position of the station center along the loop. */
  s: number;
}

const TOP_STATION_S = 640 - (X_LEFT + CORNER_RADIUS);
const RIGHT_STATION_S = SEG_TR_ARC_END + (360 - (Y_TOP + CORNER_RADIUS));
const BOTTOM_STATION_S = SEG_BR_ARC_END + (X_RIGHT - CORNER_RADIUS - 640);
const LEFT_STATION_S = SEG_BL_ARC_END + (Y_BOTTOM - CORNER_RADIUS - 360);

export const STATIONS: readonly RollingStation[] = [
  { index: 0, id: 'top', x: 640, y: 155, s: TOP_STATION_S },
  { index: 1, id: 'right', x: 1100, y: 360, s: RIGHT_STATION_S },
  { index: 2, id: 'bottom', x: 640, y: 565, s: BOTTOM_STATION_S },
  { index: 3, id: 'left', x: 180, y: 360, s: LEFT_STATION_S },
] as const;

export function normalizeTrackS(s: number): number {
  if (!Number.isFinite(s)) return 0;
  const mod = s % TRACK_LENGTH;
  return mod < 0 ? mod + TRACK_LENGTH : mod;
}

function computeAnalyticPoint(rawS: number): TrackPoint {
  const s = normalizeTrackS(rawS);

  // 1) Top straight: left → right
  if (s <= SEG_TOP_END) {
    return { s, x: X_LEFT + CORNER_RADIUS + s, y: Y_TOP, angle: 0 };
  }

  // 2) Top-right arc: -90° → 0°
  if (s <= SEG_TR_ARC_END) {
    const t = (s - SEG_TOP_END) / ARC_LENGTH;
    const theta = -Math.PI / 2 + t * (Math.PI / 2);
    return {
      s,
      x: X_RIGHT - CORNER_RADIUS + CORNER_RADIUS * Math.cos(theta),
      y: Y_TOP + CORNER_RADIUS + CORNER_RADIUS * Math.sin(theta),
      angle: theta + Math.PI / 2,
    };
  }

  // 3) Right straight: top → bottom
  if (s <= SEG_RIGHT_END) {
    return {
      s,
      x: X_RIGHT,
      y: Y_TOP + CORNER_RADIUS + (s - SEG_TR_ARC_END),
      angle: Math.PI / 2,
    };
  }

  // 4) Bottom-right arc: 0° → 90°
  if (s <= SEG_BR_ARC_END) {
    const t = (s - SEG_RIGHT_END) / ARC_LENGTH;
    const theta = t * (Math.PI / 2);
    return {
      s,
      x: X_RIGHT - CORNER_RADIUS + CORNER_RADIUS * Math.cos(theta),
      y: Y_BOTTOM - CORNER_RADIUS + CORNER_RADIUS * Math.sin(theta),
      angle: theta + Math.PI / 2,
    };
  }

  // 5) Bottom straight: right → left
  if (s <= SEG_BOTTOM_END) {
    return {
      s,
      x: X_RIGHT - CORNER_RADIUS - (s - SEG_BR_ARC_END),
      y: Y_BOTTOM,
      angle: Math.PI,
    };
  }

  // 6) Bottom-left arc: 90° → 180°
  if (s <= SEG_BL_ARC_END) {
    const t = (s - SEG_BOTTOM_END) / ARC_LENGTH;
    const theta = Math.PI / 2 + t * (Math.PI / 2);
    return {
      s,
      x: X_LEFT + CORNER_RADIUS + CORNER_RADIUS * Math.cos(theta),
      y: Y_BOTTOM - CORNER_RADIUS + CORNER_RADIUS * Math.sin(theta),
      angle: theta + Math.PI / 2,
    };
  }

  // 7) Left straight: bottom → top
  if (s <= SEG_LEFT_END) {
    return {
      s,
      x: X_LEFT,
      y: Y_BOTTOM - CORNER_RADIUS - (s - SEG_BL_ARC_END),
      angle: -Math.PI / 2,
    };
  }

  // 8) Top-left arc: 180° → 270° (ends at origin (320, 155))
  const t = (s - SEG_LEFT_END) / ARC_LENGTH;
  const theta = Math.PI + t * (Math.PI / 2);
  return {
    s,
    x: X_LEFT + CORNER_RADIUS + CORNER_RADIUS * Math.cos(theta),
    y: Y_TOP + CORNER_RADIUS + CORNER_RADIUS * Math.sin(theta),
    angle: theta + Math.PI / 2,
  };
}

/** Number of precomputed, evenly arc-length-spaced samples on the loop. */
export const TRACK_SAMPLE_COUNT = 600;

/** Precomputed arc-length parametrized samples (≥400 as required). */
export const TRACK_SAMPLES: readonly TrackPoint[] = Array.from(
  { length: TRACK_SAMPLE_COUNT },
  (_, i) => computeAnalyticPoint((i / TRACK_SAMPLE_COUNT) * TRACK_LENGTH),
);

/**
 * Sample the loop at arc-length `s` (clockwise, wrapped mod TRACK_LENGTH).
 * Interpolates between precomputed samples so positions stay continuous.
 */
export function sampleTrackAt(rawS: number): TrackPoint {
  const s = normalizeTrackS(rawS);
  const f = (s / TRACK_LENGTH) * TRACK_SAMPLE_COUNT;
  const whole = Math.floor(f);
  const i = ((whole % TRACK_SAMPLE_COUNT) + TRACK_SAMPLE_COUNT) % TRACK_SAMPLE_COUNT;
  const j = (i + 1) % TRACK_SAMPLE_COUNT;
  const t = f - whole;
  const a = TRACK_SAMPLES[i];
  const b = TRACK_SAMPLES[j];
  if (!a || !b) {
    return computeAnalyticPoint(s);
  }
  if (t === 0) {
    return { s, x: a.x, y: a.y, angle: a.angle };
  }
  return {
    s,
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    angle: a.angle,
  };
}

/** Euclidean distance from a world point to a station center. */
export function distanceToStation(x: number, y: number, stationIndex: number): number {
  const count = STATIONS.length;
  const station = STATIONS[((stationIndex % count) + count) % count];
  if (!station) return Number.POSITIVE_INFINITY;
  return Math.hypot(x - station.x, y - station.y);
}
