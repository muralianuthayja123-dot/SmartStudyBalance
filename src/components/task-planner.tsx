'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Edit, Check, CalendarIcon, X, Forward, CircleSlash } from 'lucide-react';
import type { Task, TaskStatus } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar } from './ui/calendar';
import { format, parseISO } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

type TaskPlannerProps = {
  tasks: Task[];
  onAddTask: (text: string, deadline?: string) => void;
  onUpdateTask: (id: string, text: string, deadline?: string) => void;
  onDeleteTask: (id: string) => void;
  onSetTaskStatus: (id: string, status: TaskStatus) => void;
  onBulkUpdateTasks: (tasks: Task[]) => void;
};

export function TaskPlanner({
  tasks,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onSetTaskStatus,
  onBulkUpdateTasks
}: TaskPlannerProps) {
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskDeadline, setNewTaskDeadline] = useState<Date | undefined>();
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [editingDeadline, setEditingDeadline] = useState<Date | undefined>();
  const [filter, setFilter] = useState<TaskStatus | 'all'>('all');
  const editInputRef = useRef<HTMLInputElement>(null);

  const handleAddTask = () => {
    if (newTaskText.trim()) {
      onAddTask(newTaskText.trim(), newTaskDeadline?.toISOString());
      setNewTaskText('');
      setNewTaskDeadline(undefined);
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTaskId(task.id);
    setEditingText(task.text);
    setEditingDeadline(task.deadline ? parseISO(task.deadline) : undefined);
  };
  
  const handleSaveEdit = (id: string) => {
    if (editingText.trim()) {
      onUpdateTask(id, editingText.trim(), editingDeadline?.toISOString());
    }
    setEditingTaskId(null);
  };

  const filteredTasks = useMemo(() => {
    let sortedTasks = [...tasks].sort((a, b) => {
      if (a.deadline && b.deadline) return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      if (a.deadline) return -1;
      if (b.deadline) return 1;
      return 0;
    });
    if (filter === 'all') {
      return sortedTasks;
    }
    return sortedTasks.filter(task => task.status === filter);
  }, [tasks, filter]);
  
  useEffect(() => {
    if (editingTaskId) {
      editInputRef.current?.focus();
    }
  }, [editingTaskId]);

  return (
    <Card className="h-full">
      <CardHeader>
        <div className='flex justify-between items-center'>
          <div>
            <CardTitle className="font-headline">Task Planner</CardTitle>
            <CardDescription>What do you want to work on?</CardDescription>
          </div>
          <Select value={filter} onValueChange={(value) => setFilter(value as any)}>
            <SelectTrigger className='w-[140px]'>
              <SelectValue placeholder="Filter tasks" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tasks</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="skipped">Skipped</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="flex h-full flex-col">
        <div className="flex-grow space-y-3 overflow-y-auto">
          {filteredTasks.map((task) => (
            <div key={task.id} className="group flex items-center gap-3 rounded-md p-2 hover:bg-muted/50">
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
                <span
                  className={cn('text-sm font-medium', task.status === 'completed' && 'text-muted-foreground line-through', task.status === 'skipped' && 'text-muted-foreground line-through italic')}
                >
                  {task.text}
                </span>
              )}
               {task.deadline && (
                  <div className='flex items-center gap-1 text-xs text-muted-foreground mt-1'>
                    <CalendarIcon className='h-3 w-3' />
                    <span>{format(parseISO(task.deadline), 'MMM dd, yyyy')}</span>
                  </div>
                )}

              </div>
              <div className="ml-auto flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                {editingTaskId === task.id ? (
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
                ) : (
                  <>
                    {task.status === 'pending' && (
                       <>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-green-500" onClick={() => onSetTaskStatus(task.id, 'completed')}>
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-yellow-500" onClick={() => onSetTaskStatus(task.id, 'skipped')}>
                          <Forward className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(task)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                       </>
                    )}
                     {task.status !== 'pending' && (
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onSetTaskStatus(task.id, 'pending')}>
                          <CircleSlash className="h-4 w-4" />
                        </Button>
                      )}
                  </>
                )}
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => onDeleteTask(task.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 pt-4 border-t">
          <Input
            placeholder="Add a new task..."
            value={newTaskText}
            onChange={(e) => setNewTaskText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
          />
           <Popover>
              <PopoverTrigger asChild>
                  <Button variant="outline" size="icon">
                      <CalendarIcon className="h-4 w-4" />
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
      </CardContent>
    </Card>
  );
}
