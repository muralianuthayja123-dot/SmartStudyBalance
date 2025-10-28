'use client';

import { Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatTime } from '@/lib/utils';
import type { SessionType, TimerSettings } from '@/lib/types';
import { cn } from '@/lib/utils';

type PomodoroTimerProps = {
  time: number;
  isRunning: boolean;
  sessionType: SessionType;
  onStartPause: () => void;
  onReset: () => void;
  onSessionTypeChange: (sessionType: SessionType) => void;
  settings: TimerSettings;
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
}: PomodoroTimerProps) {
  
  const totalDuration = (settings[sessionType] * 60);
  const progress = totalDuration > 0 ? (1 - time / totalDuration) * 100 : 0;
  const strokeDashoffset = 283 * (1 - progress / 100);

  const timerColorClass = sessionType === 'pomodoro' ? 'text-primary' : 'text-accent';

  return (
    <Card>
      <CardHeader>
        <CardTitle className='font-headline'>Timer</CardTitle>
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
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-6xl font-bold tracking-tighter text-foreground">
              {formatTime(time)}
            </span>
            <p className="text-sm text-muted-foreground">{sessionTypeLabels[sessionType]}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Button onClick={onStartPause} size="lg" className="w-32">
            {isRunning ? <Pause className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />}
            {isRunning ? 'Pause' : 'Start'}
          </Button>
          <Button onClick={onReset} variant="outline" size="icon" aria-label="Reset Timer">
            <RotateCcw className="h-5 w-5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
