'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import type { TimerSettings } from '@/lib/types';
import { useNotifications } from '@/hooks/use-notifications';
import { useState } from 'react';
import { Label } from './ui/label';

const settingsSchema = z.object({
  pomodoro: z.number().min(1).max(120),
  shortBreak: z.number().min(1).max(30),
  longBreak: z.number().min(1).max(60),
  longBreakInterval: z.number().min(1).max(10),
});

type SettingsDialogProps = {
  children: React.ReactNode;
  settings: TimerSettings;
  onSettingsChange: (settings: TimerSettings) => void;
};

export function SettingsDialog({ children, settings, onSettingsChange }: SettingsDialogProps) {
  const [open, setOpen] = useState(false);
  const { permission, requestPermission } = useNotifications();
  const form = useForm<TimerSettings>({
    resolver: zodResolver(settingsSchema),
    defaultValues: settings,
  });

  const onSubmit = (data: TimerSettings) => {
    onSettingsChange(data);
    setOpen(false);
  };
  
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className='font-headline'>Settings</DialogTitle>
          <DialogDescription>Customize your Pomodoro timer and preferences.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
            <div className="grid grid-cols-2 gap-4">
               <FormField
                  control={form.control}
                  name="pomodoro"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pomodoro</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10) || 0)}/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
               <FormField
                  control={form.control}
                  name="shortBreak"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Short Break</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10) || 0)}/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="longBreak"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Long Break</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10) || 0)}/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="longBreakInterval"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Long Break Interval</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10) || 0)}/>
                      </FormControl>
                       <FormMessage />
                    </FormItem>
                  )}
                />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                    <Label>Desktop Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                        Receive an alert when a session ends.
                    </p>
                </div>
                <Switch
                    checked={permission === 'granted'}
                    onCheckedChange={ (checked) => {
                        if (checked) requestPermission();
                    }}
                    disabled={permission === 'granted'}
                    aria-label="Toggle desktop notifications"
                />
            </div>

            <DialogFooter>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
