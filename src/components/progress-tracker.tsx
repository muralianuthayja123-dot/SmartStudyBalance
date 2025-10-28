'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useMemo } from 'react';
import { subDays, format } from 'date-fns';

type SessionLog = {
  date: string;
  count: number;
};

type ProgressTrackerProps = {
  sessionLog: SessionLog[];
};

const DAILY_GOAL = 8;

export function ProgressTracker({ sessionLog }: ProgressTrackerProps) {
  const today = new Date().toISOString().split('T')[0];
  const pomodorosToday = sessionLog.find(log => log.date === today)?.count || 0;
  const progressPercentage = Math.min((pomodorosToday / DAILY_GOAL) * 100, 100);

  const weeklyData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateString = date.toISOString().split('T')[0];
      const log = sessionLog.find(log => log.date === dateString);
      data.push({
        name: format(date, 'EEE'),
        pomodoros: log?.count || 0,
      });
    }
    return data;
  }, [sessionLog]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Progress</CardTitle>
        <CardDescription>Stay consistent to build a strong habit.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <h3 className="text-lg font-medium">Today's Goal</h3>
            <p className="text-sm text-muted-foreground">
              <span className="font-bold text-primary">{pomodorosToday}</span> / {DAILY_GOAL} Pomodoros
            </p>
          </div>
          <Progress value={progressPercentage} aria-label={`${pomodorosToday} out of ${DAILY_GOAL} pomodoros completed`} />
        </div>
        <div>
          <h3 className="mb-4 text-lg font-medium">This Week</h3>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: 'hsl(var(--muted))' }}
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    borderColor: 'hsl(var(--border))',
                    borderRadius: 'var(--radius)',
                  }}
                />
                <Bar dataKey="pomodoros" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
