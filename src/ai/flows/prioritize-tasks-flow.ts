'use server';

/**
 * @fileOverview An AI agent that prioritizes tasks and suggests a schedule.
 *
 * - prioritizeTasks - A function that handles the task prioritization process.
 * - PrioritizeTasksInput - The input type for the prioritizeTasks function.
 * - PrioritizeTasksOutput - The return type for the prioritizeTasks function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const TaskSchema = z.object({
  id: z.string(),
  userId: z.string(),
  text: z.string(),
  status: z.string(),
  deadline: z.string(),
  priority: z.enum(['High', 'Medium', 'Low']).optional(),
});

const PrioritizeTasksInputSchema = z.object({
  tasks: z.array(TaskSchema).describe("A list of tasks to be prioritized."),
  timeOfDay: z.string().describe("The current time of day to help contextualize suggestions."),
});
export type PrioritizeTasksInput = z.infer<typeof PrioritizeTasksInputSchema>;


const PrioritizedTaskSchema = TaskSchema.extend({
  priority: z.enum(['High', 'Medium', 'Low']), // Priority is required in the output
});


const PrioritizeTasksOutputSchema = z.object({
  prioritizedTasks: z.array(PrioritizedTaskSchema).describe("The list of tasks, sorted by priority to create a schedule."),
  scheduleReason: z.string().describe("A brief, encouraging overview of the generated schedule."),
  nextTaskSuggestion: z.object({
    task: PrioritizedTaskSchema.describe("The single most important task the user should focus on next."),
    reason: z.string().describe("A brief, encouraging reason why this task was chosen to be first."),
  }),
});
export type PrioritizeTasksOutput = z.infer<typeof PrioritizeTasksOutputSchema>;


export async function prioritizeTasks(input: PrioritizeTasksInput): Promise<PrioritizeTasksOutput> {
  return prioritizeTasksFlow(input);
}

const prompt = ai.definePrompt({
  name: 'prioritizeTasksPrompt',
  input: { schema: PrioritizeTasksInputSchema },
  output: { schema: PrioritizeTasksOutputSchema },
  prompt: `You are an expert productivity assistant. Your goal is to help a student create a smart task schedule.

  Analyze the following list of pending tasks. Consider their deadlines and the current time of day ({{{timeOfDay}}}).
  Infer the importance and effort of each task from its description.
  
  Assign a priority of 'High', 'Medium', or 'Low' to each task.

  Tasks:
  {{#each tasks}}
  - {{text}} (Deadline: {{deadline}})
  {{/each}}
  
  Based on this information:
  1.  Create a schedule by returning the full list of tasks with your assigned priority level, sorted in the order the user should approach them. The most urgent and important tasks should come first.
  2.  Provide a brief, encouraging overview of the generated schedule.
  3.  Identify the single most critical task for the user to start right now.
  4.  Provide a short, motivating reason for why that specific task is the top priority to start the schedule.
  `,
});


const prioritizeTasksFlow = ai.defineFlow(
  {
    name: 'prioritizeTasksFlow',
    inputSchema: PrioritizeTasksInputSchema,
    outputSchema: PrioritizeTasksOutputSchema,
  },
  async (input) => {
    const pendingTasks = input.tasks.filter(t => t.status === 'pending');
    if (pendingTasks.length === 0) {
      throw new Error("No pending tasks to prioritize.");
    }
    
    const { output } = await prompt({ ...input, tasks: pendingTasks });
    return output!;
  }
);
