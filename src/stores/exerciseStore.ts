import { create } from 'zustand';
import type { Exercise, ExerciseMetadata, PracticeSession, SessionState, NoteHit } from '../types';

interface ExerciseState {
  // Exercise library
  exercises: ExerciseMetadata[];
  currentExercise: Exercise | null;
  isLoading: boolean;
  error: string | null;
  
  // Practice session
  session: PracticeSession | null;
  
  // Actions - Library
  setExercises: (exercises: ExerciseMetadata[]) => void;
  addExercise: (exercise: ExerciseMetadata) => void;
  removeExercise: (id: string) => void;
  setCurrentExercise: (exercise: Exercise | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Actions - Session
  startSession: (exerciseId: string, tempo: number) => void;
  setSessionState: (state: SessionState) => void;
  updateSessionTime: (time: number) => void;
  addNoteHit: (hit: NoteHit) => void;
  updateStreak: (correct: boolean) => void;
  endSession: () => void;
  resetSession: () => void;
}

export const useExerciseStore = create<ExerciseState>((set, get) => ({
  // Initial state
  exercises: [],
  currentExercise: null,
  isLoading: false,
  error: null,
  session: null,

  // Library actions
  setExercises: (exercises) => set({ exercises }),
  
  addExercise: (exercise) => set((state) => ({
    exercises: [...state.exercises, exercise],
  })),
  
  removeExercise: (id) => set((state) => ({
    exercises: state.exercises.filter((e) => e.id !== id),
  })),
  
  setCurrentExercise: (exercise) => set({ currentExercise: exercise }),
  
  setLoading: (isLoading) => set({ isLoading }),
  
  setError: (error) => set({ error }),

  // Session actions
  startSession: (exerciseId, tempo) => set({
    session: {
      exerciseId,
      state: 'countdown',
      startTime: 0,
      currentTime: 0,
      tempo,
      countdownBeats: 4,
      noteHits: [],
      currentStreak: 0,
      longestStreak: 0,
    },
  }),
  
  setSessionState: (state) => set((prev) => {
    if (!prev.session) return prev;
    return {
      session: {
        ...prev.session,
        state,
        startTime: state === 'playing' ? performance.now() : prev.session.startTime,
      },
    };
  }),
  
  updateSessionTime: (time) => set((prev) => {
    if (!prev.session) return prev;
    return {
      session: { ...prev.session, currentTime: time },
    };
  }),
  
  addNoteHit: (hit) => set((prev) => {
    if (!prev.session) return prev;
    return {
      session: {
        ...prev.session,
        noteHits: [...prev.session.noteHits, hit],
      },
    };
  }),
  
  updateStreak: (correct) => set((prev) => {
    if (!prev.session) return prev;
    const newStreak = correct ? prev.session.currentStreak + 1 : 0;
    return {
      session: {
        ...prev.session,
        currentStreak: newStreak,
        longestStreak: Math.max(prev.session.longestStreak, newStreak),
      },
    };
  }),
  
  endSession: () => set((prev) => {
    if (!prev.session) return prev;
    return {
      session: { ...prev.session, state: 'completed' },
    };
  }),
  
  resetSession: () => set({ session: null }),
}));
