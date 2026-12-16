import type { AudioCue } from '@/lib/engine/types';

export type { AudioCue };

export interface SoundPlayer {
  play(cue: AudioCue): void;
  unlock(): void;
}

export interface NarrationController {
  speak(text: string): void;
  cancel(): void;
}
