import { useMemo } from 'react';
import { cn, isBlackKey, getMidiNoteName } from '../../lib/utils';
import type { Hand } from '../../types';

interface PianoProps {
  startNote?: number;  // MIDI note number for leftmost key
  endNote?: number;    // MIDI note number for rightmost key
  activeNotes?: Map<number, { hand: Hand; velocity: number }>;
  expectedNotes?: Map<number, Hand>;
  showLabels?: boolean;
  onNoteClick?: (note: number) => void;
  className?: string;
}

export function Piano({
  startNote = 48,  // C3
  endNote = 72,    // C5 (25 keys: 15 white + 10 black)
  activeNotes = new Map(),
  expectedNotes = new Map(),
  showLabels = false,
  onNoteClick,
  className,
}: PianoProps) {
  // Generate keys
  const keys = useMemo(() => {
    const result: { note: number; isBlack: boolean; name: string }[] = [];
    for (let note = startNote; note <= endNote; note++) {
      result.push({
        note,
        isBlack: isBlackKey(note),
        name: getMidiNoteName(note),
      });
    }
    return result;
  }, [startNote, endNote]);

  const whiteKeys = keys.filter((k) => !k.isBlack);
  const blackKeys = keys.filter((k) => k.isBlack);

  // Calculate key width based on white keys
  const whiteKeyWidth = 100 / whiteKeys.length;

  // Get position for a black key relative to white keys
  const getBlackKeyPosition = (note: number): number => {
    const whiteKeyIndex = whiteKeys.findIndex(
      (wk) => wk.note > note
    );
    // Black keys are positioned slightly to the left of their following white key
    const basePosition = (whiteKeyIndex - 0.7) * whiteKeyWidth;
    return basePosition;
  };

  const getKeyClassName = (note: number, isBlack: boolean): string => {
    const activeNote = activeNotes.get(note);
    const expectedHand = expectedNotes.get(note);

    if (activeNote) {
      // Active (being played)
      if (activeNote.hand === 'left') {
        return isBlack ? 'bg-accent-400' : 'bg-accent-400';
      } else if (activeNote.hand === 'right') {
        return isBlack ? 'bg-primary-400' : 'bg-primary-400';
      }
      return isBlack ? 'bg-green-400' : 'bg-green-300';
    }

    if (expectedHand) {
      // Expected (should be played)
      if (expectedHand === 'left') {
        return isBlack ? 'bg-accent-700' : 'bg-accent-100';
      } else if (expectedHand === 'right') {
        return isBlack ? 'bg-primary-700' : 'bg-primary-100';
      }
      return isBlack ? 'bg-surface-600' : 'bg-surface-200';
    }

    // Default
    return isBlack ? 'bg-surface-900' : 'bg-white';
  };

  return (
    <div className={cn('relative h-32 select-none', className)}>
      {/* White keys */}
      <div className="absolute inset-0 flex">
        {whiteKeys.map((key) => (
          <div
            key={key.note}
            className={cn(
              'relative flex-1 border-l border-surface-300',
              'first:border-l-0 first:rounded-bl-md last:rounded-br-md',
              'transition-colors duration-75 cursor-pointer',
              'hover:bg-surface-100',
              getKeyClassName(key.note, false)
            )}
            onClick={() => onNoteClick?.(key.note)}
          >
            {showLabels && key.name.startsWith('C') && (
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs text-surface-500 font-mono">
                {key.name}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Black keys */}
      <div className="absolute inset-0 pointer-events-none">
        {blackKeys.map((key) => (
          <div
            key={key.note}
            className={cn(
              'absolute h-[60%] w-[4%] min-w-[20px]',
              'rounded-b-md pointer-events-auto',
              'transition-colors duration-75 cursor-pointer',
              'hover:bg-surface-700',
              getKeyClassName(key.note, true)
            )}
            style={{
              left: `${getBlackKeyPosition(key.note)}%`,
            }}
            onClick={() => onNoteClick?.(key.note)}
          />
        ))}
      </div>
    </div>
  );
}
