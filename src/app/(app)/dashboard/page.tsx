'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTasks } from '@/hooks/use-tasks';
import type { Task } from '@/lib/types';
import { TaskPlanner } from '@/components/task-planner';
import { AiTaskSuggestion } from '@/components/ai-task-suggestion';
import { useFirebase } from '@/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, Lightbulb, AlertTriangle, SkipForwardIcon, BrainCircuit, Clock, TrendingUp, ListChecks } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { isBefore, parseISO, isToday, startOfDay } from 'date-fns';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isUserLoading } = useFirebase();
  const { tasks, addTask, updateTask, deleteTask, setTaskStatus, bulkUpdateTasks } = useTasks(user?.uid);
  const [showAiTaskSuggestion, setShowAiTaskSuggestion] = useState(false);

  const { overdueTasks, upcomingTasks, completedTasksToday, skippedTasks } = useMemo(() => {
    const today = startOfDay(new Date());
    const pending = tasks.filter(t => t.status === 'pending');
    
    return {
      overdueTasks: pending.filter(t => t.deadline && isBefore(parseISO(t.deadline), today)),
      upcomingTasks: pending.filter(t => !t.deadline || !isBefore(parseISO(t.deadline), today)),
      completedTasksToday: tasks.filter(t => {
        if (t.status !== 'completed' || !t.completedAt) return false;
        // Firebase Timestamps need to be converted to JS Dates
        const completionDate = (t.completedAt as any).toDate ? (t.completedAt as any).toDate() : new Date((t.completedAt as any).seconds * 1000);
        return isToday(completionDate);
      }),
      skippedTasks: tasks.filter(t => t.status === 'skipped'),
    }
  }, [tasks]);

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
    <>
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
      </div>

      <div className="max-w-4xl mx-auto mt-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold font-headline text-primary">
            Welcome to SmartStudyBalance
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Your intelligent partner for focused, balanced, and productive study sessions.
          </p>
        </div>

        <div className="grid gap-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl font-headline">What is SmartStudyBalance?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                SmartStudyBalance is an AI-powered web application designed to help you optimize your study habits using the proven Pomodoro Technique. It goes beyond a simple timer by integrating intelligent features that help you prioritize tasks, take effective breaks, and track your progress over time. Our goal is to help you find a sustainable balance between focused work and necessary rest, preventing burnout and maximizing learning.
              </p>
            </CardContent>
          </Card>

          <div>
            <h2 className="text-3xl font-bold font-headline text-center mb-8">
              Key Features
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 font-headline">
                    <Lightbulb className="text-primary" />
                    AI-Powered Task Scheduling
                  </CardTitle>
                  <CardDescription>
                    Let our AI organize your to-do list for you.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Feeling overwhelmed? Simply input your tasks, and our AI will analyze their descriptions and deadlines to generate a prioritized schedule. It identifies the most critical task to tackle next, helping you build momentum and stay focused on what truly matters.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 font-headline">
                    <Clock className="text-primary" />
                    Customizable Pomodoro Timer
                  </CardTitle>
                  <CardDescription>
                    Work in focused bursts tailored to your rhythm.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    The core of the app is a fully customizable Pomodoro timer. You can set the duration for your study sessions (Pomodoros), short breaks, and long breaks. Your preferences are automatically saved, ensuring a consistent experience every time you log in.
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 font-headline">
                    <BrainCircuit className="text-primary" />
                    Smart Break Suggestions
                  </CardTitle>
                  <CardDescription>
                    Recharge your mind with AI-driven recommendations.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    After a focused study session, the AI suggests a personalized break activity. It considers the tasks you've completed and the time of day to recommend a short, effective way to rest and recharge, ensuring you come back to your next session refreshed.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 font-headline">
                    <TrendingUp className="text-primary" />
                    Productivity Analytics
                  </CardTitle>
                  <CardDescription>
                    Visualize your progress and build strong habits.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    The Analytics page provides a visual overview of your productivity. Track the number of Pomodoro sessions you complete each week and see how many tasks you accomplish. This data helps you understand your study patterns and stay motivated.
                  </p>
                </CardContent>
              </Card>
              
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 font-headline">
                    <ListChecks className="text-primary" />
                    Seamless Task Management
                  </CardTitle>
                  <CardDescription>
                    Your central hub for organizing everything you need to do.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Easily add, edit, and delete tasks. Set deadlines to stay on track, and watch as the app automatically categorizes them as upcoming or overdue. Completed and skipped tasks are logged in your history, giving you a full picture of your accomplishments.
                  </p>
                </CardContent>
              </Card>

            </div>
          </div>
        </div>
      </div>
    </>
  );
}
