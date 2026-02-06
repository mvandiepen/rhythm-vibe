import { Card, CardHeader, CardTitle, Button, Slider, Select } from '../ui';
import { MidiDeviceSelector } from '../MidiDeviceSelector';
import { useSettingsStore } from '../../stores/settingsStore';
import { useUIStore } from '../../stores/uiStore';

export function Settings() {
  const { settings, updateAudioSettings, updateVisualSettings, updateTimingSettings, resetSettings } = useSettingsStore();
  const { isSettingsOpen, setSettingsOpen } = useUIStore();

  if (!isSettingsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setSettingsOpen(false)}
      />

      {/* Modal */}
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4 bg-surface-900 rounded-xl border border-surface-800 shadow-xl">
        {/* Header */}
        <div className="sticky top-0 bg-surface-900 border-b border-surface-800 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-surface-100">Settings</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSettingsOpen(false)}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>

        <div className="p-6 space-y-6">
          {/* MIDI Settings */}
          <section>
            <h3 className="text-lg font-semibold text-surface-100 mb-4">MIDI</h3>
            <MidiDeviceSelector />
          </section>

          {/* Audio Settings */}
          <section>
            <h3 className="text-lg font-semibold text-surface-100 mb-4">Audio</h3>
            <Card padding="lg">
              <div className="space-y-4">
                <Slider
                  label="Master Volume"
                  value={settings.audio.masterVolume * 100}
                  min={0}
                  max={100}
                  step={5}
                  onChange={(e) => updateAudioSettings({ masterVolume: parseInt(e.target.value) / 100 })}
                  formatValue={(v) => `${v}%`}
                />

                <Slider
                  label="Metronome Volume"
                  value={settings.audio.metronomeVolume * 100}
                  min={0}
                  max={100}
                  step={5}
                  onChange={(e) => updateAudioSettings({ metronomeVolume: parseInt(e.target.value) / 100 })}
                  formatValue={(v) => `${v}%`}
                />

                <Slider
                  label="Feedback Volume"
                  value={settings.audio.feedbackVolume * 100}
                  min={0}
                  max={100}
                  step={5}
                  onChange={(e) => updateAudioSettings({ feedbackVolume: parseInt(e.target.value) / 100 })}
                  formatValue={(v) => `${v}%`}
                />

                <Select
                  label="Metronome Sound"
                  value={settings.audio.metronomeSound}
                  onChange={(e) => updateAudioSettings({ metronomeSound: e.target.value as 'click' | 'woodblock' | 'beep' })}
                  options={[
                    { value: 'click', label: 'Click' },
                    { value: 'woodblock', label: 'Woodblock' },
                    { value: 'beep', label: 'Beep' },
                  ]}
                />

                <Slider
                  label="Count-in Beats"
                  value={settings.audio.countInBeats}
                  min={0}
                  max={8}
                  step={1}
                  onChange={(e) => updateAudioSettings({ countInBeats: parseInt(e.target.value) })}
                  formatValue={(v) => `${v} beats`}
                />
              </div>
            </Card>
          </section>

          {/* Visual Settings */}
          <section>
            <h3 className="text-lg font-semibold text-surface-100 mb-4">Visual</h3>
            <Card padding="lg">
              <div className="space-y-4">
                <Slider
                  label="Note Speed"
                  value={settings.visual.noteSpeed * 100}
                  min={10}
                  max={100}
                  step={5}
                  onChange={(e) => updateVisualSettings({ noteSpeed: parseInt(e.target.value) / 100 })}
                  formatValue={(v) => `${v}%`}
                />

                <div className="flex items-center justify-between">
                  <span className="text-sm text-surface-300">Show Hand Colors</span>
                  <button
                    onClick={() => updateVisualSettings({ showHands: !settings.visual.showHands })}
                    className={`w-12 h-6 rounded-full transition-colors ${
                      settings.visual.showHands ? 'bg-primary-600' : 'bg-surface-700'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      settings.visual.showHands ? 'translate-x-6' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-surface-300">Show Timing Feedback</span>
                  <button
                    onClick={() => updateVisualSettings({ showTimingFeedback: !settings.visual.showTimingFeedback })}
                    className={`w-12 h-6 rounded-full transition-colors ${
                      settings.visual.showTimingFeedback ? 'bg-primary-600' : 'bg-surface-700'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      settings.visual.showTimingFeedback ? 'translate-x-6' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>
              </div>
            </Card>
          </section>

          {/* Timing Settings */}
          <section>
            <h3 className="text-lg font-semibold text-surface-100 mb-4">Timing Windows</h3>
            <Card padding="lg">
              <div className="space-y-4">
                <Slider
                  label="Perfect Window"
                  value={settings.timing.perfectWindow}
                  min={10}
                  max={50}
                  step={5}
                  onChange={(e) => updateTimingSettings({ perfectWindow: parseInt(e.target.value) })}
                  formatValue={(v) => `${v}ms`}
                />

                <Slider
                  label="Great Window"
                  value={settings.timing.greatWindow}
                  min={30}
                  max={100}
                  step={5}
                  onChange={(e) => updateTimingSettings({ greatWindow: parseInt(e.target.value) })}
                  formatValue={(v) => `${v}ms`}
                />

                <Slider
                  label="Good Window"
                  value={settings.timing.goodWindow}
                  min={50}
                  max={200}
                  step={10}
                  onChange={(e) => updateTimingSettings({ goodWindow: parseInt(e.target.value) })}
                  formatValue={(v) => `${v}ms`}
                />

                <p className="text-xs text-surface-500">
                  Notes played within these timing windows will be graded accordingly. 
                  Smaller windows = stricter timing requirements.
                </p>
              </div>
            </Card>
          </section>

          {/* Reset */}
          <section className="pt-4 border-t border-surface-800">
            <Button
              variant="danger"
              onClick={() => {
                resetSettings();
              }}
            >
              Reset All Settings
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}
