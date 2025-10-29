'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useTasks } from '@/hooks/use-tasks';
import { useTimer } from '@/hooks/use-timer';
import type { SessionType, TimerSettings, Task, TaskStatus } from '@/lib/types';
import { DEFAULT_TIMER_SETTINGS } from '@/lib/constants';
import { PomodoroTimer } from '@/components/pomodoro-timer';
import { TaskPlanner } from '@/components/task-planner';
import { AiBreakSuggestion } from '@/components/ai-break-suggestion';
import { AiTaskSuggestion } from '@/components/ai-task-suggestion';
import { useFirebase } from '@/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, History, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { isBefore, parseISO } from 'date-fns';

export default function DashboardPage() {
  const [settings, setSettings] = useState<TimerSettings>(DEFAULT_TIMER_SETTINGS);
  const { user, isUserLoading } = useFirebase();
  const { tasks, addTask, updateTask, deleteTask, setTaskStatus, bulkUpdateTasks } = useTasks(user?.uid);
  const [showAiSuggestion, setShowAiSuggestion] = useState(false);
  const [showAiTaskSuggestion, setShowAiTaskSuggestion] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  const handleSessionEnd = useCallback((completedSessionType: SessionType) => {
    if (completedSessionType === 'pomodoro') {
      if (activeTaskId) {
        setTaskStatus(activeTaskId, 'completed');
        setActiveTaskId(null);
      }
      setShowAiSuggestion(true);
    } else {
      setShowAiTaskSuggestion(true);
    }

    const pomodorosToday = 0; // Simplified for dashboard
    const isLongBreak = (pomodorosToday + 1) % settings.longBreakInterval === 0;

    let nextSession: SessionType;
    if (completedSessionType === 'pomodoro') {
      nextSession = isLongBreak ? 'longBreak' : 'shortBreak';
    } else {
      nextSession = 'pomodoro';
    }
    setSessionType(nextSession);
  }, [settings.longBreakInterval, activeTaskId, setTaskStatus]);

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
    const lastActiveTask = localStorage.getItem('activeTaskId');
    if (lastActiveTask) {
      setActiveTaskId(lastActiveTask);
    }
  }, []);

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('timerSettings', JSON.stringify(settings));
    }
  }, [settings, isMounted]);

  useEffect(() => {
    if (isMounted) {
      if (activeTaskId) {
        localStorage.setItem('activeTaskId', activeTaskId);
      } else {
        localStorage.removeItem('activeTaskId');
      }
    }
  }, [isMounted, activeTaskId]);

  const { overdueTasks, upcomingTasks, completedTasksToday } = useMemo(() => {
    const now = new Date();
    const pending = tasks.filter(t => t.status === 'pending');
    
    return {
      overdueTasks: pending.filter(t => t.deadline && isBefore(parseISO(t.deadline), now)),
      upcomingTasks: pending.filter(t => !t.deadline || !isBefore(parseISO(t.deadline), now)),
      completedTasksToday: tasks.filter(t => t.status === 'completed' && t.completedAt && new Date(t.completedAt.toDate()).toDateString() === new Date().toDateString()),
    }
  }, [tasks]);


  if (!isMounted || isUserLoading) {
    return null; // or a loading skeleton
  }

  const completedTasksText = tasks.filter(t => t.status === 'completed').map(t => t.text).join(', ') || 'No tasks completed yet.';
  
  const handleStartTask = (task: Task) => {
    setActiveTaskId(task.id);
    setSessionType('pomodoro');
    startTimer();
  };
  
  const handleTasksPrioritized = (prioritizedTasks: Task[]) => {
    bulkUpdateTasks(prioritizedTasks);
  };
  
  const activeTask = tasks.find(t => t.id === activeTaskId);
  
  return (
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
          activeTask={activeTask}
          onStartNext={() => setShowAiTaskSuggestion(true)}
        />
         {overdueTasks.length > 0 && (
          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-6 w-6" />
                Overdue Tasks
              </CardTitle>
              <CardDescription>
                These tasks have passed their deadline. It's best to address them first.
              </CardDescription>
            </CardHeader>
            <CardContent>
               <TaskPlanner
                  tasks={overdueTasks}
                  onAddTask={addTask}
                  onUpdateTask={updateTask}
                  onDeleteTask={deleteTask}
                  onSetTaskStatus={setTaskStatus}
                  onStartTask={handleStartTask}
                  activeTaskId={activeTaskId}
                  isCompact={true}
                />
            </CardContent>
          </Card>
        )}
      </div>
      <div className="grid auto-rows-max items-start gap-4 lg:col-span-1">
        <TaskPlanner
          tasks={upcomingTasks}
          onAddTask={addTask}
          onUpdateTask={updateTask}
          onDeleteTask={deleteTask}
          onSetTaskStatus={setTaskStatus}
          onStartTask={handleStartTask}
          activeTaskId={activeTaskId}
          isCompact={true}
        />
        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <CheckCircle2 className="h-6 w-6 text-green-500" />
              Completed Today
            </CardTitle>
            <CardDescription>
              A quick look at today's achievements.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {completedTasksToday.length > 0 ? (
              <ul className="space-y-2">
                {completedTasksToday.slice(0, 3).map(task => (
                  <li key={task.id} className="text-sm text-muted-foreground line-through">
                    {task.text}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No tasks completed yet today.</p>
            )}
            {completedTasksToday.length > 3 && (
              <p className="text-sm text-muted-foreground mt-2">
                + {completedTasksToday.length - 3} more
              </p>
            )}
             <Button asChild variant="link" className="p-0 h-auto mt-2">
              <Link href="/tasks">View All Tasks</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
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
        onStartTask={handleStartTask}
        onTasksPrioritized={handleTasksPrioritized}
      />
    </div>
  );
}
