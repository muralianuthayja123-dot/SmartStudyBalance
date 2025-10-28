'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Edit, Check } from 'lucide-react';
import type { Task } from '@/lib/types';
import { cn } from '@/lib/utils';

type TaskPlannerProps = {
  tasks: Task[];
  onAddTask: (text: string) => void;
  onUpdateTask: (id: string, text: string) => void;
  onDeleteTask: (id: string) => void;
  onToggleTask: (id: string) => void;
};

export function TaskPlanner({
  tasks,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onToggleTask,
}: TaskPlannerProps) {
  const [newTaskText, setNewTaskText] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const editInputRef = useRef<HTMLInputElement>(null);

  const handleAddTask = () => {
    if (newTaskText.trim()) {
      onAddTask(newTaskText.trim());
      setNewTaskText('');
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTaskId(task.id);
    setEditingText(task.text);
  };
  
  const handleSaveEdit = (id: string) => {
    if (editingText.trim()) {
      onUpdateTask(id, editingText.trim());
    }
    setEditingTaskId(null);
  };
  
  useEffect(() => {
    if (editingTaskId) {
      editInputRef.current?.focus();
    }
  }, [editingTaskId]);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-headline">Task Planner</CardTitle>
        <CardDescription>What do you want to work on?</CardDescription>
      </CardHeader>
      <CardContent className="flex h-full flex-col">
        <div className="flex-grow space-y-3">
          {tasks.map((task) => (
            <div key={task.id} className="group flex items-center gap-3 rounded-md p-2 hover:bg-muted/50">
              <Checkbox
                id={`task-${task.id}`}
                checked={task.completed}
                onCheckedChange={() => onToggleTask(task.id)}
                aria-label={task.text}
              />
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
                <label
                  htmlFor={`task-${task.id}`}
                  className={cn('flex-1 text-sm font-medium', task.completed && 'text-muted-foreground line-through')}
                >
                  {task.text}
                </label>
              )}
              <div className="ml-auto flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                {editingTaskId === task.id ? (
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleSaveEdit(task.id)}>
                    <Check className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(task)}>
                    <Edit className="h-4 w-4" />
                  </Button>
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
          <Button onClick={handleAddTask} size="icon" aria-label="Add Task">
            <Plus className="h-5 w-5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
