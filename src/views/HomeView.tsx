import { useEffect } from 'react';
import { Card, CardHeader, CardTitle, Button, Badge } from '../components/ui';
import { MidiDeviceSelector } from '../components/MidiDeviceSelector';
import { Metronome } from '../components/Metronome';
import { Piano } from '../components/Piano';
import { useMidi } from '../hooks/useMidi';
import { useUIStore } from '../stores/uiStore';
import { useExerciseStore } from '../stores/exerciseStore';
import { audioEngine } from '../lib/audio/engine';
import type { Hand } from '../types';

export function HomeView() {
  const { setView } = useUIStore();
  const { exercises } = useExerciseStore();
  const { activeNotes } = useMidi({
    onNoteOn: (event) => {
      // Play feedback sound
      if (audioEngine.initialized) {
        audioEngine.playNote(event.note, event.velocity, 0.1);
      }
    },
  });

  // Initialize audio on first interaction
  useEffect(() => {
    const initAudio = async () => {
      if (!audioEngine.initialized) {
        await audioEngine.init();
      }
    };

    const handleInteraction = () => {
      initAudio();
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('keydown', handleInteraction);
    };

    document.addEventListener('click', handleInteraction);
    document.addEventListener('keydown', handleInteraction);

    return () => {
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('keydown', handleInteraction);
    };
  }, []);

  // Convert activeNotes map to piano display format
  const pianoActiveNotes = new Map<number, { hand: Hand; velocity: number }>();
  activeNotes.forEach((event, note) => {
    pianoActiveNotes.set(note, {
      hand: event.channel === 0 ? 'left' : 'right',
      velocity: event.velocity,
    });
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-surface-100 mb-4">
          Welcome to Rhythm Trainer
        </h1>
        <p className="text-xl text-surface-400 max-w-2xl mx-auto">
          Improve your timing and hand independence with real-time MIDI exercises.
          Connect your keyboard and start practicing!
        </p>
      </div>

      {/* Quick Start */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
        <Card hover className="cursor-pointer" onClick={() => setView('exercises')}>
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-lg bg-primary-900/50 text-primary-400">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-surface-100 mb-1">Start Practicing</h3>
              <p className="text-sm text-surface-400">
                Browse exercises or upload your own MIDI files
              </p>
              <Badge className="mt-2">{exercises.length} exercises</Badge>
            </div>
          </div>
        </Card>

        <Card hover className="cursor-pointer" onClick={() => setView('progress')}>
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-lg bg-accent-900/50 text-accent-400">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-surface-100 mb-1">View Progress</h3>
              <p className="text-sm text-surface-400">
                Track your improvement over time with charts
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-lg bg-green-900/50 text-green-400">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-surface-100 mb-1">Quick Tips</h3>
              <ul className="text-sm text-surface-400 space-y-1">
                <li>Start slow and build up speed</li>
                <li>Focus on timing accuracy first</li>
                <li>Practice difficult sections in isolation</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <MidiDeviceSelector />
        <Metronome />
      </div>

      {/* Live Piano Display */}
      <Card>
        <CardHeader>
          <CardTitle>Live Input</CardTitle>
          <span className="text-sm text-surface-400">
            Play your MIDI keyboard to see notes here
          </span>
        </CardHeader>
        <Piano
          activeNotes={pianoActiveNotes}
          showLabels={true}
        />
      </Card>

      {/* Feature Highlights */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <FeatureCard
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          title="Precise Timing"
          description="Measure your timing accuracy down to the millisecond"
        />
        <FeatureCard
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2M7 4h10M7 4H4a1 1 0 00-1 1v14a1 1 0 001 1h16a1 1 0 001-1V5a1 1 0 00-1-1h-3" />
            </svg>
          }
          title="Hand Independence"
          description="Practice polyrhythms and independent hand patterns"
        />
        <FeatureCard
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
          title="Track Progress"
          description="See your improvement with detailed metrics and charts"
        />
        <FeatureCard
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          }
          title="Adaptive Difficulty"
          description="Exercises adjust to your skill level automatically"
        />
      </div>
    </div>
  );
}

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <div className="text-center">
      <div className="inline-flex p-3 rounded-lg bg-surface-800 text-primary-400 mb-3">
        {icon}
      </div>
      <h3 className="font-semibold text-surface-100 mb-1">{title}</h3>
      <p className="text-sm text-surface-400">{description}</p>
    </div>
  );
}
