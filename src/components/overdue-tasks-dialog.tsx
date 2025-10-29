'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';
import type { Task, TaskStatus } from '@/lib/types';
import { TaskPlanner } from './task-planner';

type OverdueTasksDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tasks: Task[];
  onAddTask: (text: string, deadline: string) => void;
  onUpdateTask: (id: string, text: string, deadline: string) => void;
  onDeleteTask: (id: string) => void;
  onSetTaskStatus: (id: string, status: TaskStatus) => void;
  onStartTask: (task: Task) => void;
};

export function OverdueTasksDialog({ open, onOpenChange, tasks, ...taskHandlers }: OverdueTasksDialogProps) {

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-headline text-2xl text-destructive">
            <AlertTriangle />
            You Have Overdue Tasks!
          </DialogTitle>
          <DialogDescription>
            These tasks have passed their deadline. It's best to address them as soon as possible to stay on track.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 max-h-[60vh] overflow-y-auto pr-2">
           <TaskPlanner
              tasks={tasks}
              onAddTask={taskHandlers.onAddTask}
              onUpdateTask={taskHandlers.onUpdateTask}
              onDeleteTask={taskHandlers.onDeleteTask}
              onSetTaskStatus={taskHandlers.onSetTaskStatus}
              onStartTask={taskHandlers.onStartTask}
              isCompact={true}
              title="Overdue Tasks"
              description="Select a task to start or reschedule it."
            />
        </div>
        <DialogFooter className="mt-4">
            <Button onClick={() => onOpenChange(false)}>Acknowledge</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
