'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { SessionType, TimerSettings } from '@/lib/types';

type UseTimerProps = {
  settings: TimerSettings;
  onSessionEnd: (completedSessionType: SessionType) => void;
};

export function useTimer({ settings, onSessionEnd }: UseTimerProps) {
  const [sessionType, setSessionType] = useState<SessionType>('pomodoro');
  const [time, setTime] = useState(settings[sessionType] * 60);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Effect to handle the countdown timer
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTime(prevTime => {
          if (prevTime <= 1) {
            clearInterval(intervalRef.current!);
            setIsRunning(false);
            onSessionEnd(sessionType);
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, onSessionEnd, sessionType]);
  
  // Effect to update the timer's duration when settings or session type change.
  // This will now apply changes even if the timer is running.
  useEffect(() => {
    const newDuration = settings[sessionType] * 60;
    // Only reset the time if it's not already correct, to avoid unnecessary updates
    // and to respect the current countdown if the settings haven't changed for the current session type
    if (time > newDuration || !isRunning) {
        setTime(newDuration);
    }
  }, [settings, sessionType]);


  const resetTimer = useCallback((newSessionType?: SessionType) => {
    const type = newSessionType || sessionType;
    setIsRunning(false);
    setTime(settings[type] * 60);
    if(newSessionType) {
      setSessionType(newSessionType);
    }
  }, [settings, sessionType]);
  
  const handleSessionTypeChange = useCallback((newSessionType: SessionType) => {
    setSessionType(newSessionType);
    // When the user manually switches tabs, we reset the timer with the new duration.
    resetTimer(newSessionType);
  }, [resetTimer]);

  const startTimer = () => {
    if (time > 0) {
      setIsRunning(true);
    }
  };

  const pauseTimer = () => {
    setIsRunning(false);
  };
  
  return {
    time,
    isRunning,
    sessionType,
    startTimer,
    pauseTimer,
    resetTimer: () => resetTimer(),
    setSessionType: handleSessionTypeChange,
  };
}
