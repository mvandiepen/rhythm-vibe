import { useMemo } from 'react';
import { Button, Card, CardHeader, CardTitle, Badge } from '../components/ui';
import { PerformanceMetrics } from '../components/PerformanceMetrics';
import { useExerciseStore } from '../stores/exerciseStore';
import { useUIStore } from '../stores/uiStore';
import { calculatePerformanceMetrics } from '../lib/scoring/accuracy';
import { formatTimeShort, cn } from '../lib/utils';

export function ResultsView() {
  const { currentExercise, session, resetSession } = useExerciseStore();
  const { setView } = useUIStore();

  const metrics = useMemo(() => {
    if (!session || !currentExercise) {
      return null;
    }
    return calculatePerformanceMetrics(session.noteHits, currentExercise.notes.length);
  }, [session, currentExercise]);

  const handleRetry = () => {
    resetSession();
    setView('practice');
  };

  const handleBackToExercises = () => {
    resetSession();
    setView('exercises');
  };

  if (!currentExercise || !session || !metrics) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
        <h1 className="text-2xl font-bold text-surface-100 mb-4">No Results Available</h1>
        <Button onClick={() => setView('exercises')}>Choose an Exercise</Button>
      </div>
    );
  }

  const getScoreGrade = (score: number): { grade: string; color: string } => {
    if (score >= 95) return { grade: 'S', color: 'text-yellow-400' };
    if (score >= 90) return { grade: 'A+', color: 'text-perfect' };
    if (score >= 85) return { grade: 'A', color: 'text-perfect' };
    if (score >= 80) return { grade: 'B+', color: 'text-great' };
    if (score >= 75) return { grade: 'B', color: 'text-great' };
    if (score >= 70) return { grade: 'C+', color: 'text-good' };
    if (score >= 60) return { grade: 'C', color: 'text-good' };
    if (score >= 50) return { grade: 'D', color: 'text-miss' };
    return { grade: 'F', color: 'text-miss' };
  };

  const { grade, color } = getScoreGrade(metrics.overallScore);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-surface-100 mb-2">Practice Complete!</h1>
        <p className="text-surface-400">{currentExercise.name}</p>
      </div>

      {/* Score Card */}
      <Card className="mb-8">
        <div className="text-center py-8">
          <div className={cn('text-8xl font-bold mb-2', color)}>
            {grade}
          </div>
          <div className="text-4xl font-bold text-surface-100 mb-2">
            {metrics.overallScore.toFixed(1)}
            <span className="text-xl text-surface-400"> / 100</span>
          </div>
          <div className="flex justify-center gap-4 text-sm text-surface-400">
            <span>{formatTimeShort(currentExercise.duration)}</span>
            <span>{currentExercise.tempo} BPM</span>
            <span>{currentExercise.notes.length} notes</span>
          </div>
        </div>
      </Card>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <PerformanceMetrics metrics={metrics} />

        {/* Additional Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Session Details</CardTitle>
          </CardHeader>

          <div className="space-y-4">
            {/* Timing Analysis */}
            <div>
              <div className="text-sm text-surface-400 mb-2">Timing Analysis</div>
              <div className="bg-surface-800/50 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-surface-300">Average Offset</span>
                  <span className={cn(
                    'font-mono',
                    Math.abs(metrics.averageTimingOffset) <= 20 ? 'text-perfect' :
                    Math.abs(metrics.averageTimingOffset) <= 50 ? 'text-great' :
                    'text-good'
                  )}>
                    {metrics.averageTimingOffset >= 0 ? '+' : ''}{metrics.averageTimingOffset.toFixed(1)}ms
                  </span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-surface-300">Consistency</span>
                  <span className="font-mono text-surface-100">
                    {metrics.timingStdDev.toFixed(1)}ms std dev
                  </span>
                </div>
                <div className="text-xs text-surface-500 mt-2">
                  {metrics.averageTimingOffset > 10 ? 'You tend to play slightly late' :
                   metrics.averageTimingOffset < -10 ? 'You tend to play slightly early' :
                   'Your timing is well centered!'}
                </div>
              </div>
            </div>

            {/* Streak Info */}
            <div>
              <div className="text-sm text-surface-400 mb-2">Streak Performance</div>
              <div className="bg-surface-800/50 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-surface-300">Longest Streak</span>
                  <span className="font-mono text-primary-400 text-xl">
                    {metrics.longestStreak}
                  </span>
                </div>
                <div className="text-xs text-surface-500">
                  {metrics.longestStreak >= currentExercise.notes.length * 0.8 
                    ? 'Excellent consistency! Keep it up!' 
                    : metrics.longestStreak >= currentExercise.notes.length * 0.5
                    ? 'Good streaks! Focus on trouble spots.'
                    : 'Try to build longer streaks by slowing down.'}
                </div>
              </div>
            </div>

            {/* Suggestions */}
            <div>
              <div className="text-sm text-surface-400 mb-2">Suggestions</div>
              <div className="bg-surface-800/50 rounded-lg p-4 space-y-2">
                {metrics.overallScore < 70 && (
                  <div className="flex items-start gap-2 text-sm">
                    <Badge variant="warning">Tip</Badge>
                    <span className="text-surface-300">
                      Try practicing at a slower tempo ({Math.round(currentExercise.tempo * 0.8)} BPM)
                    </span>
                  </div>
                )}
                {metrics.noteAccuracy < 80 && (
                  <div className="flex items-start gap-2 text-sm">
                    <Badge variant="warning">Tip</Badge>
                    <span className="text-surface-300">
                      Focus on hitting the correct notes before worrying about timing
                    </span>
                  </div>
                )}
                {metrics.velocityConsistency < 70 && (
                  <div className="flex items-start gap-2 text-sm">
                    <Badge variant="primary">Note</Badge>
                    <span className="text-surface-300">
                      Your velocity varies quite a bit - try playing with more consistent force
                    </span>
                  </div>
                )}
                {metrics.overallScore >= 90 && (
                  <div className="flex items-start gap-2 text-sm">
                    <Badge variant="success">Great!</Badge>
                    <span className="text-surface-300">
                      Excellent performance! Try increasing the tempo to {Math.round(currentExercise.tempo * 1.1)} BPM
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex justify-center gap-4">
        <Button variant="secondary" onClick={handleBackToExercises}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
          </svg>
          Browse Exercises
        </Button>
        <Button onClick={handleRetry}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Try Again
        </Button>
      </div>
    </div>
  );
}
