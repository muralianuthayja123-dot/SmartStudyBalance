'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useTasks } from '@/hooks/use-tasks';
import { useTimer } from '@/hooks/use-timer';
import type { SessionType, TimerSettings, Task, TaskStatus } from '@/lib/types';
import { DEFAULT_TIMER_SETTINGS } from '@/lib/constants';
import { Header } from '@/components/header';
import { PomodoroTimer } from '@/components/pomodoro-timer';
import { TaskPlanner } from '@/components/task-planner';
import { ProgressTracker } from '@/components/progress-tracker';
import { AiBreakSuggestion } from '@/components/ai-break-suggestion';
import { AiTaskSuggestion } from '@/components/ai-task-suggestion';
import { useToast } from '@/hooks/use-toast';
import { differenceInHours, parseISO } from 'date-fns';
import { useFirebase } from '@/firebase';
import { useNotifications } from '@/hooks/use-notifications';

type SessionLog = {
  date: string;
  count: number;
  tasksCompleted: string[];
};

export default function Home() {
  const [settings, setSettings] = useState<TimerSettings>(DEFAULT_TIMER_SETTINGS);
  const [sessionLog, setSessionLog] = useState<SessionLog[]>([]);
  const { user, isUserLoading } = useFirebase();
  const { tasks, addTask, updateTask, deleteTask, setTaskStatus, bulkUpdateTasks } = useTasks(user?.uid);
  const [showAiSuggestion, setShowAiSuggestion] = useState(false);
  const [showAiTaskSuggestion, setShowAiTaskSuggestion] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const { toast } = useToast();
  const { sendNotification } = useNotifications();


  const handleSessionEnd = useCallback((completedSessionType: SessionType) => {
    if (completedSessionType === 'pomodoro') {
      const today = new Date().toISOString().split('T')[0];
      const completedTasksDuringSession = tasks.filter(t => t.status === 'completed' && !sessionLog.flatMap(l => l.tasksCompleted).includes(t.id)).map(t => t.text);
      
      setSessionLog(prevLog => {
        const todayLogIndex = prevLog.findIndex(log => log.date === today);
        let newLog = [...prevLog];
        const completedTaskIds = tasks.filter(t => t.status === 'completed').map(t => t.id);

        if (todayLogIndex > -1) {
          const updatedLog = { ...newLog[todayLogIndex] };
          updatedLog.count += 1;
          updatedLog.tasksCompleted = [...new Set([...updatedLog.tasksCompleted, ...completedTaskIds])];
          newLog[todayLogIndex] = updatedLog;
        } else {
          newLog.push({ date: today, count: 1, tasksCompleted: completedTaskIds });
        }
        return newLog;
      });

      sendNotification('Work session over!', `You completed: ${completedTasksDuringSession.join(', ') || 'a pomodoro session'}. Time for a break.`);
      setShowAiSuggestion(true);
    } else {
       sendNotification('Break is over!', "Let's get back to it.");
       setShowAiTaskSuggestion(true);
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
  }, [settings.longBreakInterval, sessionLog, setSessionLog, tasks, sendNotification]);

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
  }, []);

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

  useEffect(() => {
    const checkDeadlines = () => {
      tasks.forEach(task => {
        if (task.deadline && task.status === 'pending') {
          const hoursLeft = differenceInHours(parseISO(task.deadline), new Date());
          if (hoursLeft > 0 && hoursLeft <= 24) {
            toast({
              title: 'Deadline Approaching!',
              description: `Task "${task.text}" is due in less than 24 hours.`,
            });
          }
        }
      });
    };

    const intervalId = setInterval(checkDeadlines, 1000 * 60 * 60); // Check every hour
    return () => clearInterval(intervalId);
  }, [tasks, toast]);


  if (!isMounted || isUserLoading) {
    return null; // or a loading skeleton
  }

  const completedTasksText = tasks.filter(t => t.status === 'completed').map(t => t.text).join(', ') || 'No tasks completed yet.';
  
  const startSuggestedTask = (suggestedTask: Task) => {
    setSessionType('pomodoro');
    // Potentially highlight the suggested task in the planner
    console.log("Starting suggested task:", suggestedTask);
    startTimer();
  };
  
  const handleTasksPrioritized = (prioritizedTasks: Task[]) => {
    // This function will be called by the AI suggestion component
    // with the newly sorted and prioritized list of tasks.
    bulkUpdateTasks(prioritizedTasks);
  };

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
            <ProgressTracker sessionLog={sessionLog} tasks={tasks} />
          </div>
          <div className="grid auto-rows-max items-start gap-4">
            <TaskPlanner
              tasks={tasks}
              onAddTask={addTask}
              onUpdateTask={updateTask}
              onDeleteTask={deleteTask}
              onSetTaskStatus={setTaskStatus}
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
       <AiTaskSuggestion
        open={showAiTaskSuggestion}
        onOpenChange={setShowAiTaskSuggestion}
        tasks={tasks}
        onStartTask={startSuggestedTask}
        onTasksPrioritized={handleTasksPrioritized}
      />
    </div>
  );
}
