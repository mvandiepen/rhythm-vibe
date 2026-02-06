/**
 * Keyboard to MIDI note mapping
 * 
 * Layout follows a standard piano pattern:
 * 
 *     2   3       5   
 *   S   D   G   H   J   L   ;       <- Black keys
 * Z   X   C   V   B   N   M   ,   .   /   Q   W   E   R   T   <- White keys
 * C3  D3  E3  F3  G3  A3  B3  C4  D4  E4  F4  G4  A4  B4  C5
 */

// Map keyboard key to MIDI note number
export const KEYBOARD_TO_MIDI: Record<string, number> = {
  // White keys - bottom row (lower octave)
  'z': 48,  // C3
  'x': 50,  // D3
  'c': 52,  // E3
  'v': 53,  // F3
  'b': 55,  // G3
  'n': 57,  // A3
  'm': 59,  // B3
  ',': 60,  // C4 (middle C)
  '.': 62,  // D4
  '/': 64,  // E4
  
  // White keys - Q row (upper octave)
  'q': 65,  // F4
  'w': 67,  // G4
  'e': 69,  // A4
  'r': 71,  // B4
  't': 72,  // C5
  
  // Black keys - home row
  's': 49,  // C#3
  'd': 51,  // D#3
  'g': 54,  // F#3
  'h': 56,  // G#3
  'j': 58,  // A#3
  'l': 61,  // C#4
  ';': 63,  // D#4
  
  // Black keys - number row
  '2': 66,  // F#4
  '3': 68,  // G#4
  '5': 70,  // A#4
};

// Reverse mapping: MIDI note to keyboard key
export const MIDI_TO_KEYBOARD: Record<number, string> = Object.fromEntries(
  Object.entries(KEYBOARD_TO_MIDI).map(([key, note]) => [note, key])
);
