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
      if (user) {
        router.replace('/dashboard');
      } else {
        router.replace('/login');
      }
    }
  }, [router, user, isUserLoading]);

  return (
    <div className="flex h-screen w-full items-center justify-center">
      <div className="text-lg">Loading...</div>
    </div>
  );
}
