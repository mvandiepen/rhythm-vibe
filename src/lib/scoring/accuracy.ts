import type { NoteHit, PerformanceMetrics, ExerciseNote, MidiNoteEvent, TimingSettings } from '../../types';
import { getHitQuality, calculateAverageOffset, calculateTimingStdDev } from './timing';

/**
 * Check if a played note matches an expected note
 */
export function isNoteAccurate(
  expected: ExerciseNote,
  played: MidiNoteEvent | undefined
): boolean {
  if (!played) return false;
  return expected.note === played.note;
}

/**
 * Calculate velocity difference (normalized 0-100)
 */
export function getVelocityDiff(
  expected: number,
  played: number
): number {
  return Math.abs(expected - played);
}

/**
 * Calculate velocity consistency score (0-100)
 * Higher score means more consistent velocity
 */
export function calculateVelocityConsistency(velocities: number[]): number {
  if (velocities.length < 2) return 100;
  
  const mean = velocities.reduce((sum, v) => sum + v, 0) / velocities.length;
  const squaredDiffs = velocities.map(v => Math.pow(v - mean, 2));
  const stdDev = Math.sqrt(squaredDiffs.reduce((sum, d) => sum + d, 0) / velocities.length);
  
  // Convert to 0-100 score (lower std dev = higher score)
  // Assuming max reasonable std dev is around 40
  return Math.max(0, 100 - stdDev * 2.5);
}

/**
 * Create a NoteHit result from an expected note and played note
 */
export function createNoteHit(
  expected: ExerciseNote,
  played: MidiNoteEvent | undefined,
  timingOffset: number,
  timingSettings?: TimingSettings
): NoteHit {
  const quality = played ? getHitQuality(timingOffset, timingSettings) : 'miss';
  const noteAccurate = isNoteAccurate(expected, played);
  
  return {
    expectedNote: expected,
    playedNote: played,
    timingOffset,
    quality,
    noteAccurate,
    velocityDiff: played ? getVelocityDiff(expected.velocity, played.velocity) : 0,
  };
}

/**
 * Calculate overall performance metrics from note hits
 */
export function calculatePerformanceMetrics(
  noteHits: NoteHit[],
  totalNotes: number
): PerformanceMetrics {
  if (noteHits.length === 0) {
    return {
      averageTimingOffset: 0,
      timingStdDev: 0,
      perfectHits: 0,
      greatHits: 0,
      goodHits: 0,
      misses: totalNotes,
      totalNotes,
      correctNotes: 0,
      wrongNotes: 0,
      noteAccuracy: 0,
      averageVelocity: 0,
      velocityConsistency: 0,
      currentStreak: 0,
      longestStreak: 0,
      overallScore: 0,
    };
  }

  // Count hit qualities
  const perfectHits = noteHits.filter(h => h.quality === 'perfect').length;
  const greatHits = noteHits.filter(h => h.quality === 'great').length;
  const goodHits = noteHits.filter(h => h.quality === 'good').length;
  const misses = noteHits.filter(h => h.quality === 'miss').length;

  // Note accuracy
  const correctNotes = noteHits.filter(h => h.noteAccurate).length;
  const wrongNotes = noteHits.filter(h => h.playedNote && !h.noteAccurate).length;
  const noteAccuracy = (correctNotes / totalNotes) * 100;

  // Timing stats (only for non-miss hits)
  const hitOffsets = noteHits
    .filter(h => h.quality !== 'miss')
    .map(h => h.timingOffset);
  const averageTimingOffset = calculateAverageOffset(hitOffsets);
  const timingStdDev = calculateTimingStdDev(hitOffsets);

  // Velocity stats
  const velocities = noteHits
    .filter(h => h.playedNote)
    .map(h => h.playedNote!.velocity);
  const averageVelocity = velocities.length > 0
    ? velocities.reduce((sum, v) => sum + v, 0) / velocities.length
    : 0;
  const velocityConsistency = calculateVelocityConsistency(velocities);

  // Streak calculation
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  for (const hit of noteHits) {
    if (hit.quality !== 'miss' && hit.noteAccurate) {
      tempStreak++;
      longestStreak = Math.max(longestStreak, tempStreak);
    } else {
      tempStreak = 0;
    }
  }
  currentStreak = tempStreak;

  // Calculate overall score
  const timingScore = ((perfectHits * 100) + (greatHits * 75) + (goodHits * 50)) / totalNotes;
  const accuracyScore = noteAccuracy;
  const streakBonus = Math.min(10, longestStreak * 0.5);
  
  const overallScore = Math.min(100, (timingScore * 0.5) + (accuracyScore * 0.4) + streakBonus);

  return {
    averageTimingOffset,
    timingStdDev,
    perfectHits,
    greatHits,
    goodHits,
    misses,
    totalNotes,
    correctNotes,
    wrongNotes,
    noteAccuracy,
    averageVelocity,
    velocityConsistency,
    currentStreak,
    longestStreak,
    overallScore: Math.round(overallScore * 10) / 10,
  };
}
