import type { TimeSignature, Hand } from '../../types';

export interface ParsedMidiNote {
  note: number;
  velocity: number;
  channel: number;
  startTicks: number;
  durationTicks: number;
  startTime: number;  // in ms
  duration: number;   // in ms
}

export interface ParsedMidiTrack {
  name: string;
  channel: number;
  notes: ParsedMidiNote[];
}

export interface ParsedMidi {
  name: string;
  duration: number;           // Total duration in ms
  durationTicks: number;
  ticksPerBeat: number;
  tempo: number;              // BPM
  timeSignature: TimeSignature;
  tracks: ParsedMidiTrack[];
}

export interface ChannelConfig {
  leftHandChannel: number;
  rightHandChannel: number;
}

export function getHandForChannel(channel: number, config: ChannelConfig): Hand {
  if (channel === config.leftHandChannel) return 'left';
  if (channel === config.rightHandChannel) return 'right';
  return 'both';
}
