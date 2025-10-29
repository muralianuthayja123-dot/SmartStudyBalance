'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';

export default function Home() {
  const router = useRouter();
  const { user, isUserLoading } = useFirebase();

  useEffect(() => {
    // Wait until firebase auth has determined if a user is logged in
    if (!isUserLoading) {
       router.replace('/dashboard');
    }
  }, [router, user, isUserLoading]);

  return null; // Or a global loading spinner
}
