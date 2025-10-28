'use client';
import { useEffect, useMemo, useCallback } from 'react';
import {
  collection,
  doc,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { useCollection } from '@/firebase/firestore/use-collection';
import {
  useFirestore,
  addDocumentNonBlocking,
  updateDocumentNonBlocking,
  deleteDocumentNonBlocking,
  setDocumentNonBlocking,
  useMemoFirebase,
} from '@/firebase';
import type { Task, TaskStatus } from '@/lib/types';

export function useTasks(userId?: string) {
  const firestore = useFirestore();

  const tasksCollection = useMemoFirebase(() => {
    if (!userId) return null;
    return collection(firestore, 'users', userId, 'tasks');
  }, [firestore, userId]);

  const { data: tasks, isLoading } = useCollection<Task>(tasksCollection);

  const addTask = useCallback(
    (text: string, deadline: string) => {
      if (!tasksCollection) return;
      // The AI will determine the priority, so we can set a default or remove it.
      // For now, let's keep it as Medium as a default placeholder.
      const newTask: Omit<Task, 'id' | 'priority'> & { priority: 'High' | 'Medium' | 'Low' } = {
        text,
        status: 'pending',
        deadline: deadline,
        priority: 'Medium', // AI will override this, but schema needs a value.
        createdAt: Timestamp.now(),
      };
      addDocumentNonBlocking(tasksCollection, newTask);
    },
    [tasksCollection]
  );

  const updateTask = useCallback(
    (id: string, text: string, deadline: string) => {
      if (!tasksCollection) return;
      const taskDoc = doc(tasksCollection, id);
      const updatedFields: Partial<Task> = { text, deadline };
      
      updateDocumentNonBlocking(taskDoc, updatedFields);
    },
    [tasksCollection]
  );

  const deleteTask = useCallback(
    (id: string) => {
      if (!tasksCollection) return;
      const taskDoc = doc(tasksCollection, id);
      deleteDocumentNonBlocking(taskDoc);
    },
    [tasksCollection]
  );

  const setTaskStatus = useCallback(
    (id: string, status: TaskStatus) => {
      if (!tasksCollection) return;
      const taskDoc = doc(tasksCollection, id);
      updateDocumentNonBlocking(taskDoc, { status });
    },
    [tasksCollection]
  );

  const bulkUpdateTasks = useCallback(
    (updatedTasks: Task[]) => {
      if (!tasksCollection) return;
      updatedTasks.forEach(task => {
        const taskDoc = doc(tasksCollection, task.id);
        // Using set with merge to be safe, could be update
        setDocumentNonBlocking(taskDoc, task, { merge: true }); 
      });
    },
    [tasksCollection]
  );

  return {
    tasks: tasks || [],
    isLoading,
    addTask,
    updateTask,
    deleteTask,
    setTaskStatus,
    bulkUpdateTasks,
  };
}
