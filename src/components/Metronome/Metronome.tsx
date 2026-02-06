import { useState } from 'react';
import { useMetronome } from '../../hooks/useMetronome';
import { Card, CardHeader, CardTitle, Button, Slider } from '../ui';
import { cn } from '../../lib/utils';

interface MetronomeProps {
  initialTempo?: number;
  beatsPerMeasure?: number;
  onTempoChange?: (tempo: number) => void;
}

export function Metronome({
  initialTempo = 120,
  beatsPerMeasure = 4,
  onTempoChange,
}: MetronomeProps) {
  const [tempo, setTempo] = useState(initialTempo);

  const { isPlaying, currentBeat, toggle } = useMetronome({
    tempo,
    beatsPerMeasure,
  });

  const handleTempoChange = (newTempo: number) => {
    setTempo(newTempo);
    onTempoChange?.(newTempo);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Metronome</CardTitle>
        <span className="text-2xl font-mono font-bold text-primary-400">
          {tempo} BPM
        </span>
      </CardHeader>

      {/* Beat indicator */}
      <div className="flex justify-center gap-3 mb-6">
        {Array.from({ length: beatsPerMeasure }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'w-4 h-4 rounded-full transition-all duration-100',
              isPlaying && currentBeat === i
                ? i === 0
                  ? 'bg-accent-500 scale-125'
                  : 'bg-primary-500 scale-125'
                : 'bg-surface-700'
            )}
          />
        ))}
      </div>

      {/* Tempo slider */}
      <div className="mb-6">
        <Slider
          value={tempo}
          min={40}
          max={240}
          step={1}
          onChange={(e) => handleTempoChange(parseInt(e.target.value))}
          formatValue={(v) => `${v} BPM`}
        />
      </div>

      {/* Quick tempo buttons */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[60, 80, 100, 120, 140, 160].map((t) => (
          <Button
            key={t}
            variant={tempo === t ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => handleTempoChange(t)}
          >
            {t}
          </Button>
        ))}
      </div>

      {/* Play/Stop button */}
      <Button
        variant={isPlaying ? 'accent' : 'primary'}
        size="lg"
        className="w-full"
        onClick={toggle}
      >
        {isPlaying ? (
          <>
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <rect x="6" y="4" width="4" height="16" />
              <rect x="14" y="4" width="4" height="16" />
            </svg>
            Stop
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            Start
          </>
        )}
      </Button>
    </Card>
  );
}
