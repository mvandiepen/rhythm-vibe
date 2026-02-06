import { useEffect, useCallback } from 'react';
import { useExerciseStore } from '../stores/exerciseStore';
import { generateAllBuiltInExercises } from '../lib/exercises';
import { saveExercise, getExercise, getAllExercises } from '../lib/storage';
import type { ExerciseMetadata, Exercise } from '../types';

export function useExercises() {
  const {
    exercises,
    currentExercise,
    isLoading,
    error,
    setExercises,
    setCurrentExercise,
    setLoading,
    setError,
  } = useExerciseStore();

  // Load exercises on mount
  useEffect(() => {
    loadExercises();
  }, []);

  const loadExercises = async () => {
    setLoading(true);
    setError(null);

    try {
      // Get exercises from IndexedDB
      const storedExercises = await getAllExercises();
      
      // Generate built-in exercises
      const builtInExercises = generateAllBuiltInExercises();
      
      // Merge: stored exercises take precedence for custom, built-in are always fresh
      const exerciseMap = new Map<string, Exercise>();
      
      // Add built-in exercises
      builtInExercises.forEach((ex) => exerciseMap.set(ex.id, ex));
      
      // Add stored exercises (overwrites built-in if same ID, which shouldn't happen)
      storedExercises.forEach((ex) => exerciseMap.set(ex.id, ex));
      
      // Convert to metadata for the list
      const metadata: ExerciseMetadata[] = Array.from(exerciseMap.values()).map((ex) => ({
        id: ex.id,
        name: ex.name,
        description: ex.description,
        category: ex.category,
        difficulty: ex.difficulty,
        tempo: ex.tempo,
        timeSignature: ex.timeSignature,
        duration: ex.duration,
        noteCount: ex.notes.length,
        isBuiltIn: ex.isBuiltIn,
      }));

      setExercises(metadata);
    } catch (err) {
      console.error('Failed to load exercises:', err);
      setError('Failed to load exercises');
    } finally {
      setLoading(false);
    }
  };

  const loadExerciseById = useCallback(async (id: string): Promise<Exercise | null> => {
    // Check if it's a built-in exercise
    if (id.startsWith('builtin-')) {
      const builtIn = generateAllBuiltInExercises().find((ex) => ex.id === id);
      if (builtIn) {
        setCurrentExercise(builtIn);
        return builtIn;
      }
    }

    // Try to load from IndexedDB
    try {
      const exercise = await getExercise(id);
      if (exercise) {
        setCurrentExercise(exercise);
        return exercise;
      }
    } catch (err) {
      console.error('Failed to load exercise:', err);
    }

    return null;
  }, [setCurrentExercise]);

  const saveCustomExercise = useCallback(async (exercise: Exercise) => {
    try {
      await saveExercise(exercise);
      await loadExercises(); // Reload the list
    } catch (err) {
      console.error('Failed to save exercise:', err);
      throw err;
    }
  }, []);

  return {
    exercises,
    currentExercise,
    isLoading,
    error,
    loadExercises,
    loadExerciseById,
    saveCustomExercise,
  };
}
