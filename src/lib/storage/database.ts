import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';
import type { Exercise, ExerciseResult, ExerciseHistory } from '../../types';

interface RhythmTrainerDB extends DBSchema {
  exercises: {
    key: string;
    value: Exercise;
    indexes: {
      'by-category': string;
      'by-created': number;
    };
  };
  results: {
    key: string;
    value: ExerciseResult;
    indexes: {
      'by-exercise': string;
      'by-date': number;
    };
  };
  history: {
    key: string;
    value: ExerciseHistory;
  };
}

const DB_NAME = 'rhythm-trainer';
const DB_VERSION = 1;

let db: IDBPDatabase<RhythmTrainerDB> | null = null;

export async function getDatabase(): Promise<IDBPDatabase<RhythmTrainerDB>> {
  if (db) return db;

  db = await openDB<RhythmTrainerDB>(DB_NAME, DB_VERSION, {
    upgrade(database) {
      // Exercises store
      if (!database.objectStoreNames.contains('exercises')) {
        const exerciseStore = database.createObjectStore('exercises', { keyPath: 'id' });
        exerciseStore.createIndex('by-category', 'category');
        exerciseStore.createIndex('by-created', 'createdAt');
      }

      // Results store
      if (!database.objectStoreNames.contains('results')) {
        const resultsStore = database.createObjectStore('results', { keyPath: 'id' });
        resultsStore.createIndex('by-exercise', 'exerciseId');
        resultsStore.createIndex('by-date', 'completedAt');
      }

      // History store (aggregated per exercise)
      if (!database.objectStoreNames.contains('history')) {
        database.createObjectStore('history', { keyPath: 'exerciseId' });
      }
    },
  });

  return db;
}

// ============================================================================
// Exercise Operations
// ============================================================================

export async function saveExercise(exercise: Exercise): Promise<void> {
  const database = await getDatabase();
  await database.put('exercises', exercise);
}

export async function getExercise(id: string): Promise<Exercise | undefined> {
  const database = await getDatabase();
  return database.get('exercises', id);
}

export async function getAllExercises(): Promise<Exercise[]> {
  const database = await getDatabase();
  return database.getAll('exercises');
}

export async function deleteExercise(id: string): Promise<void> {
  const database = await getDatabase();
  await database.delete('exercises', id);
}

export async function getExercisesByCategory(category: string): Promise<Exercise[]> {
  const database = await getDatabase();
  return database.getAllFromIndex('exercises', 'by-category', category);
}

// ============================================================================
// Results Operations
// ============================================================================

export async function saveResult(result: ExerciseResult): Promise<void> {
  const database = await getDatabase();
  await database.put('results', result);

  // Update history
  await updateHistory(result);
}

export async function getResult(id: string): Promise<ExerciseResult | undefined> {
  const database = await getDatabase();
  return database.get('results', id);
}

export async function getResultsForExercise(exerciseId: string): Promise<ExerciseResult[]> {
  const database = await getDatabase();
  return database.getAllFromIndex('results', 'by-exercise', exerciseId);
}

export async function getRecentResults(limit = 10): Promise<ExerciseResult[]> {
  const database = await getDatabase();
  const allResults = await database.getAllFromIndex('results', 'by-date');
  return allResults.slice(-limit).reverse();
}

// ============================================================================
// History Operations
// ============================================================================

async function updateHistory(result: ExerciseResult): Promise<void> {
  const database = await getDatabase();
  
  let history = await database.get('history', result.exerciseId);
  
  if (!history) {
    history = {
      exerciseId: result.exerciseId,
      attempts: [],
      bestScore: 0,
      averageScore: 0,
      totalPracticeTime: 0,
      lastPlayedAt: 0,
    };
  }

  // Add result to attempts (keep last 100)
  history.attempts.push(result);
  if (history.attempts.length > 100) {
    history.attempts = history.attempts.slice(-100);
  }

  // Update stats
  history.bestScore = Math.max(history.bestScore, result.metrics.overallScore);
  history.averageScore = history.attempts.reduce((sum, r) => sum + r.metrics.overallScore, 0) / history.attempts.length;
  history.totalPracticeTime += result.duration;
  history.lastPlayedAt = result.completedAt;

  await database.put('history', history);
}

export async function getHistory(exerciseId: string): Promise<ExerciseHistory | undefined> {
  const database = await getDatabase();
  return database.get('history', exerciseId);
}

export async function getAllHistory(): Promise<ExerciseHistory[]> {
  const database = await getDatabase();
  return database.getAll('history');
}

// ============================================================================
// Stats Operations
// ============================================================================

export async function getOverallStats() {
  const database = await getDatabase();
  
  const allResults = await database.getAll('results');
  const allHistory = await database.getAll('history');

  const totalSessions = allResults.length;
  const totalPracticeTime = allHistory.reduce((sum, h) => sum + h.totalPracticeTime, 0);
  const averageScore = allResults.length > 0
    ? allResults.reduce((sum, r) => sum + r.metrics.overallScore, 0) / allResults.length
    : 0;
  const bestStreak = allResults.reduce((max, r) => Math.max(max, r.metrics.longestStreak), 0);

  return {
    totalSessions,
    totalPracticeTime,
    averageScore,
    bestStreak,
  };
}
