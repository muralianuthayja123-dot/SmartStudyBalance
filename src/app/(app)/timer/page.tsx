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
  const [settings, setSettings] = useState<TimerSettings>(DEFAULT_TIMER_SETTINGS);
  const { user, isUserLoading } = useFirebase();
  const { tasks, setTaskStatus } = useTasks(user?.uid);
  const [showAiSuggestion, setShowAiSuggestion] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const router = useRouter();

  const { time, isRunning, sessionType, startTimer, pauseTimer, resetTimer, setSessionType } = useTimer({
    settings,
    onSessionEnd: useCallback((completedSessionType: SessionType) => {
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
        const nextSessionType = isLongBreak ? 'longBreak' : 'shortBreak';

        if (completedSessionType !== 'pomodoro') {
            router.push('/dashboard');
        } else {
          // After a pomodoro, we might show a suggestion, then move to a break.
          // The logic to start the next session is handled in `handleStartNextSession`
        }
    }, [activeTaskId, setTaskStatus, router, settings.longBreakInterval]),
  });

  // This effect runs only once on the client to set the mounted state.
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // This effect runs once after mounting to load initial data from localStorage.
  useEffect(() => {
    if (isMounted) {
      const storedSettings = localStorage.getItem('timerSettings');
      if (storedSettings) {
        setSettings(JSON.parse(storedSettings));
      }
      const lastActiveTask = localStorage.getItem('activeTaskId');
      if (lastActiveTask) {
        setActiveTaskId(lastActiveTask);
      }
      
      const shouldStart = localStorage.getItem('startTimer');
      if (shouldStart === 'true') {
        startTimer();
        localStorage.removeItem('startTimer');
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMounted]);

  // This effect synchronizes settings changes to localStorage.
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('timerSettings', JSON.stringify(settings));
    }
  }, [settings, isMounted]);
  
  const handleStartNextSession = (nextSession: SessionType) => {
    setSessionType(nextSession);
    setShowAiSuggestion(false);
    // After setting the next session, we should start the timer for it
    // But let's let the user do that manually from the timer interface.
    // The timer will reset to the new duration automatically.
    router.push('/timer');
  };

  const activeTask = useMemo(() => tasks.find(t => t.id === activeTaskId), [tasks, activeTaskId]);
  
  if (!isMounted || isUserLoading) {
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
