'use client';
import { useState, useEffect } from 'react';
import { SettingsDialog } from '@/components/settings-dialog';
import type { TimerSettings } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DEFAULT_TIMER_SETTINGS } from '@/lib/constants';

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
        try {
          setSettings(JSON.parse(storedSettings));
        } catch (error) {
          console.error("Failed to parse timer settings from localStorage", error);
        }
      }
    }
  }, [isMounted]);

  const handleSettingsChange = (newSettings: TimerSettings) => {
    setSettings(newSettings);
    if (isMounted) {
      localStorage.setItem('timerSettings', JSON.stringify(newSettings));
       // Dispatch a storage event to notify other tabs/windows
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'timerSettings',
        newValue: JSON.stringify(newSettings),
      }));
    }
  };

  if (!isMounted) {
    return null; // or a loading skeleton
  }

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
          <SettingsDialog settings={settings} onSettingsChange={handleSettingsChange} />
        </CardContent>
      </Card>
    </div>
  );
}
