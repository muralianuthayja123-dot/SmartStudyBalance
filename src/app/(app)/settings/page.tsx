'use client';
import { useState, useEffect } from 'react';
import { SettingsDialog } from '@/components/settings-dialog';
import { DEFAULT_TIMER_SETTINGS } from '@/lib/constants';
import type { TimerSettings } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function SettingsPage() {
  const [settings, setSettings] = useState<TimerSettings>(DEFAULT_TIMER_SETTINGS);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted) {
      const storedSettings = localStorage.getItem('timerSettings');
      if (storedSettings) {
        // Only update state if the stored settings are different
        // from the current state to avoid unnecessary renders.
        const parsedSettings = JSON.parse(storedSettings);
        if (JSON.stringify(parsedSettings) !== JSON.stringify(settings)) {
          setSettings(parsedSettings);
        }
      }
    }
  }, [isMounted, settings]);

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('timerSettings', JSON.stringify(settings));
    }
  }, [settings, isMounted]);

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
          <SettingsDialog settings={settings} onSettingsChange={setSettings}>
            {/* The dialog is now controlled from within the component */}
          </SettingsDialog>
        </CardContent>
      </Card>
    </div>
  );
}
