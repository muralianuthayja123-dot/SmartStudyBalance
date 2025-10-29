'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { SessionType, TimerSettings } from '@/lib/types';

type UseTimerProps = {
  settings: TimerSettings;
  onSessionEnd: (completedSessionType: SessionType) => void;
};

export function useTimer({ settings, onSessionEnd }: UseTimerProps) {
  const [sessionType, setSessionType] = useState<SessionType>('pomodoro');
  const [time, setTime] = useState(settings.pomodoro * 60);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // onSessionEnd is wrapped in useCallback in the parent, so this is stable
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
    } else if (!isRunning && intervalRef.current) {
        clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, onSessionEnd, sessionType]);
  
  const resetTimer = useCallback((newSessionType?: SessionType) => {
      const type = newSessionType || sessionType;
      setIsRunning(false);
      setTime(settings[type] * 60);
  }, [sessionType, settings]);

  useEffect(() => {
    // This effect now correctly depends on `settings` and `sessionType`.
    // The `resetTimer` function is stable due to its own useCallback.
    if (!isRunning) {
      setTime(settings[sessionType] * 60);
    }
  }, [settings, sessionType, isRunning]);
  
  const handleSessionTypeChange = useCallback((newSessionType: SessionType) => {
    setSessionType(newSessionType);
    resetTimer(newSessionType);
  }, [resetTimer]);


  const startTimer = () => {
    if(time > 0) {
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
