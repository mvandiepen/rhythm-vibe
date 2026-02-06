import { useRef, useEffect, useCallback } from 'react';
import { cn, isBlackKey } from '../../lib/utils';
import type { ExerciseNote, NoteHit, Hand } from '../../types';

interface PianoRollProps {
  notes: ExerciseNote[];
  noteHits: NoteHit[];
  currentTime: number;      // Current playback time in ms
  duration: number;         // Total duration in ms
  startNote?: number;       // Lowest MIDI note to display
  endNote?: number;         // Highest MIDI note to display
  lookAhead?: number;       // How far ahead to show notes (ms)
  hitLinePosition?: number; // Position of hit line (0-1, from top)
  showHands?: boolean;      // Color code by hand
  className?: string;
}

interface RenderedNote {
  note: ExerciseNote;
  hit?: NoteHit;
  x: number;
  y: number;
  width: number;
  height: number;
  hand: Hand;
}

const HAND_COLORS = {
  left: {
    fill: '#e879f9',      // accent-400
    stroke: '#c026d3',    // accent-600
  },
  right: {
    fill: '#38bdf8',      // primary-400
    stroke: '#0284c7',    // primary-600
  },
  both: {
    fill: '#22c55e',      // success
    stroke: '#16a34a',
  },
};

const HIT_QUALITY_COLORS = {
  perfect: '#22c55e',
  great: '#84cc16',
  good: '#f59e0b',
  miss: '#ef4444',
};

// Count white keys in a range (inclusive)
function countWhiteKeys(startNote: number, endNote: number): number {
  let count = 0;
  for (let note = startNote; note <= endNote; note++) {
    if (!isBlackKey(note)) count++;
  }
  return count;
}

// Get the x-position (as fraction 0-1) and width for a MIDI note in piano-style layout
function getNoteXPosition(
  midiNote: number,
  startNote: number,
  whiteKeyCount: number
): { x: number; width: number } {
  const whiteKeyWidth = 1 / whiteKeyCount;
  
  // Count white keys before this note
  let whiteKeysBefore = 0;
  for (let note = startNote; note < midiNote; note++) {
    if (!isBlackKey(note)) whiteKeysBefore++;
  }
  
  if (isBlackKey(midiNote)) {
    // Black key: positioned between adjacent white keys (matching Piano component)
    const x = (whiteKeysBefore - 0.7) * whiteKeyWidth;
    const width = whiteKeyWidth * 0.7;
    return { x, width };
  } else {
    // White key: full white key width
    const x = whiteKeysBefore * whiteKeyWidth;
    const width = whiteKeyWidth;
    return { x, width };
  }
}

export function PianoRoll({
  notes,
  noteHits,
  currentTime,
  duration,
  startNote = 48,  // C3
  endNote = 72,    // C5 (25 keys: 15 white + 10 black)
  lookAhead = 3000,
  hitLinePosition = 0.85,
  showHands = true,
  className,
}: PianoRollProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Create a map of note hits by expected note start time for quick lookup
  const hitMap = useCallback(() => {
    const map = new Map<string, NoteHit>();
    noteHits.forEach((hit) => {
      const key = `${hit.expectedNote.note}-${Math.round(hit.expectedNote.startTime)}`;
      map.set(key, hit);
    });
    return map;
  }, [noteHits]);

  // Calculate which notes are visible and their positions
  const getVisibleNotes = useCallback(
    (width: number, height: number): RenderedNote[] => {
      const whiteKeyCount = countWhiteKeys(startNote, endNote);
      const hitLineY = height * hitLinePosition;
      const pixelsPerMs = (height * hitLinePosition) / lookAhead;

      const windowStart = currentTime - (height * (1 - hitLinePosition)) / pixelsPerMs;
      const windowEnd = currentTime + lookAhead;

      const hits = hitMap();

      return notes
        .filter((note) => {
          const noteEnd = note.startTime + note.duration;
          return noteEnd >= windowStart && note.startTime <= windowEnd;
        })
        .map((note) => {
          // Get piano-style x position (aligned with Piano component)
          const pos = getNoteXPosition(note.note, startNote, whiteKeyCount);
          const x = pos.x * width;
          const noteW = pos.width * width - 2;
          
          // Y position: notes start at top and fall down
          // At currentTime, the note should be at hitLineY
          const timeUntilHit = note.startTime - currentTime;
          const y = hitLineY - timeUntilHit * pixelsPerMs;
          
          const noteHeight = note.duration * pixelsPerMs;
          
          const key = `${note.note}-${Math.round(note.startTime)}`;
          const hit = hits.get(key);

          return {
            note,
            hit,
            x,
            y: y - noteHeight, // Top of the note
            width: noteW,
            height: noteHeight,
            hand: note.hand,
          };
        });
    },
    [notes, currentTime, startNote, endNote, lookAhead, hitLinePosition, hitMap]
  );

  // Draw the piano roll
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Update canvas size
    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;

    // Clear canvas
    ctx.fillStyle = '#18181b'; // surface-900
    ctx.fillRect(0, 0, width, height);

    // Draw vertical grid lines (piano-style layout matching Piano component)
    const whiteKeyCount = countWhiteKeys(startNote, endNote);
    const whiteKeyWidth = width / whiteKeyCount;

    // Draw white key grid lines and shade black key areas
    let whiteKeyIndex = 0;
    for (let midiNote = startNote; midiNote <= endNote; midiNote++) {
      if (isBlackKey(midiNote)) {
        // Shade black key area
        const pos = getNoteXPosition(midiNote, startNote, whiteKeyCount);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(pos.x * width, 0, pos.width * width, height);
      } else {
        // Draw grid line at white key boundary
        const x = whiteKeyIndex * whiteKeyWidth;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
        whiteKeyIndex++;
      }
    }

    // Draw hit line
    const hitLineY = height * hitLinePosition;
    ctx.strokeStyle = '#0ea5e9'; // primary-500
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, hitLineY);
    ctx.lineTo(width, hitLineY);
    ctx.stroke();

    // Draw glow effect on hit line
    const gradient = ctx.createLinearGradient(0, hitLineY - 20, 0, hitLineY + 20);
    gradient.addColorStop(0, 'rgba(14, 165, 233, 0)');
    gradient.addColorStop(0.5, 'rgba(14, 165, 233, 0.3)');
    gradient.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, hitLineY - 20, width, 40);

    // Draw notes
    const visibleNotes = getVisibleNotes(width, height);

    visibleNotes.forEach((renderedNote) => {
      const { note, hit, x, y, width: w, height: h, hand } = renderedNote;

      let fillColor: string;
      let strokeColor: string;

      if (hit) {
        // Note has been hit - show result color
        fillColor = HIT_QUALITY_COLORS[hit.quality];
        strokeColor = fillColor;
      } else if (showHands) {
        // Show hand colors
        fillColor = HAND_COLORS[hand].fill;
        strokeColor = HAND_COLORS[hand].stroke;
      } else {
        fillColor = HAND_COLORS.both.fill;
        strokeColor = HAND_COLORS.both.stroke;
      }

      // Draw note rectangle with rounded corners
      const radius = Math.min(4, w / 4);
      ctx.fillStyle = fillColor;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.roundRect(x + 1, y, w, h, radius);
      ctx.fill();
      ctx.stroke();

      // Add shine effect
      const shineGradient = ctx.createLinearGradient(x, y, x + w, y);
      shineGradient.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
      shineGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = shineGradient;
      ctx.beginPath();
      ctx.roundRect(x + 1, y, w, h / 2, radius);
      ctx.fill();
    });

    // Draw timing feedback for recent hits
    noteHits
      .filter((hit) => {
        const hitTime = hit.expectedNote.startTime;
        return currentTime - hitTime < 500; // Show for 500ms
      })
      .forEach((hit) => {
        // Get piano-style position for feedback text
        const pos = getNoteXPosition(hit.expectedNote.note, startNote, whiteKeyCount);
        const x = (pos.x + pos.width / 2) * width;
        const alpha = 1 - (currentTime - hit.expectedNote.startTime) / 500;

        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.font = 'bold 12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        let text = '';
        if (hit.quality === 'perfect') text = 'Perfect!';
        else if (hit.quality === 'great') text = 'Great!';
        else if (hit.quality === 'good') text = 'Good';
        else if (hit.quality === 'miss') text = 'Miss';

        ctx.fillText(text, x, hitLineY + 30);
      });
  }, [
    notes,
    noteHits,
    currentTime,
    startNote,
    endNote,
    hitLinePosition,
    showHands,
    getVisibleNotes,
  ]);

  // Animation loop
  useEffect(() => {
    let animationId: number;

    const animate = () => {
      draw();
      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [draw]);

  return (
    <div
      ref={containerRef}
      className={cn('relative w-full h-full overflow-hidden rounded-lg', className)}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 piano-roll-canvas"
      />
    </div>
  );
}
