'use client';
import { useEffect, useMemo, useCallback } from 'react';
import {
  collection,
  doc,
  query,
  where,
  Timestamp,
  deleteField,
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
    if (!userId || !firestore) return null;
    return collection(firestore, 'users', userId, 'tasks');
  }, [firestore, userId]);

  const { data: tasks, isLoading } = useCollection<Task>(tasksCollection);

  const addTask = useCallback(
    (text: string, deadline: string) => {
      if (!tasksCollection || !userId) return;
      
      const newTaskData: Omit<Task, 'id' | 'createdAt' | 'priority' | 'completedAt' | 'userId'> & { userId: string, createdAt: Timestamp, deadline: string } = {
        userId, 
        text,
        status: 'pending',
        createdAt: Timestamp.now(),
        deadline,
      };

      addDocumentNonBlocking(tasksCollection, newTaskData);
    },
    [tasksCollection, userId]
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
      const updateData: Partial<Task> & { completedAt?: Timestamp | ReturnType<typeof deleteField> } = { status };
      if (status === 'completed') {
        updateData.completedAt = Timestamp.now();
      } else {
        updateData.completedAt = deleteField();
      }
      updateDocumentNonBlocking(taskDoc, updateData);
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
