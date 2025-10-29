'use client';

import { useState, useEffect, useMemo } from 'react';
import { useFirebase } from '@/firebase';
import { useTasks } from '@/hooks/use-tasks';
import { ProgressTracker } from '@/components/progress-tracker';

type SessionLog = {
  date: string;
  count: number;
  tasksCompleted: string[];
};

export default function AnalyticsPage() {
  const [sessionLog, setSessionLog] = useState<SessionLog[]>([]);
  const { user, isUserLoading } = useFirebase();
  const { tasks } = useTasks(user?.uid);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const storedSessionLog = localStorage.getItem('sessionLog');
    if (storedSessionLog) {
      setSessionLog(JSON.parse(storedSessionLog));
    }
  }, []);
  
  const { progressPercentage, completedTodayCount } = useMemo(() => {
    const today = new Date().toDateString();
    const completedToday = tasks.filter(task => {
      if (task.status !== 'completed' || !task.completedAt) {
        return false;
      }
      const completionDate = task.completedAt.toDate();
      return new Date(completionDate).toDateString() === today;
    }).length;
    const goal = 5; // Example daily goal
    const percentage = goal > 0 ? Math.min((completedToday / goal) * 100, 100) : 0;
    return { progressPercentage: percentage, completedTodayCount: completedToday };
  }, [tasks]);


  if (!isMounted || isUserLoading) {
    return <div>Loading...</div>; // Or a skeleton loader
  }
  
  return (
    <div>
        <h2 className="text-2xl font-bold mb-4 font-headline">Your Productivity Analytics</h2>
         <p className="text-muted-foreground mb-6">
          Visualize your study habits and track your progress over time.
        </p>
      <ProgressTracker sessionLog={sessionLog} tasks={tasks} />
    </div>
  );
}
