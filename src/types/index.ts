// ============================================================================
// MIDI Types
// ============================================================================

export interface MidiDevice {
  id: string;
  name: string;
  manufacturer: string;
  state: 'connected' | 'disconnected';
  type: 'input' | 'output';
}

export interface MidiNote {
  note: number;        // MIDI note number (0-127)
  velocity: number;    // Velocity (0-127)
  channel: number;     // MIDI channel (0-15)
  timestamp: number;   // Time in ms from start
  duration?: number;   // Duration in ms (for note off)
}

export interface MidiNoteEvent extends MidiNote {
  type: 'noteOn' | 'noteOff';
  receivedAt: number;  // performance.now() timestamp
}

// ============================================================================
// Exercise Types
// ============================================================================

export type Hand = 'left' | 'right' | 'both';

export type ExerciseCategory = 
  | 'basic-rhythms'
  | 'syncopation'
  | 'polyrhythms'
  | 'hand-independence'
  | 'mixed-meters'
  | 'custom';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface TimeSignature {
  numerator: number;   // Beats per measure
  denominator: number; // Note value that gets one beat
}

export interface ExerciseNote {
  note: number;
  velocity: number;
  channel: number;
  startTime: number;   // Time in ms from start
  duration: number;    // Duration in ms
  hand: Hand;          // Which hand should play this
}

export interface Exercise {
  id: string;
  name: string;
  description: string;
  category: ExerciseCategory;
  difficulty: Difficulty;
  tempo: number;                    // BPM
  timeSignature: TimeSignature;
  duration: number;                 // Total duration in ms
  notes: ExerciseNote[];
  leftHandChannel: number;          // MIDI channel for left hand
  rightHandChannel: number;         // MIDI channel for right hand
  midiData?: ArrayBuffer;           // Original MIDI file data
  isBuiltIn: boolean;
  createdAt: number;
}

export interface ExerciseMetadata {
  id: string;
  name: string;
  description: string;
  category: ExerciseCategory;
  difficulty: Difficulty;
  tempo: number;
  timeSignature: TimeSignature;
  duration: number;
  noteCount: number;
  isBuiltIn: boolean;
}

// ============================================================================
// Performance Types
// ============================================================================

export type HitQuality = 'perfect' | 'great' | 'good' | 'miss';

export interface NoteHit {
  expectedNote: ExerciseNote;
  playedNote?: MidiNoteEvent;
  timingOffset: number;    // ms difference (negative = early, positive = late)
  quality: HitQuality;
  noteAccurate: boolean;   // Was the correct note played?
  velocityDiff: number;    // Difference from expected velocity
}

export interface PerformanceMetrics {
  // Timing
  averageTimingOffset: number;
  timingStdDev: number;
  perfectHits: number;
  greatHits: number;
  goodHits: number;
  misses: number;
  
  // Accuracy
  totalNotes: number;
  correctNotes: number;
  wrongNotes: number;
  noteAccuracy: number;    // Percentage
  
  // Velocity
  averageVelocity: number;
  velocityConsistency: number;  // 0-100, higher is more consistent
  
  // Streaks
  currentStreak: number;
  longestStreak: number;
  
  // Overall
  overallScore: number;    // 0-100
}

export interface ExerciseResult {
  id: string;
  exerciseId: string;
  completedAt: number;
  tempo: number;           // Tempo used for this attempt
  metrics: PerformanceMetrics;
  noteHits: NoteHit[];
  duration: number;        // Actual time taken
}

// ============================================================================
// Session Types
// ============================================================================

export type SessionState = 
  | 'idle'
  | 'countdown'
  | 'playing'
  | 'paused'
  | 'completed';

export interface PracticeSession {
  exerciseId: string;
  state: SessionState;
  startTime: number;
  currentTime: number;
  tempo: number;
  countdownBeats: number;
  noteHits: NoteHit[];
  currentStreak: number;
  longestStreak: number;
}

// ============================================================================
// Settings Types
// ============================================================================

export interface AudioSettings {
  masterVolume: number;        // 0-1
  metronomeVolume: number;     // 0-1
  feedbackVolume: number;      // 0-1
  metronomeSound: 'click' | 'woodblock' | 'beep';
  countInBeats: number;        // Number of count-in beats
  playExpectedNotes: boolean;  // Play the expected notes as audio
}

export interface VisualSettings {
  noteSpeed: number;           // Pixels per ms
  showVelocity: boolean;
  showHands: boolean;          // Color code by hand
  hitZoneSize: number;         // Size of the hit zone in pixels
  showTimingFeedback: boolean; // Show early/late indicators
}

export interface MidiSettings {
  selectedDeviceId: string | null;
  leftHandChannel: number;     // Default channel for left hand
  rightHandChannel: number;    // Default channel for right hand
  noteSplitPoint: number;      // MIDI note number for hand split (fallback)
}

export interface TimingSettings {
  perfectWindow: number;       // ms (default: 20)
  greatWindow: number;         // ms (default: 50)
  goodWindow: number;          // ms (default: 100)
}

export interface AppSettings {
  audio: AudioSettings;
  visual: VisualSettings;
  midi: MidiSettings;
  timing: TimingSettings;
}

// ============================================================================
// History Types
// ============================================================================

export interface ExerciseHistory {
  exerciseId: string;
  attempts: ExerciseResult[];
  bestScore: number;
  averageScore: number;
  totalPracticeTime: number;
  lastPlayedAt: number;
}

export interface ProgressStats {
  totalExercisesPlayed: number;
  totalPracticeTime: number;
  averageScore: number;
  bestStreak: number;
  exercisesByCategory: Record<ExerciseCategory, number>;
  recentSessions: ExerciseResult[];
}

// ============================================================================
// UI Types
// ============================================================================

export type View = 'home' | 'exercises' | 'practice' | 'results' | 'progress' | 'settings';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}
