'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Edit, CalendarIcon, Play, SkipForward } from 'lucide-react';
import type { Task, TaskStatus } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar } from './ui/calendar';
import { format, parseISO } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from './ui/scroll-area';
import Link from 'next/link';

type TaskPlannerProps = {
  tasks: Task[];
  onAddTask: (text: string, deadline: string) => void;
  onUpdateTask: (id: string, text: string, deadline: string) => void;
  onDeleteTask: (id: string) => void;
  onSetTaskStatus: (id: string, status: TaskStatus) => void;
  onStartTask: (task: Task) => void;
  activeTaskId: string | null;
  isCompact?: boolean;
};

export function TaskPlanner({
  tasks,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onSetTaskStatus,
  onStartTask,
  activeTaskId,
  isCompact = false,
}: TaskPlannerProps) {
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskDeadline, setNewTaskDeadline] = useState<Date | undefined>();
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [editingDeadline, setEditingDeadline] = useState<Date | undefined>();
  const editInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleAddTask = () => {
    if (!newTaskText.trim()) {
      toast({
        variant: "destructive",
        title: "Invalid Task",
        description: "Task text cannot be empty.",
      });
      return;
    }
    if (!newTaskDeadline) {
      toast({
        variant: "destructive",
        title: "Invalid Task",
        description: "Please select a deadline for your task.",
      });
      return;
    }
    onAddTask(newTaskText.trim(), newTaskDeadline.toISOString());
    setNewTaskText('');
    setNewTaskDeadline(undefined);
  };

  const handleEdit = (task: Task) => {
    setEditingTaskId(task.id);
    setEditingText(task.text);
    setEditingDeadline(task.deadline ? parseISO(task.deadline) : undefined);
  };
  
  const handleSaveEdit = (id: string) => {
    if (!editingText.trim()) {
       toast({
        variant: "destructive",
        title: "Invalid Task",
        description: "Task text cannot be empty.",
      });
      return;
    }
    if (!editingDeadline) {
       toast({
        variant: "destructive",
        title: "Invalid Task",
        description: "Please select a deadline for your task.",
      });
      return;
    }
    onUpdateTask(id, editingText.trim(), editingDeadline.toISOString());
    setEditingTaskId(null);
  };

  const priorityOrder = { 'High': 1, 'Medium': 2, 'Low': 3 };

  const pendingTasks = useMemo(() => {
    return [...tasks]
      .filter(task => task.status === 'pending')
      .sort((a, b) => {
        const aDeadline = a.deadline ? new Date(a.deadline).getTime() : Infinity;
        const bDeadline = b.deadline ? new Date(b.deadline).getTime() : Infinity;
        if (aDeadline !== bDeadline) return aDeadline - bDeadline;

        if (a.priority && b.priority && priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        
        if(a.createdAt && b.createdAt) {
          const aTime = (a.createdAt as any).toDate ? (a.createdAt as any).toDate().getTime() : a.createdAt.toMillis();
          const bTime = (b.createdAt as any).toDate ? (b.createdAt as any).toDate().getTime() : b.createdAt.toMillis();
          return aTime - bTime;
        }
        return 0;
      });
  }, [tasks]);
  
  useEffect(() => {
    if (editingTaskId) {
      editInputRef.current?.focus();
    }
  }, [editingTaskId]);

  return (
    <Card className={cn("flex flex-col", isCompact ? "max-h-[400px]" : "h-full max-h-[calc(100vh-200px)]")}>
      <CardHeader>
        <CardTitle className="font-headline">
          {isCompact ? "Upcoming Tasks" : "Task Schedule"}
        </CardTitle>
        <CardDescription>
            {isCompact ? "Your next few tasks." : "Your AI-prioritized task list."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col overflow-hidden">
        <ScrollArea className="flex-grow pr-4 -mr-4">
          <div className="space-y-3">
            {pendingTasks.length > 0 ? (
                pendingTasks.map((task) => (
                <div key={task.id} className={cn(
                    "group flex items-center gap-3 rounded-md p-2 transition-colors",
                    activeTaskId === task.id ? 'bg-primary/20' : 'hover:bg-muted/50'
                    )}>
                <div className='flex-1'>
                {editingTaskId === task.id ? (
                    <Input
                        ref={editInputRef}
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        onBlur={() => handleSaveEdit(task.id)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(task.id)}
                        className="h-8 flex-1"
                    />
                ) : (
                    <span className='text-sm font-medium'>
                      {task.text}
                    </span>
                )}
                <div className='flex items-center gap-2 text-xs text-muted-foreground mt-1'>
                    {task.deadline && (
                        <div className='flex items-center gap-1'>
                        <CalendarIcon className='h-3 w-3' />
                        <span>{format(parseISO(task.deadline), 'MMM dd, yyyy')}</span>
                        </div>
                    )}
                    {task.priority && <span className={cn(
                        'font-semibold',
                        task.priority === 'High' && 'text-red-500',
                        task.priority === 'Medium' && 'text-yellow-500',
                        task.priority === 'Low' && 'text-green-500'
                    )}>{task.priority}</span>}
                    </div>
                </div>
                <div className={cn("ml-auto flex items-center gap-1 transition-opacity", isCompact ? 'opacity-0 group-hover:opacity-100' : 'opacity-100')}>
                    {editingTaskId === task.id ? (
                    <div className="flex items-center gap-1">
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button variant="outline" size="icon" className='h-8 w-8'>
                                    <CalendarIcon className="h-4 w-4" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Calendar
                                    mode="single"
                                    selected={editingDeadline}
                                    onSelect={setEditingDeadline}
                                    initialFocus
                                />
                            </PopoverContent>
                        </Popover>
                    </div>
                    ) : (
                    <>
                        
                          <>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-green-500" title="Start Task" onClick={() => onStartTask(task)}>
                              <Play className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-yellow-500" title="Skip Task" onClick={() => onSetTaskStatus(task.id, 'skipped')}>
                              <SkipForward className="h-4 w-4" />
                            </Button>
                           {!isCompact && <>
                             <Button variant="ghost" size="icon" className="h-8 w-8" title="Edit Task" onClick={() => handleEdit(task)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" title="Delete Task" onClick={() => onDeleteTask(task.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                           </>
                           }
                          </>
                        
                    </>
                    )}
                </div>
                </div>
            ))
            ) : (
                <div className="text-center text-sm text-muted-foreground py-10">
                    No pending tasks. Add one below!
                </div>
            )}
          </div>
        </ScrollArea>
        {!isCompact && (
          <div className="mt-4 flex flex-col gap-2 pt-4 border-t">
            <Input
              placeholder="Add a new task..."
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
            />
            <div className='flex items-center gap-2'>
              <Popover>
                  <PopoverTrigger asChild>
                      <Button variant="outline" className='w-full justify-start text-left font-normal'>
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {newTaskDeadline ? format(newTaskDeadline, 'PPP') : <span>Set deadline</span>}
                      </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                      <Calendar
                          mode="single"
                          selected={newTaskDeadline}
                          onSelect={setNewTaskDeadline}
                          initialFocus
                      />
                  </PopoverContent>
              </Popover>
              <Button onClick={handleAddTask} size="icon" aria-label="Add Task">
                <Plus className="h-5 w-5" />
              </Button>
            </div>
          </div>
        )}
        {isCompact && (
           <div className="mt-4 pt-4 border-t">
              <Button asChild className="w-full">
                <Link href="/tasks">Manage All Tasks</Link>
              </Button>
           </div>
        )}
      </CardContent>
    </Card>
  );
}
