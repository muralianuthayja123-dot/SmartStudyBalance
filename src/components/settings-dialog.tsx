'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import type { TimerSettings } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

const settingsSchema = z.object({
  pomodoro: z.coerce.number().min(1, "Must be at least 1 min").max(120),
  shortBreak: z.coerce.number().min(1, "Must be at least 1 min").max(30),
  longBreak: z.coerce.number().min(1, "Must be at least 1 min").max(60),
  longBreakInterval: z.coerce.number().min(1, "Must be at least 1").max(10),
});

type SettingsFormProps = {
  settings: TimerSettings;
  onSettingsChange: (settings: TimerSettings) => void;
};

export function SettingsDialog({ settings, onSettingsChange }: SettingsFormProps) {
  const { toast } = useToast();
  const form = useForm<TimerSettings>({
    resolver: zodResolver(settingsSchema),
    defaultValues: settings,
  });

  const onSubmit = (data: TimerSettings) => {
    onSettingsChange(data);
    toast({
      title: "Settings Saved",
      description: "Your new timer settings have been applied.",
    });
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
           <FormField
              control={form.control}
              name="pomodoro"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pomodoro</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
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
                    <Input type="number" {...field} />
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
                    <Input type="number" {...field} />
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
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormDescription className="col-span-2">
                    Pomodoros before a long break.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>
        
        <div className="flex justify-end">
          <Button type="submit">Save Changes</Button>
        </div>
      </form>
    </Form>
  );
}
