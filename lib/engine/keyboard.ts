import { useEffect } from 'react';

export interface KeyboardDispatchOptions {
  enabled: boolean;
  canPause: boolean;
  isPaused: boolean;
  onTogglePause: () => void;
  onGameKeyDown?: (event: KeyboardEvent) => void;
}

const INTERACTIVE_TAGS = new Set(['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA']);

/**
 * Returns true if focus is currently on an interactive HUD/modal button or control
 * where Space/Enter should trigger that control rather than gameplay.
 */
export function isInteractiveElementFocused(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (INTERACTIVE_TAGS.has(target.tagName)) return true;
  if (target.getAttribute('role') === 'button' || target.isContentEditable) return true;
  return Boolean(target.closest('[data-hud-control="true"], [role="dialog"]'));
}

/**
 * Single keyboard dispatcher for training screens.
 * - Ignores `event.repeat`.
 * - Pause via Escape or `event.code === 'KeyP'` (Hebrew-layout safe).
 * - Never intercepts Space/Enter when an interactive HUD/modal element has focus.
 */
export function useTrainingKeyboard({
  enabled,
  canPause,
  isPaused,
  onTogglePause,
  onGameKeyDown,
}: KeyboardDispatchOptions): void {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;

      // Pause toggle via Escape or physical KeyP (works in Hebrew keyboard layout)
      if (canPause && (event.key === 'Escape' || event.code === 'KeyP')) {
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        event.preventDefault();
        onTogglePause();
        return;
      }

      if (isPaused || !onGameKeyDown) return;

      if (
        (event.code === 'Space' || event.key === ' ' || event.key === 'Enter') &&
        isInteractiveElementFocused(event.target)
      ) {
        return;
      }

      onGameKeyDown(event);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, canPause, isPaused, onTogglePause, onGameKeyDown]);
}
