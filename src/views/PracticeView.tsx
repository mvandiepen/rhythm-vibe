import { useState, useEffect, useCallback, useRef } from 'react';
import { Button, Card, CardHeader, CardTitle, Slider } from '../components/ui';
import { PianoRoll } from '../components/PianoRoll';
import { Piano } from '../components/Piano';
import { PerformanceMetrics } from '../components/PerformanceMetrics';
import { useMidi } from '../hooks/useMidi';
import { useExerciseStore } from '../stores/exerciseStore';
import { useSettingsStore } from '../stores/settingsStore';
import { useUIStore } from '../stores/uiStore';
import { audioEngine } from '../lib/audio/engine';
import { createNoteHit, calculatePerformanceMetrics } from '../lib/scoring/accuracy';
import { formatTime, cn } from '../lib/utils';
import type { Hand, NoteHit, ExerciseNote, MidiNoteEvent, PerformanceMetrics as Metrics } from '../types';

export function PracticeView() {
  const { currentExercise, session, setSessionState, addNoteHit, updateStreak, endSession, resetSession } = useExerciseStore();
  const { settings } = useSettingsStore();
  const { setView, addToast } = useUIStore();

  const [currentTime, setCurrentTime] = useState(0);
  const [tempo, setTempo] = useState(currentExercise?.tempo ?? 120);
  const [noteHits, setNoteHits] = useState<NoteHit[]>([]);
  const [countdownBeat, setCountdownBeat] = useState(0);
  
  const startTimeRef = useRef(0);
  const animationRef = useRef<number | undefined>(undefined);
  const processedNotesRef = useRef<Set<string>>(new Set());

  // Initialize audio on mount
  useEffect(() => {
    const initAudio = async () => {
      if (!audioEngine.initialized) {
        await audioEngine.init();
      }
      audioEngine.setMasterVolume(settings.audio.masterVolume);
      audioEngine.setMetronomeVolume(settings.audio.metronomeVolume);
      audioEngine.setFeedbackVolume(settings.audio.feedbackVolume);
    };
    initAudio();
  }, [settings.audio]);

  // MIDI input handler
  const handleNoteOn = useCallback((event: MidiNoteEvent) => {
    if (session?.state !== 'playing' || !currentExercise) return;

    const playTime = currentTime;
    
    // Find the closest expected note within the timing window
    const windowMs = settings.timing.goodWindow * 2; // Look within 2x the good window
    const expectedNote = currentExercise.notes.find((note) => {
      const key = `${note.note}-${Math.round(note.startTime)}`;
      if (processedNotesRef.current.has(key)) return false;
      
      const timeDiff = Math.abs(note.startTime - playTime);
      return note.note === event.note && timeDiff <= windowMs;
    });

    if (expectedNote) {
      const timingOffset = playTime - expectedNote.startTime;
      const hit = createNoteHit(expectedNote, event, timingOffset, settings.timing);
      
      setNoteHits((prev) => [...prev, hit]);
      addNoteHit(hit);
      updateStreak(hit.quality !== 'miss' && hit.noteAccurate);

      // Mark note as processed
      const key = `${expectedNote.note}-${Math.round(expectedNote.startTime)}`;
      processedNotesRef.current.add(key);

      // Play feedback
      if (hit.quality === 'perfect' || hit.quality === 'great') {
        audioEngine.playSuccess();
      } else if (hit.quality === 'miss' || !hit.noteAccurate) {
        audioEngine.playError();
      }
    } else {
      // Wrong note played
      audioEngine.playError();
    }
  }, [session?.state, currentExercise, currentTime, settings.timing, addNoteHit, updateStreak]);

  const { activeNotes } = useMidi({
    onNoteOn: handleNoteOn,
  });

  // Animation loop
  useEffect(() => {
    if (session?.state !== 'playing') return;

    const animate = () => {
      const elapsed = performance.now() - startTimeRef.current;
      setCurrentTime(elapsed);

      // Check for missed notes
      if (currentExercise) {
        currentExercise.notes.forEach((note) => {
          const key = `${note.note}-${Math.round(note.startTime)}`;
          if (processedNotesRef.current.has(key)) return;

          // If note time has passed beyond the good window, mark as miss
          if (elapsed > note.startTime + settings.timing.goodWindow) {
            const hit = createNoteHit(note, undefined, settings.timing.goodWindow + 1, settings.timing);
            setNoteHits((prev) => [...prev, hit]);
            addNoteHit(hit);
            updateStreak(false);
            processedNotesRef.current.add(key);
          }
        });

        // Check if exercise is complete
        if (elapsed >= currentExercise.duration + 1000) {
          endSession();
          setView('results');
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    startTimeRef.current = performance.now();
    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [session?.state, currentExercise, settings.timing, addNoteHit, updateStreak, endSession, setView]);

  // Countdown
  useEffect(() => {
    if (session?.state !== 'countdown') return;

    const countInBeats = settings.audio.countInBeats;
    const msPerBeat = (60 / tempo) * 1000;
    let beat = 0;

    const playBeat = () => {
      audioEngine.playMetronomeClick(undefined, beat === 0);
      setCountdownBeat(beat + 1);
      beat++;

      if (beat >= countInBeats) {
        setSessionState('playing');
      }
    };

    // Play first beat immediately
    playBeat();

    const interval = setInterval(playBeat, msPerBeat);

    return () => clearInterval(interval);
  }, [session?.state, tempo, settings.audio.countInBeats, setSessionState]);

  // Start practice
  const handleStart = useCallback(() => {
    if (!currentExercise) {
      addToast({ type: 'error', message: 'No exercise selected' });
      return;
    }

    setNoteHits([]);
    processedNotesRef.current.clear();
    setCurrentTime(0);
    setSessionState('countdown');
  }, [currentExercise, setSessionState, addToast]);

  // Pause/Resume
  const handlePauseResume = useCallback(() => {
    if (session?.state === 'playing') {
      setSessionState('paused');
    } else if (session?.state === 'paused') {
      setSessionState('playing');
      startTimeRef.current = performance.now() - currentTime;
    }
  }, [session?.state, currentTime, setSessionState]);

  // Stop
  const handleStop = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    resetSession();
    setNoteHits([]);
    processedNotesRef.current.clear();
    setCurrentTime(0);
  }, [resetSession]);

  // Back to exercises
  const handleBack = useCallback(() => {
    handleStop();
    setView('exercises');
  }, [handleStop, setView]);

  // Calculate live metrics
  const liveMetrics: Metrics = calculatePerformanceMetrics(
    noteHits,
    currentExercise?.notes.length ?? 0
  );

  // Convert active notes for piano display
  const pianoActiveNotes = new Map<number, { hand: Hand; velocity: number }>();
  activeNotes.forEach((event, note) => {
    pianoActiveNotes.set(note, {
      hand: event.channel === settings.midi.leftHandChannel ? 'left' : 'right',
      velocity: event.velocity,
    });
  });

  if (!currentExercise) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
        <h1 className="text-2xl font-bold text-surface-100 mb-4">No Exercise Selected</h1>
        <Button onClick={() => setView('exercises')}>Choose an Exercise</Button>
      </div>
    );
  }

  const isIdle = !session || session.state === 'idle';
  const isCountdown = session?.state === 'countdown';
  const isPlaying = session?.state === 'playing';
  const isPaused = session?.state === 'paused';

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* Top Bar */}
      <div className="flex-shrink-0 px-4 py-3 border-b border-surface-800 bg-surface-950">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={handleBack}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </Button>
            <div>
              <h1 className="font-semibold text-surface-100">{currentExercise.name}</h1>
              <p className="text-xs text-surface-400">
                {currentExercise.timeSignature.numerator}/{currentExercise.timeSignature.denominator} at {tempo} BPM
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Tempo control */}
            {isIdle && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-surface-400">Tempo:</span>
                <Slider
                  value={tempo}
                  min={40}
                  max={200}
                  step={5}
                  onChange={(e) => setTempo(parseInt(e.target.value))}
                  className="w-32"
                  showValue={false}
                />
                <span className="text-sm font-mono text-surface-100 w-16">{tempo} BPM</span>
              </div>
            )}

            {/* Time display */}
            {(isPlaying || isPaused) && (
              <div className="text-xl font-mono text-surface-100">
                {formatTime(currentTime)} / {formatTime(currentExercise.duration)}
              </div>
            )}

            {/* Controls */}
            <div className="flex items-center gap-2">
              {isIdle && (
                <Button onClick={handleStart}>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Start
                </Button>
              )}
              {(isPlaying || isPaused) && (
                <>
                  <Button variant="secondary" onClick={handlePauseResume}>
                    {isPaused ? (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <rect x="6" y="4" width="4" height="16" />
                        <rect x="14" y="4" width="4" height="16" />
                      </svg>
                    )}
                  </Button>
                  <Button variant="danger" onClick={handleStop}>
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <rect x="6" y="6" width="12" height="12" />
                    </svg>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Piano Roll + Piano Column (shared width for alignment) */}
        <div className="flex-1 flex flex-col">
          {/* Piano Roll */}
          <div className="flex-1 relative">
            {isCountdown && (
              <div className="absolute inset-0 flex items-center justify-center bg-surface-950/80 z-10">
                <div className="text-center">
                  <div className="text-8xl font-bold text-primary-400 animate-pulse">
                    {countdownBeat}
                  </div>
                  <p className="text-surface-400 mt-4">Get ready...</p>
                </div>
              </div>
            )}

            {isIdle && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <svg className="w-24 h-24 mx-auto text-surface-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h2 className="text-xl font-semibold text-surface-300 mb-2">Ready to Practice</h2>
                  <p className="text-surface-500">Press Start when you're ready</p>
                </div>
              </div>
            )}

            <PianoRoll
              notes={currentExercise.notes}
              noteHits={noteHits}
              currentTime={currentTime}
              duration={currentExercise.duration}
              showHands={settings.visual.showHands}
              className={cn(
                'h-full',
                isIdle && 'opacity-30'
              )}
            />
          </div>

          {/* Piano - same width as PianoRoll above for alignment */}
          <div className="flex-shrink-0 border-t border-surface-800 bg-surface-900 py-4">
            <Piano
              activeNotes={pianoActiveNotes}
              showLabels={true}
            />
          </div>
        </div>

        {/* Side Panel */}
        <div className="w-80 flex-shrink-0 border-l border-surface-800 overflow-y-auto p-4 space-y-4">
          <PerformanceMetrics
            metrics={liveMetrics}
            isLive={isPlaying || isPaused}
          />

          {/* Current Streak */}
          {(isPlaying || isPaused) && session && (
            <Card>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary-400">
                  {session.currentStreak}
                </div>
                <div className="text-sm text-surface-400">Current Streak</div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
