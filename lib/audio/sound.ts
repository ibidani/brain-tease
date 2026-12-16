import type { AudioCue, SoundPlayer } from './types';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  return sharedAudioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  durationSec: number,
  type: OscillatorType,
  gainPeak: number,
  delaySec = 0,
): void {
  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export const soundPlayer: SoundPlayer = {
  unlock() {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
  },
  play(cue: AudioCue) {
    const ctx = getAudioContext();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      switch (cue) {
        case 'click':
          playTone(ctx, 520, 0.06, 'sine', 0.08);
          break;
        case 'correct':
          playTone(ctx, 587.33, 0.12, 'triangle', 0.12, 0);
          playTone(ctx, 880, 0.18, 'triangle', 0.14, 0.08);
          break;
        case 'wrong':
          playTone(ctx, 220, 0.16, 'sawtooth', 0.09, 0);
          playTone(ctx, 180, 0.2, 'sawtooth', 0.08, 0.1);
          break;
        case 'miss':
          playTone(ctx, 260, 0.22, 'sine', 0.08, 0);
          break;
        case 'countdown':
          playTone(ctx, 660, 0.11, 'sine', 0.1);
          break;
        case 'finish':
          playTone(ctx, 523.25, 0.12, 'triangle', 0.12, 0);
          playTone(ctx, 659.25, 0.12, 'triangle', 0.12, 0.1);
          playTone(ctx, 783.99, 0.22, 'triangle', 0.14, 0.2);
          break;
      }
    } catch {
      // Never throw if audio playback is blocked or unsupported.
    }
  },
};
