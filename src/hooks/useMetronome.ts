import { useState, useRef, useCallback, useEffect } from 'react';
import { audioEngine } from '../lib/audio/engine';

interface UseMetronomeOptions {
  tempo: number;
  beatsPerMeasure?: number;
  onBeat?: (beat: number, isAccent: boolean) => void;
}

export function useMetronome({
  tempo,
  beatsPerMeasure = 4,
  onBeat,
}: UseMetronomeOptions) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(0);
  
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const beatRef = useRef(0);
  const scheduleAheadRef = useRef(0.1); // Schedule 100ms ahead
  const nextBeatTimeRef = useRef(0);

  const msPerBeat = (60 / tempo) * 1000;

  const scheduleBeat = useCallback(() => {
    const currentTime = audioEngine.currentTime;
    
    // Schedule beats ahead of time for precise timing
    while (nextBeatTimeRef.current < currentTime + scheduleAheadRef.current) {
      const beat = beatRef.current % beatsPerMeasure;
      const isAccent = beat === 0;
      
      audioEngine.playMetronomeClick(nextBeatTimeRef.current, isAccent);
      
      beatRef.current++;
      nextBeatTimeRef.current += 60 / tempo;
    }
  }, [tempo, beatsPerMeasure]);

  const start = useCallback(async () => {
    if (!audioEngine.initialized) {
      await audioEngine.init();
    }

    beatRef.current = 0;
    nextBeatTimeRef.current = audioEngine.currentTime;
    
    setIsPlaying(true);
    setCurrentBeat(0);

    // Use a timer to trigger UI updates and scheduling
    intervalRef.current = setInterval(() => {
      scheduleBeat();
      
      // Calculate current beat for UI
      const currentTime = audioEngine.currentTime;
      const beatsElapsed = Math.floor((currentTime - nextBeatTimeRef.current + beatRef.current * (60 / tempo)) / (60 / tempo));
      const displayBeat = beatsElapsed % beatsPerMeasure;
      
      setCurrentBeat(displayBeat);
      onBeat?.(displayBeat, displayBeat === 0);
    }, 25); // Check every 25ms
  }, [tempo, beatsPerMeasure, scheduleBeat, onBeat]);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPlaying(false);
    setCurrentBeat(0);
  }, []);

  const toggle = useCallback(() => {
    if (isPlaying) {
      stop();
    } else {
      start();
    }
  }, [isPlaying, start, stop]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Update tempo while playing
  useEffect(() => {
    if (isPlaying && intervalRef.current) {
      // Tempo changed, restart scheduling
      stop();
      start();
    }
  }, [tempo]);

  return {
    isPlaying,
    currentBeat,
    start,
    stop,
    toggle,
    msPerBeat,
  };
}
