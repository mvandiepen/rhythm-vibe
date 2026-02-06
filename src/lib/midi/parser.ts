import { Midi } from '@tonejs/midi';
import type { ParsedMidi, ParsedMidiNote, ParsedMidiTrack, ChannelConfig } from './types';
import type { Exercise, ExerciseNote, ExerciseCategory, Difficulty, TimeSignature } from '../../types';
import { getHandForChannel } from './types';

/**
 * Parse a MIDI file from an ArrayBuffer
 */
export function parseMidiFile(buffer: ArrayBuffer): ParsedMidi {
  const midi = new Midi(buffer);
  
  // Get tempo (default to 120 BPM if not specified)
  const tempo = midi.header.tempos.length > 0 
    ? Math.round(midi.header.tempos[0].bpm)
    : 120;
  
  // Get time signature (default to 4/4)
  const timeSignature: TimeSignature = midi.header.timeSignatures.length > 0
    ? {
        numerator: midi.header.timeSignatures[0].timeSignature[0],
        denominator: midi.header.timeSignatures[0].timeSignature[1],
      }
    : { numerator: 4, denominator: 4 };
  
  // Parse tracks
  const tracks: ParsedMidiTrack[] = midi.tracks
    .filter(track => track.notes.length > 0)
    .map((track, index) => {
      const notes: ParsedMidiNote[] = track.notes.map(note => ({
        note: note.midi,
        velocity: Math.round(note.velocity * 127),
        channel: track.channel ?? index,
        startTicks: note.ticks,
        durationTicks: note.durationTicks,
        startTime: note.time * 1000, // Convert to ms
        duration: note.duration * 1000, // Convert to ms
      }));
      
      return {
        name: track.name || `Track ${index + 1}`,
        channel: track.channel ?? index,
        notes,
      };
    });
  
  return {
    name: midi.name || 'Untitled',
    duration: midi.duration * 1000,
    durationTicks: midi.durationTicks,
    ticksPerBeat: midi.header.ppq,
    tempo,
    timeSignature,
    tracks,
  };
}

/**
 * Convert parsed MIDI to an Exercise
 */
export function midiToExercise(
  parsedMidi: ParsedMidi,
  options: {
    id: string;
    name?: string;
    description?: string;
    category?: ExerciseCategory;
    difficulty?: Difficulty;
    channelConfig?: ChannelConfig;
    midiData?: ArrayBuffer;
  }
): Exercise {
  const channelConfig: ChannelConfig = options.channelConfig ?? {
    leftHandChannel: 0,
    rightHandChannel: 1,
  };
  
  // Flatten all tracks into notes with hand assignments
  const notes: ExerciseNote[] = parsedMidi.tracks
    .flatMap(track => 
      track.notes.map(note => ({
        note: note.note,
        velocity: note.velocity,
        channel: note.channel,
        startTime: note.startTime,
        duration: note.duration,
        hand: getHandForChannel(note.channel, channelConfig),
      }))
    )
    .sort((a, b) => a.startTime - b.startTime);
  
  // Determine difficulty based on note density and complexity
  const difficulty = options.difficulty ?? estimateDifficulty(notes, parsedMidi);
  
  return {
    id: options.id,
    name: options.name ?? parsedMidi.name,
    description: options.description ?? `${notes.length} notes at ${parsedMidi.tempo} BPM`,
    category: options.category ?? 'custom',
    difficulty,
    tempo: parsedMidi.tempo,
    timeSignature: parsedMidi.timeSignature,
    duration: parsedMidi.duration,
    notes,
    leftHandChannel: channelConfig.leftHandChannel,
    rightHandChannel: channelConfig.rightHandChannel,
    midiData: options.midiData,
    isBuiltIn: false,
    createdAt: Date.now(),
  };
}

/**
 * Estimate difficulty based on note patterns
 */
function estimateDifficulty(notes: ExerciseNote[], midi: ParsedMidi): Difficulty {
  const notesPerSecond = notes.length / (midi.duration / 1000);
  const uniqueChannels = new Set(notes.map(n => n.channel)).size;
  const hasPolyrhythm = uniqueChannels > 1;
  
  // Simple heuristic
  if (notesPerSecond > 8 || (hasPolyrhythm && notesPerSecond > 4)) {
    return 'expert';
  } else if (notesPerSecond > 4 || hasPolyrhythm) {
    return 'advanced';
  } else if (notesPerSecond > 2) {
    return 'intermediate';
  }
  return 'beginner';
}

/**
 * Load a MIDI file from a File object
 */
export async function loadMidiFromFile(file: File): Promise<{ parsed: ParsedMidi; buffer: ArrayBuffer }> {
  const buffer = await file.arrayBuffer();
  const parsed = parseMidiFile(buffer);
  return { parsed, buffer };
}

/**
 * Generate a unique ID for an exercise
 */
export function generateExerciseId(): string {
  return `exercise-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
