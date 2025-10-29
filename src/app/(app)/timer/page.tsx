'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useTasks } from '@/hooks/use-tasks';
import { useTimer } from '@/hooks/use-timer';
import type { SessionType, TimerSettings } from '@/lib/types';
import { DEFAULT_TIMER_SETTINGS } from '@/lib/constants';
import { PomodoroTimer } from '@/components/pomodoro-timer';
import { AiBreakSuggestion } from '@/components/ai-break-suggestion';
import { useFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';

export default function TimerPage() {
  const { user, isUserLoading } = useFirebase();
  const { tasks, setTaskStatus } = useTasks(user?.uid);
  const [showAiSuggestion, setShowAiSuggestion] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [settings, setSettings] = useState<TimerSettings>(DEFAULT_TIMER_SETTINGS);
  const router = useRouter();

  // Effect to run only on the client
  useEffect(() => {
    // Load settings from localStorage
    const storedSettings = localStorage.getItem('timerSettings');
    if (storedSettings) {
      setSettings(JSON.parse(storedSettings));
    }
    
    // Load active task from localStorage
    const lastActiveTask = localStorage.getItem('activeTaskId');
    if (lastActiveTask) {
      setActiveTaskId(lastActiveTask);
    }
    
    // Listen for storage changes to sync settings
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'timerSettings' && event.newValue) {
        setSettings(JSON.parse(event.newValue));
      }
    };
    window.addEventListener('storage', handleStorageChange);

    // Start timer if flag is set
    const shouldStart = localStorage.getItem('startTimer');
    if (shouldStart === 'true') {
      // The startTimer function will be available after the useTimer hook has run
      // We'll call it in a separate effect that depends on the hook's functions
      // For now, we just ensure the local storage flag is cleared
      localStorage.removeItem('startTimer');
      // A bit of a hack, but we need to signal the timer to start
      // We can use a state for this or rely on the hook to pick it up.
      // Let's adjust useTimer to handle this.
    }

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const handleSessionEnd = useCallback((completedSessionType: SessionType) => {
      if (completedSessionType === 'pomodoro') {
        if (activeTaskId) {
          setTaskStatus(activeTaskId, 'completed');
          // Log session to localStorage
          const today = new Date().toDateString();
          const storedLog = localStorage.getItem('sessionLog');
          let sessionLog = storedLog ? JSON.parse(storedLog) : [];
          const todayLogIndex = sessionLog.findIndex((l: any) => l.date === today);

          const completedTaskIds = [activeTaskId];

          if (todayLogIndex > -1) {
            let updatedLog = { ...sessionLog[todayLogIndex] };
            updatedLog.count += 1;
            const existingTasks = Array.isArray(updatedLog.tasksCompleted) ? updatedLog.tasksCompleted : [];
            updatedLog.tasksCompleted = [...new Set([...existingTasks, ...completedTaskIds])];
            sessionLog[todayLogIndex] = updatedLog;
          } else {
            sessionLog.push({ date: today, count: 1, tasksCompleted: completedTaskIds });
          }
          localStorage.setItem('sessionLog', JSON.stringify(sessionLog));
          
          setActiveTaskId(null);
          localStorage.removeItem('activeTaskId');
        }
        setShowAiSuggestion(true);
      }
      
      const pomodorosToday = 0; // Simplified for dashboard
      const isLongBreak = (pomodorosToday + 1) % settings.longBreakInterval === 0;

      if (completedSessionType !== 'pomodoro') {
          router.push('/dashboard');
      }
  }, [activeTaskId, setTaskStatus, router, settings.longBreakInterval]);

  const { time, isRunning, sessionType, startTimer, pauseTimer, resetTimer, setSessionType } = useTimer({
    settings,
    onSessionEnd: handleSessionEnd,
  });

  // This effect starts the timer if the 'startTimer' flag was set
  useEffect(() => {
      const shouldStart = localStorage.getItem('startTimer');
      if (shouldStart === 'true') {
        startTimer();
        localStorage.removeItem('startTimer');
      }
  // We only want this to run once, but after startTimer is initialized.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startTimer]);
  
  const handleStartNextSession = (nextSession: SessionType) => {
    setSessionType(nextSession);
    setShowAiSuggestion(false);
    // The useTimer hook will automatically reset the time when sessionType changes.
    // We just push to the timer page to ensure the view is consistent.
    router.push('/timer');
  };

  const activeTask = useMemo(() => tasks.find(t => t.id === activeTaskId), [tasks, activeTaskId]);
  
  if (isUserLoading) {
    return null; // or a loading skeleton
  }

  const completedTasksText = tasks.filter(t => t.status === 'completed').map(t => t.text).join(', ') || 'No tasks completed yet.';
  
  const pomodorosToday = 0; // Simplified for dashboard
  const isLongBreak = (pomodorosToday + 1) % settings.longBreakInterval === 0;
  const nextSessionType = isLongBreak ? 'longBreak' : 'shortBreak';

  return (
    <div className="flex flex-col items-center justify-center h-full -mt-8">
      <PomodoroTimer
          time={time}
          isRunning={isRunning}
          sessionType={sessionType}
          onStartPause={isRunning ? pauseTimer : startTimer}
          onReset={resetTimer}
          onSessionTypeChange={setSessionType}
          settings={settings}
          activeTask={activeTask}
          onStartNext={() => router.push('/dashboard')}
        />
      <AiBreakSuggestion
        open={showAiSuggestion}
        onOpenChange={(open) => {
            if(!open) {
                // If the user closes the dialog, default to starting the next break
                handleStartNextSession(nextSessionType);
            } else {
                setShowAiSuggestion(open);
            }
        }}
        completedTasks={completedTasksText}
        sessionDuration={settings.pomodoro.toString()}
      />
    </div>
  );
}
