'use client';

import { useState, useEffect } from 'react';
import { prioritizeTasks } from '@/ai/flows/prioritize-tasks-flow';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Lightbulb, Zap } from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import type { Task } from '@/lib/types';

type AiTaskSuggestionProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tasks: Task[];
  onStartTask: (task: Task) => void;
  onTasksPrioritized: (tasks: Task[]) => void;
};

export function AiTaskSuggestion({ open, onOpenChange, tasks, onStartTask, onTasksPrioritized }: AiTaskSuggestionProps) {
  const [suggestedTask, setSuggestedTask] = useState<Task | null>(null);
  const [reason, setReason] = useState('');
  const [scheduleReason, setScheduleReason] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      const fetchSuggestion = async () => {
        const pendingTasks = tasks.filter(t => t.status === 'pending');
        if (pendingTasks.length === 0) {
          setError("You've completed all your tasks! Great job!");
          return;
        }

        setIsLoading(true);
        setError('');
        setSuggestedTask(null);
        setReason('');
        setScheduleReason('');

        try {
          const timeOfDay = new Date().toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
          
          // Convert tasks to a plain format suitable for the server function
          const plainTasks = pendingTasks.map(t => ({
            id: t.id,
            userId: t.userId,
            text: t.text,
            status: t.status,
            deadline: t.deadline,
            // Don't pass priority, let the AI figure it out.
          }));

          const result = await prioritizeTasks({
            tasks: plainTasks,
            timeOfDay,
          });

          if (result.prioritizedTasks) {
            const updatedTasks = tasks.map(originalTask => {
                const prioritizedVersion = result.prioritizedTasks.find(p => p.id === originalTask.id);
                // The AI returns a plain object, we need to merge it back into the original Task object
                // to preserve complex types like Timestamps.
                return prioritizedVersion ? { ...originalTask, ...prioritizedVersion } : originalTask;
            });
            onTasksPrioritized(updatedTasks);
          }
          
          // The AI returns a task object. We can use it directly, but it won't have the original `createdAt` Timestamp.
          // That's okay for starting the task, as the `id` is the most important part.
          const nextTaskFromAI = result.nextTaskSuggestion.task as Task;

          if (nextTaskFromAI) {
             setSuggestedTask(nextTaskFromAI);
             setReason(result.nextTaskSuggestion.reason);
             setScheduleReason(result.scheduleReason);
          } else {
             setError("Couldn't decide on the next task. Maybe pick the one with the closest deadline?");
          }

        } catch (err) {
          console.error(err);
          setError("Couldn't generate a suggestion. Why not pick the highest priority task?");
        } finally {
          setIsLoading(false);
        }
      };
      fetchSuggestion();
    }
  }, [open, tasks, onTasksPrioritized]);

  const handleStart = () => {
    if (suggestedTask) {
      onStartTask(suggestedTask);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-headline text-2xl">
            <Lightbulb className="text-primary" />
            Your New Task Schedule is Ready!
          </DialogTitle>
          {isLoading ? (
             <div className="mt-1">
                <Skeleton className="h-4 w-3/4" />
             </div>
           ) : (
            <DialogDescription>
              {scheduleReason}
            </DialogDescription>
           )
          }
        </DialogHeader>
        <div className="mt-4 space-y-4">
          {isLoading && (
            <div className="space-y-4 p-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          )}
          {error && <p className="text-center text-destructive p-4">{error}</p>}
          {suggestedTask && (
            <div className="rounded-lg border bg-secondary/50 p-4">
              <h3 className="font-bold text-lg text-secondary-foreground">Let's start with: "{suggestedTask.text}"</h3>
              <p className="text-sm text-muted-foreground mt-2 italic">"{reason}"</p>
            </div>
          )}
        </div>
        <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Decide Later</Button>
           {suggestedTask && <Button onClick={handleStart}>
                <Zap className="mr-2 h-4 w-4" /> Start First Task
            </Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
