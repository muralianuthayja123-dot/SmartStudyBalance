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
    (text: string, deadline?: string) => {
      if (!tasksCollection) return;
      
      const newTaskData: Omit<Task, 'id' | 'createdAt' | 'priority'> & { createdAt: Timestamp; priority: 'High' | 'Medium' | 'Low'; deadline?: string } = {
        text,
        status: 'pending',
        priority: 'Medium', // Default priority, AI will update it
        createdAt: Timestamp.now(),
      };

      if (deadline) {
        newTaskData.deadline = deadline;
      }

      addDocumentNonBlocking(tasksCollection, newTaskData);
    },
    [tasksCollection]
  );

  const updateTask = useCallback(
    (id: string, text: string, deadline?: string) => {
      if (!tasksCollection) return;
      const taskDoc = doc(tasksCollection, id);
      const updatedFields: Partial<Task> = { text };

      if (deadline) {
        updatedFields.deadline = deadline;
      }
      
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
