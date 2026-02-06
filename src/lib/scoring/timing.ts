import type { HitQuality, TimingSettings } from '../../types';

const DEFAULT_TIMING: TimingSettings = {
  perfectWindow: 20,
  greatWindow: 50,
  goodWindow: 100,
};

/**
 * Calculate the quality of a hit based on timing offset
 */
export function getHitQuality(
  timingOffset: number,
  settings: TimingSettings = DEFAULT_TIMING
): HitQuality {
  const absOffset = Math.abs(timingOffset);
  
  if (absOffset <= settings.perfectWindow) return 'perfect';
  if (absOffset <= settings.greatWindow) return 'great';
  if (absOffset <= settings.goodWindow) return 'good';
  return 'miss';
}

/**
 * Calculate timing score (0-100) based on offset
 */
export function getTimingScore(
  timingOffset: number,
  settings: TimingSettings = DEFAULT_TIMING
): number {
  const absOffset = Math.abs(timingOffset);
  
  if (absOffset <= settings.perfectWindow) {
    return 100;
  } else if (absOffset <= settings.greatWindow) {
    // Linear interpolation between 100 and 75
    const t = (absOffset - settings.perfectWindow) / (settings.greatWindow - settings.perfectWindow);
    return 100 - t * 25;
  } else if (absOffset <= settings.goodWindow) {
    // Linear interpolation between 75 and 50
    const t = (absOffset - settings.greatWindow) / (settings.goodWindow - settings.greatWindow);
    return 75 - t * 25;
  }
  
  // Exponential decay after good window
  return Math.max(0, 50 * Math.exp(-absOffset / settings.goodWindow));
}

/**
 * Calculate average timing offset from an array of offsets
 */
export function calculateAverageOffset(offsets: number[]): number {
  if (offsets.length === 0) return 0;
  return offsets.reduce((sum, offset) => sum + offset, 0) / offsets.length;
}

/**
 * Calculate standard deviation of timing offsets
 */
export function calculateTimingStdDev(offsets: number[]): number {
  if (offsets.length < 2) return 0;
  
  const mean = calculateAverageOffset(offsets);
  const squaredDiffs = offsets.map(offset => Math.pow(offset - mean, 2));
  const avgSquaredDiff = squaredDiffs.reduce((sum, d) => sum + d, 0) / offsets.length;
  
  return Math.sqrt(avgSquaredDiff);
}

/**
 * Get timing feedback text
 */
export function getTimingFeedback(timingOffset: number): string {
  if (Math.abs(timingOffset) <= 5) return 'Perfect!';
  if (timingOffset < -20) return 'Early';
  if (timingOffset > 20) return 'Late';
  return '';
}
