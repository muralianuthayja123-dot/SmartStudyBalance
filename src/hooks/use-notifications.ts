'use client';

import { useState, useEffect, useCallback } from 'react';
import { useToast } from './use-toast';

export function useNotifications() {
  const [permission, setPermission] = useState('default');
  const { toast } = useToast();

  useEffect(() => {
    setPermission(Notification.permission);
  }, []);

  const requestPermission = useCallback(() => {
    if (!('Notification' in window)) {
      toast({
        variant: 'destructive',
        title: 'Unsupported Browser',
        description: 'This browser does not support desktop notifications.',
      });
      return;
    }
    Notification.requestPermission().then(setPermission);
  }, [toast]);

  const sendNotification = useCallback(
    (title: string, body?: string) => {
      if (permission === 'granted') {
        new Notification(title, {
          body,
          // The icon can cause issues in some environments if not present.
          // It's better to remove it if you don't have a favicon.ico file.
          // icon: '/favicon.ico',
        });
      } else if (permission === 'default') {
        // Optionally prompt for permission if it hasn't been decided
        requestPermission();
      }
    },
    [permission, requestPermission]
  );

  return { permission, requestPermission, sendNotification };
}
