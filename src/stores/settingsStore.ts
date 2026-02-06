import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppSettings, AudioSettings, VisualSettings, MidiSettings, TimingSettings } from '../types';

const defaultSettings: AppSettings = {
  audio: {
    masterVolume: 0.8,
    metronomeVolume: 0.6,
    feedbackVolume: 0.5,
    metronomeSound: 'click',
    countInBeats: 4,
    playExpectedNotes: false,
  },
  visual: {
    noteSpeed: 0.3,
    showVelocity: true,
    showHands: true,
    hitZoneSize: 50,
    showTimingFeedback: true,
  },
  midi: {
    selectedDeviceId: null,
    leftHandChannel: 0,
    rightHandChannel: 1,
    noteSplitPoint: 60, // Middle C
  },
  timing: {
    perfectWindow: 20,
    greatWindow: 50,
    goodWindow: 100,
  },
};

interface SettingsState {
  settings: AppSettings;
  
  // Actions
  updateAudioSettings: (settings: Partial<AudioSettings>) => void;
  updateVisualSettings: (settings: Partial<VisualSettings>) => void;
  updateMidiSettings: (settings: Partial<MidiSettings>) => void;
  updateTimingSettings: (settings: Partial<TimingSettings>) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: defaultSettings,

      updateAudioSettings: (audio) =>
        set((state) => ({
          settings: {
            ...state.settings,
            audio: { ...state.settings.audio, ...audio },
          },
        })),

      updateVisualSettings: (visual) =>
        set((state) => ({
          settings: {
            ...state.settings,
            visual: { ...state.settings.visual, ...visual },
          },
        })),

      updateMidiSettings: (midi) =>
        set((state) => ({
          settings: {
            ...state.settings,
            midi: { ...state.settings.midi, ...midi },
          },
        })),

      updateTimingSettings: (timing) =>
        set((state) => ({
          settings: {
            ...state.settings,
            timing: { ...state.settings.timing, ...timing },
          },
        })),

      resetSettings: () => set({ settings: defaultSettings }),
    }),
    {
      name: 'rhythm-trainer-settings',
    }
  )
);
