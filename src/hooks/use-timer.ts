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
    
    // If the timer is not running, always reset to the new duration.
    if (!isRunning) {
        setTime(newDuration);
    } else {
        // If it is running, adjust the current time based on the change.
        // This prevents the timer from jumping unexpectedly.
        setTime(currentTime => {
            const oldDuration = (time > settings[sessionType] * 60) 
                ? time // If the old duration was longer, we can't know it, approximate with current time
                : settings[sessionType] * 60;
            const elapsed = oldDuration - currentTime;
            return Math.max(0, newDuration - elapsed);
        });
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
