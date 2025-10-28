'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { prioritizeTasks } from '@/ai/flows/prioritize-tasks-flow';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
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

const suggestionImage = PlaceHolderImages.find(img => img.id === 'break-suggestion'); // Re-using for now

export function AiTaskSuggestion({ open, onOpenChange, tasks, onStartTask, onTasksPrioritized }: AiTaskSuggestionProps) {
  const [suggestedTask, setSuggestedTask] = useState<Task | null>(null);
  const [reason, setReason] = useState('');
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

        try {
          const timeOfDay = new Date().toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
          
          const result = await prioritizeTasks({
            tasks: pendingTasks.map(t => ({...t, priority: undefined})), // Remove priority before sending to AI
            timeOfDay,
          });

          // The AI flow returns the full list of tasks with updated priorities.
          // We need to pass this back up to the parent to update the global state.
          if (result.prioritizedTasks) {
            // We need to merge this with the original tasks to not lose completed/skipped ones
            const updatedTasks = tasks.map(originalTask => {
                const prioritizedVersion = result.prioritizedTasks.find(p => p.id === originalTask.id);
                return prioritizedVersion ? { ...originalTask, ...prioritizedVersion } : originalTask;
            });
            onTasksPrioritized(updatedTasks);
          }
          
          const nextTask = tasks.find(t => t.id === result.nextTaskSuggestion.task.id);

          if (nextTask) {
             setSuggestedTask(nextTask);
             setReason(result.nextTaskSuggestion.reason);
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
            Ready for the Next Challenge?
          </DialogTitle>
          <DialogDescription>
            Based on your priorities, here’s what we think you should tackle next.
          </DialogDescription>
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
              <h3 className="font-bold text-lg text-secondary-foreground">{suggestedTask.text}</h3>
              <p className="text-sm text-muted-foreground mt-2 italic">"{reason}"</p>
            </div>
          )}
        </div>
        <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Decide Later</Button>
           {suggestedTask && <Button onClick={handleStart}>
                <Zap className="mr-2 h-4 w-4" /> Start Next Pomodoro
            </Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
