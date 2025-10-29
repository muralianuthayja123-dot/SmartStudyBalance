'use client';

import React, { type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { getFirebaseServices } from '@/firebase';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

// Get the singleton instance of Firebase services.
// This function is called only once when the module is loaded.
const firebaseServices = getFirebaseServices();

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  // The services are now stable and won't be re-initialized on re-renders.
  return (
    <FirebaseProvider
      firebaseApp={firebaseServices.firebaseApp}
      auth={firebaseServices.auth}
      firestore={firebaseServices.firestore}
    >
      {children}
    </FirebaseProvider>
  );
}
