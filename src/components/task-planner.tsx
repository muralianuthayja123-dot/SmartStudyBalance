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
  onAddTask: (text: string, deadline?: string, priority?: 'High' | 'Medium' | 'Low') => void;
  onUpdateTask: (id: string, text: string, deadline?: string, priority?: 'High' | 'Medium' | 'Low') => void;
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
  const [newTaskPriority, setNewTaskPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [editingDeadline, setEditingDeadline] = useState<Date | undefined>();
  const [editingPriority, setEditingPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [filter, setFilter] = useState<TaskStatus | 'all'>('all');
  const editInputRef = useRef<HTMLInputElement>(null);

  const handleAddTask = () => {
    if (newTaskText.trim()) {
      onAddTask(newTaskText.trim(), newTaskDeadline?.toISOString(), newTaskPriority);
      setNewTaskText('');
      setNewTaskDeadline(undefined);
      setNewTaskPriority('Medium');
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTaskId(task.id);
    setEditingText(task.text);
    setEditingDeadline(task.deadline ? parseISO(task.deadline) : undefined);
    setEditingPriority(task.priority);
  };
  
  const handleSaveEdit = (id: string) => {
    if (editingText.trim()) {
      onUpdateTask(id, editingText.trim(), editingDeadline?.toISOString(), editingPriority);
    }
    setEditingTaskId(null);
  };

  const priorityOrder = { 'High': 1, 'Medium': 2, 'Low': 3 };

  const filteredTasks = useMemo(() => {
    let sortedTasks = [...tasks].sort((a, b) => {
      // Sort by status first (pending > completed/skipped)
      if (a.status === 'pending' && b.status !== 'pending') return -1;
      if (a.status !== 'pending' && b.status === 'pending') return 1;

      // Then by deadline (earlier first)
      const aDeadline = a.deadline ? new Date(a.deadline).getTime() : Infinity;
      const bDeadline = b.deadline ? new Date(b.deadline).getTime() : Infinity;
      if (aDeadline !== bDeadline) return aDeadline - bDeadline;

      // Then by priority
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      
      // Finally by creation time
      return a.createdAt.toMillis() - b.createdAt.toMillis();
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
               <div className='flex items-center gap-2 text-xs text-muted-foreground mt-1'>
                {task.deadline && (
                    <div className='flex items-center gap-1'>
                      <CalendarIcon className='h-3 w-3' />
                      <span>{format(parseISO(task.deadline), 'MMM dd, yyyy')}</span>
                    </div>
                  )}
                  <span className={cn(
                    'font-semibold',
                    task.priority === 'High' && 'text-red-500',
                    task.priority === 'Medium' && 'text-yellow-500',
                    task.priority === 'Low' && 'text-green-500'
                  )}>{task.priority}</span>
                </div>
              </div>
              <div className="ml-auto flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                {editingTaskId === task.id ? (
                  <div className="flex items-center gap-1">
                    <Select value={editingPriority} onValueChange={(value) => setEditingPriority(value as any)}>
                      <SelectTrigger className='w-[100px] h-8'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                      </SelectContent>
                    </Select>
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
        <div className="mt-4 flex flex-col gap-2 pt-4 border-t">
          <Input
            placeholder="Add a new task..."
            value={newTaskText}
            onChange={(e) => setNewTaskText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
          />
          <div className='flex items-center gap-2'>
            <Select value={newTaskPriority} onValueChange={(value) => setNewTaskPriority(value as any)}>
              <SelectTrigger className='w-[120px]'>
                <SelectValue placeholder="Priority"/>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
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
      </CardContent>
    </Card>
  );
}
