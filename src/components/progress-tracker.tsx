'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, TooltipProps } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useMemo } from 'react';
import { subDays, format, isToday } from 'date-fns';
import { Task } from '@/lib/types';
import { CheckCircle, History } from 'lucide-react';

type SessionLog = {
  date: string;
  count: number;
  tasksCompleted: string[];
};

type ProgressTrackerProps = {
  sessionLog: SessionLog[];
  tasks: Task[];
};

const DAILY_GOAL = 5; // Goal is now based on number of tasks

const CustomTooltip = ({ active, payload, label, tasks }: TooltipProps<number, string> & { tasks: Task[] }) => {
  if (active && payload && payload.length) {
    const logData = payload[0].payload;
    const completedTasks = tasks.filter(task => logData.tasksCompleted?.includes(task.id));

    return (
      <div className="rounded-lg border bg-background p-2 shadow-sm">
        <p className="label font-bold">{`${label} : ${logData.pomodoros} pomodoros`}</p>
        {completedTasks.length > 0 && (
          <div className="mt-2">
            <p className="text-sm font-medium">Tasks completed:</p>
            <ul className="list-disc pl-4 text-sm text-muted-foreground">
              {completedTasks.map(task => (
                <li key={task.id}>{task.text}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }
  return null;
};

export function ProgressTracker({ sessionLog, tasks }: ProgressTrackerProps) {
  const { progressPercentage, completedTodayCount } = useMemo(() => {
    const completedToday = tasks.filter(task => {
      if (task.status !== 'completed' || !task.completedAt) {
        return false;
      }
      const completionDate = (task.completedAt as any).toDate ? (task.completedAt as any).toDate() : new Date((task.completedAt as any).seconds * 1000);
      return isToday(completionDate);
    }).length;

    const percentage = DAILY_GOAL > 0 ? Math.min((completedToday / DAILY_GOAL) * 100, 100) : 0;
    return { progressPercentage: percentage, completedTodayCount: completedToday };
  }, [tasks]);

  const weeklyData = useMemo(() => {
    const data = [];
    const existingTaskIds = new Set(tasks.map(t => t.id));

    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateString = date.toISOString().split('T')[0];
      const log = sessionLog.find(log => log.date === dateString);
      
      const validCompletedTasks = (log && log.tasksCompleted) ? log.tasksCompleted.filter(id => existingTaskIds.has(id)) : [];

      data.push({
        name: format(date, 'EEE'),
        pomodoros: log?.count || 0,
        tasksCompleted: validCompletedTasks,
      });
    }
    return data;
  }, [sessionLog, tasks]);

  return (
    <div className="space-y-8">
       <Card>
          <CardHeader>
             <CardTitle className="font-headline flex items-center gap-2">
                <CheckCircle className="h-6 w-6 text-green-500" />
                Today's Goal
             </CardTitle>
             <CardDescription>You have completed {completedTodayCount} of {DAILY_GOAL} tasks today.</CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={progressPercentage} aria-label="Today's task progress" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <History className="h-6 w-6" />
              Weekly Pomodoros
            </CardTitle>
            <CardDescription>Stay consistent to build a strong habit.</CardDescription>
          </CardHeader>
          <CardContent>
             <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip
                      cursor={{ fill: 'hsl(var(--muted))' }}
                      content={<CustomTooltip tasks={tasks} />}
                    />
                    <Bar dataKey="pomodoros" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
          </CardContent>
       </Card>
    </div>
  );
}
