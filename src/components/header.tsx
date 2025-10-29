'use client';

import { BookCheck, Settings } from 'lucide-react';
import { Button } from './ui/button';
import { SettingsDialog } from './settings-dialog';
import type { TimerSettings } from '@/lib/types';
import { SidebarTrigger } from './ui/sidebar';

type HeaderProps = {
  settings: TimerSettings;
  onSettingsChange: (settings: TimerSettings) => void;
};

export function Header({ settings, onSettingsChange }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
       <SidebarTrigger className="sm:hidden" />
       <div className="flex items-center gap-2">
         <BookCheck className="h-6 w-6 text-primary" />
         <h1 className="font-headline text-xl font-semibold">SmartStudyBalance</h1>
       </div>
    </header>
  );
}
