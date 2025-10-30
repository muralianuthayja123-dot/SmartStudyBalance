'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, History, SkipForward, Redo2 } from 'lucide-react';
import type { Task, TaskStatus } from '@/lib/types';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';

type CompletedTasksProps = {
  tasks: Task[];
  onSetTaskStatus: (id: string, status: TaskStatus) => void;
};

export function CompletedTasks({ tasks, onSetTaskStatus }: CompletedTasksProps) {
  const finishedTasks = useMemo(() => {
    return tasks
      .filter(task => task.status === 'completed' || task.status === 'skipped')
      .sort((a, b) => {
        const aTime = a.completedAt ? a.completedAt.toMillis() : 0;
        const bTime = b.completedAt ? b.completedAt.toMillis() : 0;
        return bTime - aTime; // Most recently completed/skipped first
      });
  }, [tasks]);

  return (
    <Card className="h-full max-h-[400px] flex flex-col">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
            <History className="h-6 w-6" />
            Task History
        </CardTitle>
        <CardDescription>A log of your completed and skipped tasks.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <ScrollArea className='h-full pr-4 -mr-4'>
            <div className="space-y-3">
            {finishedTasks.length > 0 ? (
                finishedTasks.map(task => (
                <div key={task.id} className="group flex items-center gap-3 rounded-md p-2 hover:bg-muted/50">
                    {task.status === 'completed' ? (
                        <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                    ) : (
                        <SkipForward className="h-5 w-5 text-yellow-500 flex-shrink-0" />
                    )}
                    <div className='flex-1'>
                        <span className={cn(
                            "text-sm font-medium text-muted-foreground",
                            task.status === 'completed' ? 'line-through' : ''
                        )}>
                            {task.text}
                        </span>
                        {task.completedAt && (
                             <p className="text-xs text-muted-foreground/80">
                                Completed on {format((task.completedAt as any).toDate(), 'MMM dd, yyyy')}
                            </p>
                        )}
                         {task.status === 'skipped' && (
                             <p className="text-xs text-yellow-600">Skipped</p>
                         )}
                    </div>
                    {/* {task.status === 'skipped' && (
                      <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 opacity-0 group-hover:opacity-100" 
                          title="Continue Task"
                          onClick={() => onSetTaskStatus(task.id, 'pending')}
                      >
                          <Redo2 className="h-4 w-4" />
                      </Button>
                    )} */}
                </div>
                ))
            ) : (
                <div className="text-center text-sm text-muted-foreground py-10">
                    No tasks completed or skipped yet.
                </div>
            )}
            </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
