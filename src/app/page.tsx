'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTasks } from '@/hooks/use-tasks';
import { useTimer } from '@/hooks/use-timer';
import { useNotifications } from '@/hooks/use-notifications';
import type { SessionType, TimerSettings, Task } from '@/lib/types';
import { DEFAULT_TIMER_SETTINGS } from '@/lib/constants';
import { Header } from '@/components/header';
import { PomodoroTimer } from '@/components/pomodoro-timer';
import { TaskPlanner } from '@/components/task-planner';
import { ProgressTracker } from '@/components/progress-tracker';
import { AiBreakSuggestion } from '@/components/ai-break-suggestion';

type SessionLog = {
  date: string;
  count: number;
};

export default function Home() {
  const [settings, setSettings] = useState<TimerSettings>(DEFAULT_TIMER_SETTINGS);
  const [sessionLog, setSessionLog] = useState<SessionLog[]>([]);
  const { tasks, addTask, updateTask, deleteTask, toggleTaskCompletion } = useTasks();
  const [showAiSuggestion, setShowAiSuggestion] = useState(false);
  const { requestPermission, sendNotification } = useNotifications();
  const [isMounted, setIsMounted] = useState(false);

  const handleSessionEnd = useCallback((completedSessionType: SessionType) => {
    if (completedSessionType === 'pomodoro') {
      const today = new Date().toISOString().split('T')[0];
      setSessionLog(prevLog => {
        const todayLogIndex = prevLog.findIndex(log => log.date === today);
        let newLog = [...prevLog];
        if (todayLogIndex > -1) {
          newLog[todayLogIndex] = { ...newLog[todayLogIndex], count: newLog[todayLogIndex].count + 1 };
        } else {
          newLog.push({ date: today, count: 1 });
        }
        return newLog;
      });
      sendNotification('Work session over!', 'Time for a well-deserved break.');
      setShowAiSuggestion(true);
    } else {
       sendNotification('Break is over!', "Let's get back to it.");
    }

    const pomodorosToday = sessionLog.find(log => log.date === new Date().toISOString().split('T')[0])?.count ?? 0;
    const isLongBreak = (pomodorosToday + 1) % settings.longBreakInterval === 0;

    let nextSession: SessionType;
    if (completedSessionType === 'pomodoro') {
      nextSession = isLongBreak ? 'longBreak' : 'shortBreak';
    } else {
      nextSession = 'pomodoro';
    }
    setSessionType(nextSession);
  }, [sendNotification, settings.longBreakInterval, sessionLog, setSessionLog]);

  const { time, isRunning, sessionType, startTimer, pauseTimer, resetTimer, setSessionType } = useTimer({
    settings,
    onSessionEnd: handleSessionEnd,
  });

  useEffect(() => {
    setIsMounted(true);
    const storedSettings = localStorage.getItem('timerSettings');
    if (storedSettings) {
      setSettings(JSON.parse(storedSettings));
    }
    const storedSessionLog = localStorage.getItem('sessionLog');
    if (storedSessionLog) {
      setSessionLog(JSON.parse(storedSessionLog));
    }
    requestPermission();
  }, [requestPermission]);

  useEffect(() => {
    if(isMounted) {
      localStorage.setItem('timerSettings', JSON.stringify(settings));
    }
  }, [settings, isMounted]);

  useEffect(() => {
    if(isMounted) {
      localStorage.setItem('sessionLog', JSON.stringify(sessionLog));
    }
  }, [sessionLog, isMounted]);

  if (!isMounted) {
    return null; // or a loading skeleton
  }

  const completedTasksText = tasks.filter(t => t.completed).map(t => t.text).join(', ') || 'No tasks completed yet.';

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header settings={settings} onSettingsChange={setSettings} />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 grid auto-rows-max items-start gap-4">
            <PomodoroTimer
              time={time}
              isRunning={isRunning}
              sessionType={sessionType}
              onStartPause={isRunning ? pauseTimer : startTimer}
              onReset={resetTimer}
              onSessionTypeChange={setSessionType}
              settings={settings}
            />
            <ProgressTracker sessionLog={sessionLog} />
          </div>
          <div className="grid auto-rows-max items-start gap-4">
            <TaskPlanner
              tasks={tasks}
              onAddTask={addTask}
              onUpdateTask={updateTask}
              onDeleteTask={deleteTask}
              onToggleTask={toggleTaskCompletion}
            />
          </div>
        </div>
      </main>
      <AiBreakSuggestion
        open={showAiSuggestion}
        onOpenChange={setShowAiSuggestion}
        completedTasks={completedTasksText}
        sessionDuration={settings.pomodoro.toString()}
      />
    </div>
  );
}
