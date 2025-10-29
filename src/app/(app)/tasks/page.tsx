'use client';

import { useMemo, useState } from 'react';
import { useTasks } from '@/hooks/use-tasks';
import { useFirebase } from '@/firebase';
import { TaskPlanner } from '@/components/task-planner';
import { CompletedTasks } from '@/components/completed-tasks';

export default function TasksPage() {
  const { user, isUserLoading } = useFirebase();
  const { tasks, addTask, updateTask, deleteTask, setTaskStatus } = useTasks(user?.uid);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null); // This page won't start timers, but planner needs it

  const pendingTasks = useMemo(() => tasks.filter(t => t.status === 'pending'), [tasks]);
  const finishedTasks = useMemo(() => tasks.filter(t => t.status !== 'pending'), [tasks]);

  if (isUserLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div>
        <h2 className="text-2xl font-bold mb-4 font-headline">Task Management</h2>
        <p className="text-muted-foreground mb-6">
          Add, edit, and organize all of your tasks here. Your AI-generated schedule is reflected below.
        </p>
        <TaskPlanner
          tasks={pendingTasks}
          onAddTask={addTask}
          onUpdateTask={updateTask}
          onDeleteTask={deleteTask}
          onSetTaskStatus={setTaskStatus}
          onStartTask={() => {}} // No-op on this page
          activeTaskId={null}
        />
      </div>
      <div>
         <h2 className="text-2xl font-bold mb-4 font-headline">Task History</h2>
         <p className="text-muted-foreground mb-6">
          Review your completed and skipped tasks.
        </p>
        <CompletedTasks tasks={finishedTasks} onSetTaskStatus={setTaskStatus} />
      </div>
    </div>
  );
}
