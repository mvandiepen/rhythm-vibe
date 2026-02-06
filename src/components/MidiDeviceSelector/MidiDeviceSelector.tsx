import { useMidi } from '../../hooks/useMidi';
import { Card, CardHeader, CardTitle, Button, Select } from '../ui';
import { cn } from '../../lib/utils';

export function MidiDeviceSelector() {
  const {
    isSupported,
    isConnected,
    error,
    devices,
    selectedDeviceId,
    selectDevice,
    refreshDevices,
  } = useMidi();

  if (!isSupported) {
    return (
      <Card className="border-error/50">
        <CardHeader>
          <CardTitle>MIDI Not Supported</CardTitle>
        </CardHeader>
        <p className="text-surface-400 text-sm">
          Web MIDI API is not supported in this browser. Please use Chrome, Edge, or Opera.
        </p>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-error/50">
        <CardHeader>
          <CardTitle>MIDI Error</CardTitle>
        </CardHeader>
        <p className="text-error text-sm mb-3">{error}</p>
        <Button variant="secondary" size="sm" onClick={refreshDevices}>
          Retry
        </Button>
      </Card>
    );
  }

  const deviceOptions = devices.map((device) => ({
    value: device.id,
    label: `${device.name} (${device.manufacturer})`,
    disabled: device.state === 'disconnected',
  }));

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CardTitle>MIDI Device</CardTitle>
          <div
            className={cn(
              'w-2 h-2 rounded-full',
              isConnected && selectedDeviceId ? 'bg-success' : 'bg-surface-500'
            )}
          />
        </div>
        <Button variant="ghost" size="sm" onClick={refreshDevices}>
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </Button>
      </CardHeader>

      {devices.length === 0 ? (
        <p className="text-surface-400 text-sm">
          No MIDI devices found. Connect a MIDI keyboard and click refresh.
        </p>
      ) : (
        <Select
          options={deviceOptions}
          value={selectedDeviceId || ''}
          onChange={(e) => selectDevice(e.target.value || null)}
          placeholder="Select a MIDI device"
        />
      )}
    </Card>
  );
}
