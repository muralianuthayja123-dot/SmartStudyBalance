'use server';

/**
 * @fileOverview An AI agent that prioritizes tasks and suggests the next one.
 *
 * - prioritizeTasks - A function that handles the task prioritization process.
 * - PrioritizeTasksInput - The input type for the prioritizeTasks function.
 * - PrioritizeTasksOutput - The return type for the prioritizeTasks function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TaskSchema = z.object({
  id: z.string(),
  text: z.string(),
  status: z.string(),
  deadline: z.string(),
  // Priority is now determined by the AI, so we make it optional here
  // and set it in the output.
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
  prioritizedTasks: z.array(PrioritizedTaskSchema).describe("The list of tasks, sorted by priority."),
  nextTaskSuggestion: z.object({
    task: PrioritizedTaskSchema.describe("The single most important task the user should focus on next."),
    reason: z.string().describe("A brief, encouraging reason why this task was chosen."),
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
  prompt: `You are an expert productivity assistant. Your goal is to help a student prioritize their tasks and suggest the most important one to work on next.

  Analyze the following list of tasks. Consider their deadlines and the current time of day ({{{timeOfDay}}}).
  Infer the importance and effort of each task from its description.
  
  Assign a priority of 'High', 'Medium', or 'Low' to each task.

  Tasks:
  {{#each tasks}}
  - {{text}} (Deadline: {{deadline}}, Status: {{status}})
  {{/each}}
  
  Based on this information:
  1.  Return the full list of tasks with your assigned priority level, sorted in the order the user should approach them. The most urgent and important tasks should come first. Only include tasks with a 'pending' status in the final sorted list that you recommend.
  2.  Identify the single most critical task for the user to start right now.
  3.  Provide a short, motivating reason for why that specific task is the top priority.
  `,
});


const prioritizeTasksFlow = ai.defineFlow(
  {
    name: 'prioritizeTasksFlow',
    inputSchema: PrioritizeTasksInputSchema,
    outputSchema: PrioritizeTasksOutputSchema,
  },
  async (input) => {
    // Filter for pending tasks before sending to the AI
    const pendingTasks = input.tasks.filter(t => t.status === 'pending');
    if (pendingTasks.length === 0) {
      // Handle the case with no pending tasks gracefully.
      // This part of the logic will likely not be hit if called correctly from the frontend,
      // but it's good practice for the flow to be robust.
      throw new Error("No pending tasks to prioritize.");
    }
    
    const { output } = await prompt({ ...input, tasks: pendingTasks });
    return output!;
  }
);
