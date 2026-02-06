import type { Exercise, ExerciseNote, ExerciseCategory, Difficulty, TimeSignature, Hand } from '../../types';

interface ExerciseTemplate {
  name: string;
  description: string;
  category: ExerciseCategory;
  difficulty: Difficulty;
  tempo: number;
  timeSignature: TimeSignature;
  measures: number;
  generator: (params: GeneratorParams) => ExerciseNote[];
}

interface GeneratorParams {
  tempo: number;
  timeSignature: TimeSignature;
  measures: number;
  msPerBeat: number;
  msPerMeasure: number;
  totalDuration: number;
}

// Helper to create a note
function note(
  midiNote: number,
  startTime: number,
  duration: number,
  hand: Hand,
  velocity = 100
): ExerciseNote {
  return {
    note: midiNote,
    velocity,
    channel: hand === 'left' ? 0 : 1,
    startTime,
    duration,
    hand,
  };
}

// Common MIDI note values
const C4 = 60;  // Middle C
const D4 = 62;
const E4 = 64;
const F4 = 65;
const G4 = 67;
const A4 = 69;
const B4 = 71;
const C5 = 72;

// Left hand (bass)
const C3 = 48;
const E3 = 52;
const G3 = 55;


// ============================================================================
// Exercise Templates
// ============================================================================

const exerciseTemplates: ExerciseTemplate[] = [
  // Basic Rhythms
  {
    name: 'Quarter Notes',
    description: 'Practice steady quarter notes with alternating hands',
    category: 'basic-rhythms',
    difficulty: 'beginner',
    tempo: 80,
    timeSignature: { numerator: 4, denominator: 4 },
    measures: 4,
    generator: (params) => {
      const notes: ExerciseNote[] = [];
      const beatsTotal = params.measures * params.timeSignature.numerator;
      
      for (let i = 0; i < beatsTotal; i++) {
        const time = i * params.msPerBeat;
        const hand: Hand = i % 2 === 0 ? 'right' : 'left';
        const midiNote = hand === 'right' ? C4 : C3;
        notes.push(note(midiNote, time, params.msPerBeat * 0.9, hand));
      }
      
      return notes;
    },
  },
  {
    name: 'Eighth Notes',
    description: 'Twice as fast - eighth notes with alternating hands',
    category: 'basic-rhythms',
    difficulty: 'beginner',
    tempo: 80,
    timeSignature: { numerator: 4, denominator: 4 },
    measures: 4,
    generator: (params) => {
      const notes: ExerciseNote[] = [];
      const eighthsTotal = params.measures * params.timeSignature.numerator * 2;
      const msPerEighth = params.msPerBeat / 2;
      
      for (let i = 0; i < eighthsTotal; i++) {
        const time = i * msPerEighth;
        const hand: Hand = i % 2 === 0 ? 'right' : 'left';
        const midiNote = hand === 'right' ? C4 : C3;
        notes.push(note(midiNote, time, msPerEighth * 0.8, hand));
      }
      
      return notes;
    },
  },
  {
    name: 'Sixteenth Notes',
    description: 'Fast sixteenth notes - right hand only',
    category: 'basic-rhythms',
    difficulty: 'intermediate',
    tempo: 70,
    timeSignature: { numerator: 4, denominator: 4 },
    measures: 4,
    generator: (params) => {
      const notes: ExerciseNote[] = [];
      const sixteenthsTotal = params.measures * params.timeSignature.numerator * 4;
      const msPerSixteenth = params.msPerBeat / 4;
      
      for (let i = 0; i < sixteenthsTotal; i++) {
        const time = i * msPerSixteenth;
        notes.push(note(C4, time, msPerSixteenth * 0.7, 'right'));
      }
      
      return notes;
    },
  },
  
  // Syncopation
  {
    name: 'Off-Beat Accents',
    description: 'Practice hitting notes on the "and" of each beat',
    category: 'syncopation',
    difficulty: 'intermediate',
    tempo: 90,
    timeSignature: { numerator: 4, denominator: 4 },
    measures: 4,
    generator: (params) => {
      const notes: ExerciseNote[] = [];
      const beatsTotal = params.measures * params.timeSignature.numerator;
      const halfBeat = params.msPerBeat / 2;
      
      for (let i = 0; i < beatsTotal; i++) {
        // Off-beat (the "and")
        const time = i * params.msPerBeat + halfBeat;
        notes.push(note(C4, time, halfBeat * 0.8, 'right'));
      }
      
      return notes;
    },
  },
  {
    name: 'Syncopated Pattern',
    description: 'Classic syncopated rhythm pattern',
    category: 'syncopation',
    difficulty: 'intermediate',
    tempo: 85,
    timeSignature: { numerator: 4, denominator: 4 },
    measures: 4,
    generator: (params) => {
      const notes: ExerciseNote[] = [];
      const halfBeat = params.msPerBeat / 2;
      
      for (let measure = 0; measure < params.measures; measure++) {
        const measureStart = measure * params.msPerMeasure;
        
        // Pattern: 1 - and-of-2 - 4
        notes.push(note(C4, measureStart, params.msPerBeat * 0.9, 'right')); // Beat 1
        notes.push(note(E4, measureStart + params.msPerBeat * 1.5, halfBeat * 0.8, 'right')); // And of 2
        notes.push(note(G4, measureStart + params.msPerBeat * 3, params.msPerBeat * 0.9, 'right')); // Beat 4
      }
      
      return notes;
    },
  },
  
  // Polyrhythms
  {
    name: '2 against 3 (2:3)',
    description: 'Left hand plays 2 notes while right hand plays 3',
    category: 'polyrhythms',
    difficulty: 'advanced',
    tempo: 60,
    timeSignature: { numerator: 3, denominator: 4 },
    measures: 4,
    generator: (params) => {
      const notes: ExerciseNote[] = [];
      const measureDuration = params.msPerMeasure;
      
      for (let measure = 0; measure < params.measures; measure++) {
        const measureStart = measure * measureDuration;
        
        // Right hand: 3 equal notes per measure
        for (let i = 0; i < 3; i++) {
          notes.push(note(C4, measureStart + i * (measureDuration / 3), (measureDuration / 3) * 0.8, 'right'));
        }
        
        // Left hand: 2 equal notes per measure
        for (let i = 0; i < 2; i++) {
          notes.push(note(C3, measureStart + i * (measureDuration / 2), (measureDuration / 2) * 0.8, 'left'));
        }
      }
      
      return notes;
    },
  },
  {
    name: '3 against 4 (3:4)',
    description: 'Left hand plays 3 notes while right hand plays 4',
    category: 'polyrhythms',
    difficulty: 'expert',
    tempo: 60,
    timeSignature: { numerator: 4, denominator: 4 },
    measures: 4,
    generator: (params) => {
      const notes: ExerciseNote[] = [];
      const measureDuration = params.msPerMeasure;
      
      for (let measure = 0; measure < params.measures; measure++) {
        const measureStart = measure * measureDuration;
        
        // Right hand: 4 equal notes per measure (quarter notes)
        for (let i = 0; i < 4; i++) {
          notes.push(note(C4, measureStart + i * (measureDuration / 4), (measureDuration / 4) * 0.8, 'right'));
        }
        
        // Left hand: 3 equal notes per measure (triplets)
        for (let i = 0; i < 3; i++) {
          notes.push(note(C3, measureStart + i * (measureDuration / 3), (measureDuration / 3) * 0.8, 'left'));
        }
      }
      
      return notes;
    },
  },
  {
    name: '4 against 5 (4:5)',
    description: 'Advanced polyrhythm: 4 notes against 5 notes',
    category: 'polyrhythms',
    difficulty: 'expert',
    tempo: 50,
    timeSignature: { numerator: 4, denominator: 4 },
    measures: 4,
    generator: (params) => {
      const notes: ExerciseNote[] = [];
      const measureDuration = params.msPerMeasure;
      
      for (let measure = 0; measure < params.measures; measure++) {
        const measureStart = measure * measureDuration;
        
        // Right hand: 5 equal notes per measure
        for (let i = 0; i < 5; i++) {
          notes.push(note(C4, measureStart + i * (measureDuration / 5), (measureDuration / 5) * 0.8, 'right'));
        }
        
        // Left hand: 4 equal notes per measure
        for (let i = 0; i < 4; i++) {
          notes.push(note(C3, measureStart + i * (measureDuration / 4), (measureDuration / 4) * 0.8, 'left'));
        }
      }
      
      return notes;
    },
  },
  
  // Hand Independence
  {
    name: 'Steady Bass, Moving Melody',
    description: 'Left hand holds steady while right hand plays a pattern',
    category: 'hand-independence',
    difficulty: 'intermediate',
    tempo: 80,
    timeSignature: { numerator: 4, denominator: 4 },
    measures: 4,
    generator: (params) => {
      const notes: ExerciseNote[] = [];
      
      for (let measure = 0; measure < params.measures; measure++) {
        const measureStart = measure * params.msPerMeasure;
        
        // Left hand: whole note on beat 1
        notes.push(note(C3, measureStart, params.msPerMeasure * 0.9, 'left'));
        
        // Right hand: quarter notes
        notes.push(note(C4, measureStart, params.msPerBeat * 0.9, 'right'));
        notes.push(note(E4, measureStart + params.msPerBeat, params.msPerBeat * 0.9, 'right'));
        notes.push(note(G4, measureStart + params.msPerBeat * 2, params.msPerBeat * 0.9, 'right'));
        notes.push(note(C5, measureStart + params.msPerBeat * 3, params.msPerBeat * 0.9, 'right'));
      }
      
      return notes;
    },
  },
  {
    name: 'Alternating Hands',
    description: 'Quick alternation between left and right hands',
    category: 'hand-independence',
    difficulty: 'intermediate',
    tempo: 100,
    timeSignature: { numerator: 4, denominator: 4 },
    measures: 4,
    generator: (params) => {
      const notes: ExerciseNote[] = [];
      const eighthDuration = params.msPerBeat / 2;
      
      for (let measure = 0; measure < params.measures; measure++) {
        for (let beat = 0; beat < 4; beat++) {
          const beatStart = measure * params.msPerMeasure + beat * params.msPerBeat;
          
          // Eighth notes alternating hands
          notes.push(note(C4, beatStart, eighthDuration * 0.8, 'right'));
          notes.push(note(C3, beatStart + eighthDuration, eighthDuration * 0.8, 'left'));
        }
      }
      
      return notes;
    },
  },
  {
    name: 'Different Rhythms Per Hand',
    description: 'Right hand plays eighth notes, left hand plays quarter notes',
    category: 'hand-independence',
    difficulty: 'advanced',
    tempo: 80,
    timeSignature: { numerator: 4, denominator: 4 },
    measures: 4,
    generator: (params) => {
      const notes: ExerciseNote[] = [];
      const eighthDuration = params.msPerBeat / 2;
      
      for (let measure = 0; measure < params.measures; measure++) {
        const measureStart = measure * params.msPerMeasure;
        
        // Left hand: quarter notes
        for (let beat = 0; beat < 4; beat++) {
          notes.push(note(C3, measureStart + beat * params.msPerBeat, params.msPerBeat * 0.9, 'left'));
        }
        
        // Right hand: eighth notes
        for (let eighth = 0; eighth < 8; eighth++) {
          notes.push(note(C4, measureStart + eighth * eighthDuration, eighthDuration * 0.8, 'right'));
        }
      }
      
      return notes;
    },
  },
  
  // Mixed Meters
  {
    name: '5/4 Time',
    description: 'Practice counting in groups of 5 beats',
    category: 'mixed-meters',
    difficulty: 'intermediate',
    tempo: 100,
    timeSignature: { numerator: 5, denominator: 4 },
    measures: 4,
    generator: (params) => {
      const notes: ExerciseNote[] = [];
      
      for (let measure = 0; measure < params.measures; measure++) {
        for (let beat = 0; beat < 5; beat++) {
          const time = measure * params.msPerMeasure + beat * params.msPerBeat;
          const isAccent = beat === 0 || beat === 3; // 3+2 grouping
          notes.push(note(isAccent ? G4 : C4, time, params.msPerBeat * 0.8, 'right', isAccent ? 110 : 90));
        }
      }
      
      return notes;
    },
  },
  {
    name: '7/8 Time',
    description: 'Challenging 7/8 meter with 2+2+3 grouping',
    category: 'mixed-meters',
    difficulty: 'advanced',
    tempo: 120,
    timeSignature: { numerator: 7, denominator: 8 },
    measures: 4,
    generator: (params) => {
      const notes: ExerciseNote[] = [];
      const eighthDuration = params.msPerBeat; // In x/8, the beat unit is an eighth
      
      for (let measure = 0; measure < params.measures; measure++) {
        const measureStart = measure * params.msPerMeasure;
        
        // 2 + 2 + 3 grouping
        const pattern = [0, 2, 4]; // Accents on 1, 3, 5 (eighth notes)
        
        for (let eighth = 0; eighth < 7; eighth++) {
          const time = measureStart + eighth * eighthDuration;
          const isAccent = pattern.includes(eighth);
          notes.push(note(isAccent ? G4 : C4, time, eighthDuration * 0.8, 'right', isAccent ? 110 : 90));
        }
      }
      
      return notes;
    },
  },
];

// ============================================================================
// Generator Functions
// ============================================================================

export function generateExercise(template: ExerciseTemplate): Exercise {
  const msPerBeat = (60 / template.tempo) * 1000;
  const msPerMeasure = msPerBeat * template.timeSignature.numerator;
  const totalDuration = msPerMeasure * template.measures;

  const params: GeneratorParams = {
    tempo: template.tempo,
    timeSignature: template.timeSignature,
    measures: template.measures,
    msPerBeat,
    msPerMeasure,
    totalDuration,
  };

  const notes = template.generator(params);

  return {
    id: `builtin-${template.name.toLowerCase().replace(/\s+/g, '-')}`,
    name: template.name,
    description: template.description,
    category: template.category,
    difficulty: template.difficulty,
    tempo: template.tempo,
    timeSignature: template.timeSignature,
    duration: totalDuration,
    notes: notes.sort((a, b) => a.startTime - b.startTime),
    leftHandChannel: 0,
    rightHandChannel: 1,
    isBuiltIn: true,
    createdAt: Date.now(),
  };
}

export function generateAllBuiltInExercises(): Exercise[] {
  return exerciseTemplates.map(generateExercise);
}

export function getExerciseTemplates(): ExerciseTemplate[] {
  return exerciseTemplates;
}
