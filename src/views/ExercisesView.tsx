import { useCallback } from 'react';
import { ExerciseSelector } from '../components/ExerciseSelector';
import { useUIStore } from '../stores/uiStore';
import { useExerciseStore } from '../stores/exerciseStore';
import { useExercises } from '../hooks/useExercises';
import type { ExerciseMetadata } from '../types';

export function ExercisesView() {
  const { setView, addToast } = useUIStore();
  const { startSession } = useExerciseStore();
  const { loadExerciseById } = useExercises();

  const handleSelectExercise = useCallback(async (metadata: ExerciseMetadata) => {
    // Load the full exercise data
    const exercise = await loadExerciseById(metadata.id);
    
    if (!exercise) {
      addToast({ type: 'error', message: 'Failed to load exercise' });
      return;
    }

    startSession(metadata.id, metadata.tempo);
    setView('practice');
  }, [loadExerciseById, startSession, setView, addToast]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-surface-100 mb-2">Exercises</h1>
        <p className="text-surface-400">
          Choose an exercise to practice or upload your own MIDI file
        </p>
      </div>

      <ExerciseSelector onSelect={handleSelectExercise} />
    </div>
  );
}
