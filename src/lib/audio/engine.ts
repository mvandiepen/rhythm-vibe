/**
 * Audio Engine - Handles all audio playback using Web Audio API
 */

export class AudioEngine {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private metronomeGain: GainNode | null = null;
  private feedbackGain: GainNode | null = null;
  private isInitialized = false;

  /**
   * Initialize the audio context (must be called from user gesture)
   */
  async init(): Promise<void> {
    if (this.isInitialized) return;

    this.context = new AudioContext();
    
    // Create gain nodes
    this.masterGain = this.context.createGain();
    this.masterGain.connect(this.context.destination);
    
    this.metronomeGain = this.context.createGain();
    this.metronomeGain.connect(this.masterGain);
    
    this.feedbackGain = this.context.createGain();
    this.feedbackGain.connect(this.masterGain);

    // Resume context if suspended
    if (this.context.state === 'suspended') {
      await this.context.resume();
    }

    this.isInitialized = true;
  }

  /**
   * Get the current audio time
   */
  get currentTime(): number {
    return this.context?.currentTime ?? 0;
  }

  /**
   * Check if audio is initialized
   */
  get initialized(): boolean {
    return this.isInitialized;
  }

  /**
   * Set master volume (0-1)
   */
  setMasterVolume(volume: number): void {
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(
        Math.max(0, Math.min(1, volume)),
        this.context!.currentTime
      );
    }
  }

  /**
   * Set metronome volume (0-1)
   */
  setMetronomeVolume(volume: number): void {
    if (this.metronomeGain) {
      this.metronomeGain.gain.setValueAtTime(
        Math.max(0, Math.min(1, volume)),
        this.context!.currentTime
      );
    }
  }

  /**
   * Set feedback sound volume (0-1)
   */
  setFeedbackVolume(volume: number): void {
    if (this.feedbackGain) {
      this.feedbackGain.gain.setValueAtTime(
        Math.max(0, Math.min(1, volume)),
        this.context!.currentTime
      );
    }
  }

  /**
   * Play a metronome click
   */
  playMetronomeClick(time?: number, isAccent = false): void {
    if (!this.context || !this.metronomeGain) return;

    const playTime = time ?? this.context.currentTime;
    const frequency = isAccent ? 1000 : 800;
    const duration = 0.05;

    // Create oscillator for click
    const osc = this.context.createOscillator();
    const gainNode = this.context.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, playTime);

    gainNode.gain.setValueAtTime(0, playTime);
    gainNode.gain.linearRampToValueAtTime(isAccent ? 0.8 : 0.5, playTime + 0.002);
    gainNode.gain.exponentialRampToValueAtTime(0.001, playTime + duration);

    osc.connect(gainNode);
    gainNode.connect(this.metronomeGain);

    osc.start(playTime);
    osc.stop(playTime + duration);
  }

  /**
   * Play a success sound (for correct notes)
   */
  playSuccess(time?: number): void {
    if (!this.context || !this.feedbackGain) return;

    const playTime = time ?? this.context.currentTime;
    
    // Pleasant ascending tone
    const osc = this.context.createOscillator();
    const gainNode = this.context.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, playTime); // C5
    osc.frequency.setValueAtTime(659.25, playTime + 0.05); // E5

    gainNode.gain.setValueAtTime(0, playTime);
    gainNode.gain.linearRampToValueAtTime(0.3, playTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, playTime + 0.15);

    osc.connect(gainNode);
    gainNode.connect(this.feedbackGain);

    osc.start(playTime);
    osc.stop(playTime + 0.15);
  }

  /**
   * Play an error sound (for wrong notes)
   */
  playError(time?: number): void {
    if (!this.context || !this.feedbackGain) return;

    const playTime = time ?? this.context.currentTime;
    
    // Descending dissonant tone
    const osc1 = this.context.createOscillator();
    const osc2 = this.context.createOscillator();
    const gainNode = this.context.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(200, playTime);
    osc2.frequency.setValueAtTime(205, playTime); // Slight detuning for harsh sound

    gainNode.gain.setValueAtTime(0, playTime);
    gainNode.gain.linearRampToValueAtTime(0.15, playTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, playTime + 0.2);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(this.feedbackGain);

    osc1.start(playTime);
    osc2.start(playTime);
    osc1.stop(playTime + 0.2);
    osc2.stop(playTime + 0.2);
  }

  /**
   * Play a note with given MIDI note number
   */
  playNote(midiNote: number, velocity: number = 100, duration: number = 0.3, time?: number): void {
    if (!this.context || !this.masterGain) return;

    const playTime = time ?? this.context.currentTime;
    const frequency = 440 * Math.pow(2, (midiNote - 69) / 12);
    const volume = (velocity / 127) * 0.3;

    const osc = this.context.createOscillator();
    const gainNode = this.context.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequency, playTime);

    gainNode.gain.setValueAtTime(0, playTime);
    gainNode.gain.linearRampToValueAtTime(volume, playTime + 0.01);
    gainNode.gain.setValueAtTime(volume, playTime + duration - 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.001, playTime + duration);

    osc.connect(gainNode);
    gainNode.connect(this.masterGain);

    osc.start(playTime);
    osc.stop(playTime + duration);
  }

  /**
   * Schedule metronome clicks for a given tempo
   */
  scheduleMetronome(
    tempo: number,
    startTime: number,
    beats: number,
    beatsPerMeasure: number = 4
  ): void {
    const secondsPerBeat = 60 / tempo;

    for (let i = 0; i < beats; i++) {
      const isAccent = i % beatsPerMeasure === 0;
      const time = startTime + i * secondsPerBeat;
      this.playMetronomeClick(time, isAccent);
    }
  }

  /**
   * Dispose of audio resources
   */
  dispose(): void {
    if (this.context) {
      this.context.close();
      this.context = null;
      this.masterGain = null;
      this.metronomeGain = null;
      this.feedbackGain = null;
      this.isInitialized = false;
    }
  }
}

// Singleton instance
export const audioEngine = new AudioEngine();
