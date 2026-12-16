'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type TextSizeToken = 'regular' | 'large' | 'xl';

export const TEXT_SIZE_SCALE: Record<TextSizeToken, number> = {
  regular: 1,
  large: 1.15,
  xl: 1.3,
};

export interface SettingsState {
  textSize: TextSizeToken;
  soundsOn: boolean;
  narrationOn: boolean;
  activeFeedback: boolean;
  fullscreen: boolean;
  setTextSize: (size: TextSizeToken) => void;
  setSoundsOn: (on: boolean) => void;
  setNarrationOn: (on: boolean) => void;
  setActiveFeedback: (on: boolean) => void;
  setFullscreen: (on: boolean) => void;
}

export const SETTINGS_STORAGE_KEY = 'braintese:settings';

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      textSize: 'regular',
      soundsOn: true,
      narrationOn: false,
      activeFeedback: true,
      fullscreen: false,
      setTextSize: (textSize) => set({ textSize }),
      setSoundsOn: (soundsOn) => set({ soundsOn }),
      setNarrationOn: (narrationOn) => set({ narrationOn }),
      setActiveFeedback: (activeFeedback) => set({ activeFeedback }),
      setFullscreen: (fullscreen) => set({ fullscreen }),
    }),
    {
      name: SETTINGS_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        textSize: state.textSize,
        soundsOn: state.soundsOn,
        narrationOn: state.narrationOn,
        activeFeedback: state.activeFeedback,
      }),
    },
  ),
);
