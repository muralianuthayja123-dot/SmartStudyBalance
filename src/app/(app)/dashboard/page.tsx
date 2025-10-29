'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTasks } from '@/hooks/use-tasks';
import type { Task } from '@/lib/types';
import { TaskPlanner } from '@/components/task-planner';
import { AiTaskSuggestion } from '@/components/ai-task-suggestion';
import { useFirebase } from '@/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, Lightbulb, AlertTriangle, SkipForwardIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { isBefore, parseISO, isToday } from 'date-fns';
import { OverdueTasksDialog } from '@/components/overdue-tasks-dialog';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isUserLoading } = useFirebase();
  const { tasks, addTask, updateTask, deleteTask, setTaskStatus, bulkUpdateTasks } = useTasks(user?.uid);
  const [showAiTaskSuggestion, setShowAiTaskSuggestion] = useState(false);
  const [showOverdueDialog, setShowOverdueDialog] = useState(false);

  const { overdueTasks, upcomingTasks, completedTasksToday, skippedTasks } = useMemo(() => {
    const now = new Date();
    const pending = tasks.filter(t => t.status === 'pending');
    
    return {
      overdueTasks: pending.filter(t => t.deadline && isBefore(parseISO(t.deadline), now)),
      upcomingTasks: pending.filter(t => !t.deadline || !isBefore(parseISO(t.deadline), now)),
      completedTasksToday: tasks.filter(t => {
        if (t.status !== 'completed' || !t.completedAt) return false;
        // Firebase Timestamps need to be converted to JS Dates
        const completionDate = (t.completedAt as any).toDate ? (t.completedAt as any).toDate() : new Date((t.completedAt as any).seconds * 1000);
        return isToday(completionDate);
      }),
      skippedTasks: tasks.filter(t => t.status === 'skipped'),
    }
  }, [tasks]);

  useEffect(() => {
    if (overdueTasks.length > 0) {
      // Small delay to ensure it doesn't pop up immediately on load
      const timer = setTimeout(() => setShowOverdueDialog(true), 1000);
      return () => clearTimeout(timer);
    }
  }, [overdueTasks.length]);

  if (isUserLoading) {
    return null; // or a loading skeleton
  }
  
  const handleStartTask = (task: Task) => {
    localStorage.setItem('activeTaskId', task.id);
    localStorage.setItem('startTimer', 'true');
    router.push('/timer');
  };
  
  const handleTasksPrioritized = (prioritizedTasks: Task[]) => {
    bulkUpdateTasks(prioritizedTasks);
  };
  
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <div className="lg:col-span-2 grid auto-rows-max items-start gap-6">
        <Card>
           <CardHeader>
              <CardTitle className="font-headline text-2xl">Welcome Back, {user?.displayName}!</CardTitle>
              <CardDescription>
                Here's what your schedule looks like. Ready to get started?
              </CardDescription>
            </CardHeader>
            <CardContent className="flex items-center gap-4">
                 <Button onClick={() => setShowAiTaskSuggestion(true)}>
                    <Lightbulb className="mr-2 h-4 w-4" />
                    Generate a New Schedule
                </Button>
            </CardContent>
        </Card>

        {overdueTasks.length > 0 && (
          <TaskPlanner
            tasks={overdueTasks}
            onAddTask={addTask}
            onUpdateTask={updateTask}
            onDeleteTask={deleteTask}
            onSetTaskStatus={setTaskStatus}
            onStartTask={handleStartTask}
            isCompact={false}
            hideAddTask={true}
            title="Overdue Tasks"
            description="These tasks have passed their deadline. It's best to address them as soon as possible."
            cardClassName="border-destructive"
          />
        )}
        
         <TaskPlanner
          tasks={upcomingTasks}
          onAddTask={addTask}
          onUpdateTask={updateTask}
          onDeleteTask={deleteTask}
          onSetTaskStatus={setTaskStatus}
          onStartTask={handleStartTask}
          isCompact={false}
          title="Upcoming Tasks"
          description="Your AI-prioritized list of upcoming tasks. Select a task to begin."
        />
      </div>

      <div className="space-y-6 lg:col-span-1">
        <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2 text-destructive">
                  <AlertTriangle className="h-6 w-6" />
                  Overdue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold">{overdueTasks.length}</div>
                 <p className="text-xs text-muted-foreground">tasks need attention</p>
              </CardContent>
            </Card>
             <Card>
              <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2 text-yellow-500">
                  <SkipForwardIcon className="h-6 w-6" />
                  Skipped
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold">{skippedTasks.length}</div>
                <p className="text-xs text-muted-foreground">tasks postponed</p>
              </CardContent>
            </Card>
        </div>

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
      
      <AiTaskSuggestion
        open={showAiTaskSuggestion}
        onOpenChange={setShowAiTaskSuggestion}
        tasks={tasks}
        onStartTask={handleStartTask}
        onTasksPrioritized={handleTasksPrioritized}
      />
      <OverdueTasksDialog
        open={showOverdueDialog}
        onOpenChange={setShowOverdueDialog}
        tasks={overdueTasks}
        onAddTask={addTask}
        onUpdateTask={updateTask}
        onDeleteTask={deleteTask}
        onSetTaskStatus={setTaskStatus}
        onStartTask={handleStartTask}
      />
    </div>
  );
}
