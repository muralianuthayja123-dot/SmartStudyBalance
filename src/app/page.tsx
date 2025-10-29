'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { BookCheck } from 'lucide-react';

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
    <div className="flex h-screen w-full flex-col items-center justify-center bg-primary/10">
        <div className="flex items-center gap-4 animate-pulse">
            <BookCheck className="h-12 w-12 text-primary" />
            <h1 className="font-headline text-5xl font-semibold text-primary">
            SmartStudyBalance
            </h1>
      </div>
       <p className="mt-4 text-lg text-primary/80">Your AI-powered study partner.</p>
    </div>
  );
}
