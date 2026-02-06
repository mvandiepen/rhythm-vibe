import { useCallback, useRef, useEffect } from 'react';
import { Card, CardHeader, CardTitle, Button, Badge } from '../ui';
import { useExerciseStore } from '../../stores/exerciseStore';
import { useUIStore } from '../../stores/uiStore';
import { useExercises } from '../../hooks/useExercises';
import { loadMidiFromFile, midiToExercise, generateExerciseId } from '../../lib/midi/parser';
import { formatTimeShort } from '../../lib/utils';
import type { ExerciseMetadata, ExerciseCategory, Difficulty } from '../../types';

const CATEGORY_LABELS: Record<ExerciseCategory, string> = {
  'basic-rhythms': 'Basic Rhythms',
  'syncopation': 'Syncopation',
  'polyrhythms': 'Polyrhythms',
  'hand-independence': 'Hand Independence',
  'mixed-meters': 'Mixed Meters',
  'custom': 'Custom',
};

const DIFFICULTY_COLORS: Record<Difficulty, 'success' | 'primary' | 'warning' | 'error'> = {
  beginner: 'success',
  intermediate: 'primary',
  advanced: 'warning',
  expert: 'error',
};

interface ExerciseSelectorProps {
  onSelect: (exercise: ExerciseMetadata) => void;
}

export function ExerciseSelector({ onSelect }: ExerciseSelectorProps) {
  const { exercises, addExercise, setLoading, isLoading } = useExerciseStore();
  const { addToast } = useUIStore();
  const { loadExercises, saveCustomExercise } = useExercises();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load exercises on mount
  useEffect(() => {
    loadExercises();
  }, []);

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.mid') && !file.name.endsWith('.midi')) {
      addToast({ type: 'error', message: 'Please select a MIDI file (.mid or .midi)' });
      return;
    }

    setLoading(true);

    try {
      const { parsed, buffer } = await loadMidiFromFile(file);
      const id = generateExerciseId();
      
      const exercise = midiToExercise(parsed, {
        id,
        name: file.name.replace(/\.(mid|midi)$/i, ''),
        midiData: buffer,
      });

      // Save to IndexedDB so it can be loaded later
      await saveCustomExercise(exercise);

      const metadata: ExerciseMetadata = {
        id: exercise.id,
        name: exercise.name,
        description: exercise.description,
        category: exercise.category,
        difficulty: exercise.difficulty,
        tempo: exercise.tempo,
        timeSignature: exercise.timeSignature,
        duration: exercise.duration,
        noteCount: exercise.notes.length,
        isBuiltIn: false,
      };

      addExercise(metadata);
      addToast({ type: 'success', message: `Loaded "${exercise.name}"` });
    } catch (error) {
      console.error('Failed to load MIDI file:', error);
      addToast({ type: 'error', message: 'Failed to parse MIDI file' });
    } finally {
      setLoading(false);
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [addExercise, addToast, setLoading]);

  const groupedExercises = exercises.reduce((acc, exercise) => {
    if (!acc[exercise.category]) {
      acc[exercise.category] = [];
    }
    acc[exercise.category].push(exercise);
    return acc;
  }, {} as Record<ExerciseCategory, ExerciseMetadata[]>);

  return (
    <div className="space-y-6">
      {/* Upload section */}
      <Card>
        <CardHeader>
          <CardTitle>Upload MIDI File</CardTitle>
        </CardHeader>
        <p className="text-surface-400 text-sm mb-4">
          Upload a MIDI file to practice. The app will parse the file and create an exercise.
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".mid,.midi"
          onChange={handleFileUpload}
          className="hidden"
        />
        <Button
          onClick={() => fileInputRef.current?.click()}
          isLoading={isLoading}
          leftIcon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          }
        >
          Choose MIDI File
        </Button>
      </Card>

      {/* Exercise library */}
      {exercises.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <svg className="w-16 h-16 mx-auto text-surface-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
            </svg>
            <h3 className="text-lg font-medium text-surface-300 mb-2">No Exercises Yet</h3>
            <p className="text-surface-500">Upload a MIDI file to get started!</p>
          </div>
        </Card>
      ) : (
        Object.entries(groupedExercises).map(([category, categoryExercises]) => (
          <Card key={category} padding="sm">
            <CardHeader>
              <CardTitle>{CATEGORY_LABELS[category as ExerciseCategory]}</CardTitle>
              <Badge>{categoryExercises.length}</Badge>
            </CardHeader>
            <div className="space-y-2">
              {categoryExercises.map((exercise) => (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  onClick={() => onSelect(exercise)}
                />
              ))}
            </div>
          </Card>
        ))
      )}
    </div>
  );
}

interface ExerciseCardProps {
  exercise: ExerciseMetadata;
  onClick: () => void;
}

function ExerciseCard({ exercise, onClick }: ExerciseCardProps) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left p-4 rounded-lg bg-surface-800/50 hover:bg-surface-800 transition-colors"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-surface-100 truncate">{exercise.name}</h4>
          <p className="text-sm text-surface-400 truncate">{exercise.description}</p>
          <div className="flex items-center gap-4 mt-2 text-xs text-surface-500">
            <span>{exercise.tempo} BPM</span>
            <span>{exercise.timeSignature.numerator}/{exercise.timeSignature.denominator}</span>
            <span>{formatTimeShort(exercise.duration)}</span>
            <span>{exercise.noteCount} notes</span>
          </div>
        </div>
        <Badge variant={DIFFICULTY_COLORS[exercise.difficulty]}>
          {exercise.difficulty}
        </Badge>
      </div>
    </button>
  );
}
