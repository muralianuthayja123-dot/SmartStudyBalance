'use client';

import { useState, useCallback, useEffect } from 'react';

export function useNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = useCallback(async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        setPermission('granted');
        return;
      }
      if (Notification.permission !== 'denied') {
        const result = await Notification.requestPermission();
        setPermission(result);
      }
    }
  }, []);

  const sendNotification = useCallback(
    (title: string, body: string) => {
      if (permission === 'granted') {
        new Notification(title, { body, icon: '/favicon.ico' });
      }
    },
    [permission]
  );

  return { permission, requestPermission, sendNotification };
}
