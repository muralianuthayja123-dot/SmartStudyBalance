'use client';
import { SettingsDialog } from '@/components/settings-dialog';
import type { TimerSettings } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DEFAULT_TIMER_SETTINGS } from '@/lib/constants';

type SettingsPageProps = {
  settings?: TimerSettings;
  onSettingsChange?: (settings: TimerSettings) => void;
}

export default function SettingsPage({ settings = DEFAULT_TIMER_SETTINGS, onSettingsChange = () => {} }: SettingsPageProps) {

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 font-headline">Settings</h2>
      <p className="text-muted-foreground mb-6">
        Customize your Pomodoro timer and application preferences.
      </p>
      <Card>
        <CardHeader>
          <CardTitle>Timer Durations</CardTitle>
          <CardDescription>
            Set the length (in minutes) for your study sessions and breaks.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SettingsDialog settings={settings} onSettingsChange={onSettingsChange} />
        </CardContent>
      </Card>
    </div>
  );
}
