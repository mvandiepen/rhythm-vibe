import { Card, CardHeader, CardTitle, Badge } from '../ui';
import { cn } from '../../lib/utils';
import type { PerformanceMetrics as Metrics } from '../../types';

interface PerformanceMetricsProps {
  metrics: Metrics;
  isLive?: boolean;
  className?: string;
}

export function PerformanceMetrics({
  metrics,
  isLive = false,
  className,
}: PerformanceMetricsProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>
          {isLive ? 'Live Stats' : 'Performance'}
        </CardTitle>
        {isLive && (
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-error animate-pulse" />
            <span className="text-xs text-surface-400">LIVE</span>
          </div>
        )}
      </CardHeader>

      <div className="grid grid-cols-2 gap-4">
        {/* Overall Score */}
        <div className="col-span-2 text-center py-4 bg-surface-800/50 rounded-lg">
          <div className="text-4xl font-bold">
            <span className={cn(
              metrics.overallScore >= 90 ? 'text-perfect' :
              metrics.overallScore >= 75 ? 'text-great' :
              metrics.overallScore >= 50 ? 'text-good' :
              'text-miss'
            )}>
              {metrics.overallScore.toFixed(1)}
            </span>
          </div>
          <div className="text-sm text-surface-400">Overall Score</div>
        </div>

        {/* Timing */}
        <MetricCard
          label="Timing"
          value={`${metrics.averageTimingOffset >= 0 ? '+' : ''}${metrics.averageTimingOffset.toFixed(0)}ms`}
          subValue={`±${metrics.timingStdDev.toFixed(0)}ms`}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />

        {/* Accuracy */}
        <MetricCard
          label="Accuracy"
          value={`${metrics.noteAccuracy.toFixed(1)}%`}
          subValue={`${metrics.correctNotes}/${metrics.totalNotes}`}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />

        {/* Streak */}
        <MetricCard
          label="Best Streak"
          value={metrics.longestStreak.toString()}
          subValue={isLive ? `Current: ${metrics.currentStreak}` : undefined}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          }
        />

        {/* Velocity */}
        <MetricCard
          label="Velocity"
          value={`${metrics.velocityConsistency.toFixed(0)}%`}
          subValue={`avg: ${metrics.averageVelocity.toFixed(0)}`}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
        />
      </div>

      {/* Hit Quality Breakdown */}
      <div className="mt-4 pt-4 border-t border-surface-800">
        <div className="text-sm text-surface-400 mb-2">Hit Quality</div>
        <div className="flex gap-2">
          <Badge variant="success" className="flex-1 justify-center py-1">
            {metrics.perfectHits} Perfect
          </Badge>
          <Badge variant="primary" className="flex-1 justify-center py-1">
            {metrics.greatHits} Great
          </Badge>
          <Badge variant="warning" className="flex-1 justify-center py-1">
            {metrics.goodHits} Good
          </Badge>
          <Badge variant="error" className="flex-1 justify-center py-1">
            {metrics.misses} Miss
          </Badge>
        </div>
      </div>
    </Card>
  );
}

interface MetricCardProps {
  label: string;
  value: string;
  subValue?: string;
  icon?: React.ReactNode;
}

function MetricCard({ label, value, subValue, icon }: MetricCardProps) {
  return (
    <div className="bg-surface-800/50 rounded-lg p-3">
      <div className="flex items-center gap-2 text-surface-400 mb-1">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <div className="text-xl font-bold text-surface-100">{value}</div>
      {subValue && (
        <div className="text-xs text-surface-500">{subValue}</div>
      )}
    </div>
  );
}
