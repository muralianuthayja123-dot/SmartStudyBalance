'use server';

/**
 * @fileOverview An AI agent that suggests break activities based on user input.
 *
 * - suggestBreak - A function that suggests break activities.
 * - AISuggestBreakInput - The input type for the suggestBreak function.
 * - AISuggestBreakOutput - The return type for the suggestBreak function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AISuggestBreakInputSchema = z.object({
  completedTasks: z
    .string()
    .describe("A comma separated list of tasks the user has completed."),
  sessionDuration: z
    .string()
    .describe("The duration of the current study session in minutes."),
  timeOfDay: z.string().describe('The current time of day.'),
});

export type AISuggestBreakInput = z.infer<typeof AISuggestBreakInputSchema>;

const AISuggestBreakOutputSchema = z.object({
  suggestedBreak: z
    .string()
    .describe('A suggestion for a break activity for the user.'),
});

export type AISuggestBreakOutput = z.infer<typeof AISuggestBreakOutputSchema>;

export async function suggestBreak(input: AISuggestBreakInput): Promise<AISuggestBreakOutput> {
  return suggestBreakFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestBreakPrompt',
  input: {schema: AISuggestBreakInputSchema},
  output: {schema: AISuggestBreakOutputSchema},
  prompt: `You are an AI assistant designed to suggest break activities for students.

  Consider the following information about the student's study session:
  - Completed tasks: {{{completedTasks}}}
  - Session duration: {{{sessionDuration}}} minutes
  - Time of day: {{{timeOfDay}}}

  Suggest a single break activity that is appropriate for the student, given the above information. Be brief and to the point.
  `,
});

const suggestBreakFlow = ai.defineFlow(
  {
    name: 'suggestBreakFlow',
    inputSchema: AISuggestBreakInputSchema,
    outputSchema: AISuggestBreakOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
