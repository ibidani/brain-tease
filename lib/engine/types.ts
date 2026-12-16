export type Level = 'basic' | 'advanced' | 'difficult';

export type StageId =
  | 'missing-piece'
  | 'rolling'
  | 'lost-in-space'
  | 'swim-with-the-flow'
  | 'frequent-passenger';

export type TrainingPhase =
  | 'overview'
  | 'stage-intro'
  | 'tutorial'
  | 'countdown'
  | 'practice'
  | 'stage-summary'
  | 'video'
  | 'overview-between'
  | 'final-overview';

export type AudioCue = 'click' | 'correct' | 'wrong' | 'miss' | 'countdown' | 'finish';

export interface StageResult {
  score: number; // 0..100, round2
  avgResponseMs: number | null;
  correct: number;
  wrong: number;
  miss: number;
}

export interface EngineContext<P> {
  params: P;
  mode: 'tutorial' | 'practice';
  seed: number;
  durationMs: number; // 35_000 | 40_000 | 45_000
}

export interface EngineSummary {
  score: number;
  avgResponseMs: number | null;
  correct: number;
  wrong: number;
  miss: number;
  tutorialComplete: boolean;
}

export interface EngineHudState {
  guidanceText: string; // shown in the single GuidanceBar
  hearts: number | null; // null for G1/G2/G4; 0..2 for G3; 0..3 for G5
  maxHearts: number | null;
  streak: number;
  isStageClockActive: boolean; // true in practice G1-G4; true ONLY when game.phase === 'bus' for G5; false in tutorial
  lastCue: { seq: number; cue: AudioCue } | null;
}

export interface GameEngine<S, Input, P> {
  init(ctx: EngineContext<P>): S;
  tick(state: S, dtMs: number): S;
  input(state: S, action: Input): S;
  getSummary(state: S): EngineSummary;
  getHudState(state: S): EngineHudState;
  getTestSnapshot?(state: S): Record<string, unknown>;
}

export interface GameStageProps<S, Input, P> {
  state: S;
  params: P;
  mode: 'tutorial' | 'practice';
  isPaused: boolean;
  activeFeedback: boolean;
  reducedMotion: boolean;
  dispatch: (action: Input) => void;
}
