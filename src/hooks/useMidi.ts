import { useEffect, useCallback, useRef } from 'react';
import { useMidiStore } from '../stores/midiStore';
import { KEYBOARD_TO_MIDI } from '../lib/keyboard';
import type { MidiDevice, MidiNoteEvent } from '../types';

interface UseMidiOptions {
  onNoteOn?: (event: MidiNoteEvent) => void;
  onNoteOff?: (event: MidiNoteEvent) => void;
}

export function useMidi(options: UseMidiOptions = {}) {
  const {
    isSupported,
    isConnected,
    error,
    devices,
    selectedDeviceId,
    activeNotes,
    setSupported,
    setConnected,
    setError,
    setDevices,
    selectDevice,
    addNoteEvent,
    setActiveNote,
    clearNoteEvents,
  } = useMidiStore();

  const midiAccessRef = useRef<MIDIAccess | null>(null);
  const selectedInputRef = useRef<MIDIInput | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  // Track pressed keyboard keys to prevent key repeat
  const pressedKeysRef = useRef<Set<string>>(new Set());

  // Initialize Web MIDI
  useEffect(() => {
    if (!navigator.requestMIDIAccess) {
      setSupported(false);
      setError('Web MIDI API is not supported in this browser');
      return;
    }

    setSupported(true);

    navigator.requestMIDIAccess({ sysex: false })
      .then((access) => {
        midiAccessRef.current = access;
        setConnected(true);
        updateDevices(access);

        // Listen for device changes
        access.onstatechange = () => {
          updateDevices(access);
        };
      })
      .catch((err) => {
        setError(`Failed to access MIDI devices: ${err.message}`);
      });

    return () => {
      if (selectedInputRef.current) {
        selectedInputRef.current.onmidimessage = null;
      }
    };
  }, []);

  // Update device list
  const updateDevices = useCallback((access: MIDIAccess) => {
    const inputDevices: MidiDevice[] = [];
    
    access.inputs.forEach((input) => {
      inputDevices.push({
        id: input.id,
        name: input.name || 'Unknown Device',
        manufacturer: input.manufacturer || 'Unknown',
        state: input.state as 'connected' | 'disconnected',
        type: 'input',
      });
    });

    setDevices(inputDevices);

    // Auto-select first device if none selected
    const store = useMidiStore.getState();
    if (!store.selectedDeviceId && inputDevices.length > 0) {
      selectDevice(inputDevices[0].id);
    }
  }, [setDevices, selectDevice]);

  // Handle device selection
  useEffect(() => {
    if (!midiAccessRef.current || !selectedDeviceId) return;

    // Disconnect from previous device
    if (selectedInputRef.current) {
      selectedInputRef.current.onmidimessage = null;
    }

    // Connect to new device
    const input = midiAccessRef.current.inputs.get(selectedDeviceId);
    if (input) {
      selectedInputRef.current = input;
      input.onmidimessage = handleMidiMessage;
    }
  }, [selectedDeviceId]);

  // Handle incoming MIDI messages
  const handleMidiMessage = useCallback((event: MIDIMessageEvent) => {
    const [status, note, velocity] = event.data || [];
    if (status === undefined || note === undefined) return;

    const channel = status & 0x0f;
    const messageType = status & 0xf0;
    const receivedAt = performance.now();

    // Note On (0x90) with velocity > 0
    if (messageType === 0x90 && velocity > 0) {
      const noteEvent: MidiNoteEvent = {
        type: 'noteOn',
        note,
        velocity,
        channel,
        timestamp: event.timeStamp,
        receivedAt,
      };
      
      addNoteEvent(noteEvent);
      setActiveNote(note, noteEvent);
      optionsRef.current.onNoteOn?.(noteEvent);
    }
    // Note Off (0x80) or Note On with velocity 0
    else if (messageType === 0x80 || (messageType === 0x90 && velocity === 0)) {
      const noteEvent: MidiNoteEvent = {
        type: 'noteOff',
        note,
        velocity: 0,
        channel,
        timestamp: event.timeStamp,
        receivedAt,
      };
      
      addNoteEvent(noteEvent);
      setActiveNote(note, null);
      optionsRef.current.onNoteOff?.(noteEvent);
    }
  }, [addNoteEvent, setActiveNote]);

  // Refresh device list
  const refreshDevices = useCallback(() => {
    if (midiAccessRef.current) {
      updateDevices(midiAccessRef.current);
    }
  }, [updateDevices]);

  // Computer keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input field
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target instanceof HTMLElement && e.target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      const midiNote = KEYBOARD_TO_MIDI[key];

      // Ignore keys that aren't mapped or are already pressed (key repeat)
      if (midiNote === undefined) return;
      if (pressedKeysRef.current.has(key)) return;

      // Prevent default for mapped keys (e.g., prevent '/' from opening search)
      e.preventDefault();

      pressedKeysRef.current.add(key);

      const now = performance.now();
      const noteEvent: MidiNoteEvent = {
        type: 'noteOn',
        note: midiNote,
        velocity: 100, // Default velocity for keyboard input
        channel: 0,
        timestamp: now,
        receivedAt: now,
      };

      addNoteEvent(noteEvent);
      setActiveNote(midiNote, noteEvent);
      optionsRef.current.onNoteOn?.(noteEvent);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const midiNote = KEYBOARD_TO_MIDI[key];

      if (midiNote === undefined) return;

      pressedKeysRef.current.delete(key);

      const now = performance.now();
      const noteEvent: MidiNoteEvent = {
        type: 'noteOff',
        note: midiNote,
        velocity: 0,
        channel: 0,
        timestamp: now,
        receivedAt: now,
      };

      addNoteEvent(noteEvent);
      setActiveNote(midiNote, null);
      optionsRef.current.onNoteOff?.(noteEvent);
    };

    // Handle window blur - release all keys when window loses focus
    const handleBlur = () => {
      const now = performance.now();
      pressedKeysRef.current.forEach((key) => {
        const midiNote = KEYBOARD_TO_MIDI[key];
        if (midiNote !== undefined) {
          const noteEvent: MidiNoteEvent = {
            type: 'noteOff',
            note: midiNote,
            velocity: 0,
            channel: 0,
            timestamp: now,
            receivedAt: now,
          };
          addNoteEvent(noteEvent);
          setActiveNote(midiNote, null);
          optionsRef.current.onNoteOff?.(noteEvent);
        }
      });
      pressedKeysRef.current.clear();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [addNoteEvent, setActiveNote]);

  return {
    isSupported,
    isConnected,
    error,
    devices,
    selectedDeviceId,
    activeNotes,
    selectDevice,
    refreshDevices,
    clearNoteEvents,
  };
}
