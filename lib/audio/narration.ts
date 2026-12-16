import type { NarrationController } from './types';

export const narrationController: NarrationController = {
  speak(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (typeof SpeechSynthesisUtterance === 'undefined') return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(trimmed);
      utterance.lang = 'he-IL';
      window.speechSynthesis.speak(utterance);
    } catch {
      // Swallow speech synthesis errors on restricted environments.
    }
  },
  cancel() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Swallow speech synthesis errors.
    }
  },
};
