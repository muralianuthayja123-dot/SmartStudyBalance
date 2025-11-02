'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { suggestBreak } from '@/ai/flows/ai-suggested-breaks';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { BrainCircuit, Zap } from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { Button } from './ui/button';

type AiBreakSuggestionProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStartBreak: () => void;
  completedTasks: string;
  sessionDuration: string;
};

const breakImage = PlaceHolderImages.find(img => img.id === 'break-suggestion');

export function AiBreakSuggestion({ open, onOpenChange, onStartBreak, completedTasks, sessionDuration }: AiBreakSuggestionProps) {
  const [suggestion, setSuggestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      const fetchSuggestion = async () => {
        setIsLoading(true);
        setError('');
        setSuggestion('');
        try {
          const timeOfDay = new Date().toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
          const result = await suggestBreak({
            completedTasks,
            sessionDuration,
            timeOfDay,
          });
          setSuggestion(result.suggestedBreak);
        } catch (err) {
          console.error(err);
          setError('Could not generate a suggestion. How about a 5-minute walk?');
        } finally {
          setIsLoading(false);
        }
      };
      fetchSuggestion();
    }
  }, [open, completedTasks, sessionDuration]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-headline text-2xl">
            <BrainCircuit className="text-primary" />
            Time for a Smart Break!
          </DialogTitle>
          <DialogDescription>
            You've earned it. Here's a suggestion to recharge your mind.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 space-y-4">
          {breakImage && (
            <div className="overflow-hidden rounded-lg">
              <Image
                src={breakImage.imageUrl}
                alt={breakImage.description}
                width={800}
                height={600}
                className="aspect-[4/3] w-full object-cover"
                data-ai-hint={breakImage.imageHint}
              />
            </div>
          )}
          <div className="flex min-h-[6rem] items-center justify-center rounded-lg bg-secondary/50 p-4">
            {isLoading && (
              <div className="space-y-2 w-full">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            )}
            {error && <p className="text-center text-destructive">{error}</p>}
            {suggestion && (
              <p className="text-center text-lg font-medium text-secondary-foreground">
                "{suggestion}"
              </p>
            )}
          </div>
        </div>
         <DialogFooter>
          <Button onClick={onStartBreak}>Start Break</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
