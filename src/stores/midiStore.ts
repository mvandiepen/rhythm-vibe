import { create } from 'zustand';
import type { MidiDevice, MidiNoteEvent } from '../types';

interface MidiState {
  // Connection state
  isSupported: boolean;
  isConnected: boolean;
  error: string | null;
  
  // Devices
  devices: MidiDevice[];
  selectedDeviceId: string | null;
  
  // Current notes being held
  activeNotes: Map<number, MidiNoteEvent>;
  
  // Event history (for the current session)
  noteEvents: MidiNoteEvent[];
  
  // Actions
  setSupported: (supported: boolean) => void;
  setConnected: (connected: boolean) => void;
  setError: (error: string | null) => void;
  setDevices: (devices: MidiDevice[]) => void;
  selectDevice: (deviceId: string | null) => void;
  addNoteEvent: (event: MidiNoteEvent) => void;
  setActiveNote: (note: number, event: MidiNoteEvent | null) => void;
  clearNoteEvents: () => void;
  reset: () => void;
}

export const useMidiStore = create<MidiState>((set, get) => ({
  // Initial state
  isSupported: false,
  isConnected: false,
  error: null,
  devices: [],
  selectedDeviceId: null,
  activeNotes: new Map(),
  noteEvents: [],

  // Actions
  setSupported: (supported) => set({ isSupported: supported }),
  
  setConnected: (connected) => set({ isConnected: connected }),
  
  setError: (error) => set({ error }),
  
  setDevices: (devices) => set({ devices }),
  
  selectDevice: (deviceId) => set({ selectedDeviceId: deviceId }),
  
  addNoteEvent: (event) => set((state) => ({
    noteEvents: [...state.noteEvents, event],
  })),
  
  setActiveNote: (note, event) => set((state) => {
    const newActiveNotes = new Map(state.activeNotes);
    if (event) {
      newActiveNotes.set(note, event);
    } else {
      newActiveNotes.delete(note);
    }
    return { activeNotes: newActiveNotes };
  }),
  
  clearNoteEvents: () => set({ noteEvents: [], activeNotes: new Map() }),
  
  reset: () => set({
    isConnected: false,
    error: null,
    devices: [],
    selectedDeviceId: null,
    activeNotes: new Map(),
    noteEvents: [],
  }),
}));
