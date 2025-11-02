'use client';

import { Play, Pause, RotateCcw, Forward, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatTime } from '@/lib/utils';
import type { SessionType, TimerSettings, Task } from '@/lib/types';
import { cn } from '@/lib/utils';
import { SettingsDialog } from './settings-dialog';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';

type PomodoroTimerProps = {
  time: number;
  isRunning: boolean;
  sessionType: SessionType;
  onStartPause: () => void;
  onReset: () => void;
  onSessionTypeChange: (sessionType: SessionType) => void;
  settings: TimerSettings;
  onSettingsChange: (newSettings: TimerSettings) => void;
  activeTask: Task | undefined;
  onStartNext: () => void;
};

const sessionTypeLabels: Record<SessionType, string> = {
  pomodoro: 'Pomodoro',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

export function PomodoroTimer({
  time,
  isRunning,
  sessionType,
  onStartPause,
  onReset,
  onSessionTypeChange,
  settings,
  onSettingsChange,
  activeTask,
  onStartNext,
}: PomodoroTimerProps) {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const totalDuration = (settings[sessionType] * 60);
  const progress = totalDuration > 0 ? (1 - time / totalDuration) * 100 : 0;
  const strokeDashoffset = 283 * (1 - progress / 100);

  const timerColorClass = sessionType === 'pomodoro' ? 'text-primary' : 'text-accent';
  
  const canStartTimer = !!activeTask || sessionType !== 'pomodoro';

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className='font-headline'>Timer</CardTitle>
             <Button variant="ghost" size="icon" onClick={() => setIsSettingsOpen(true)}>
                <Settings className="h-5 w-5" />
                <span className="sr-only">Timer Settings</span>
            </Button>
          </div>
          <Tabs value={sessionType} onValueChange={(value) => onSessionTypeChange(value as SessionType)}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="pomodoro">Pomodoro</TabsTrigger>
              <TabsTrigger value="shortBreak">Short Break</TabsTrigger>
              <TabsTrigger value="longBreak">Long Break</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-6 p-10">
          <div className="relative h-64 w-64">
            <svg className="h-full w-full" viewBox="0 0 100 100">
              <circle
                className="stroke-current text-muted"
                strokeWidth="7"
                cx="50"
                cy="50"
                r="45"
                fill="transparent"
              />
              <circle
                className={cn('stroke-current transition-all duration-300 ease-linear', timerColorClass)}
                strokeWidth="7"
                strokeLinecap="round"
                cx="50"
                cy="50"
                r="45"
                fill="transparent"
                strokeDasharray="283"
                strokeDashoffset={strokeDashoffset}
                transform="rotate(-90 50 50)"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-6xl font-bold tracking-tighter text-foreground">
                {formatTime(time)}
              </span>
              {activeTask && sessionType === 'pomodoro' ? (
                  <p className="mt-1 max-w-[150px] truncate text-sm font-medium text-primary" title={activeTask.text}>
                    {activeTask.text}
                  </p>
              ) : (
                  <p className="text-sm text-muted-foreground">{sessionTypeLabels[sessionType]}</p>
              )}
              
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button onClick={onStartPause} size="lg" className="w-32" disabled={!canStartTimer && !isRunning}>
              {isRunning ? <Pause className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />}
              {isRunning ? 'Pause' : 'Start'}
            </Button>
            <Button onClick={onReset} variant="outline" size="icon" aria-label="Reset Timer">
              <RotateCcw className="h-5 w-5" />
            </Button>
          </div>
          {!activeTask && sessionType === 'pomodoro' && (
            <div className='text-center'>
              <p className='text-sm text-muted-foreground'>Please select a task to begin a session.</p>
              <Button variant='link' className='h-auto p-0 mt-1' onClick={onStartNext}>
                Go to Dashboard to select a task
                <Forward className='ml-1 h-4 w-4' />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent>
           <DialogHeader>
              <DialogTitle>Timer Settings</DialogTitle>
              <DialogDescription>
                Customize your session durations.
              </DialogDescription>
            </DialogHeader>
            <SettingsDialog
              settings={settings}
              onSettingsChange={(newSettings) => {
                onSettingsChange(newSettings);
                setIsSettingsOpen(false); // Close dialog on save
              }}
            />
        </DialogContent>
      </Dialog>
    </>
  );
}
