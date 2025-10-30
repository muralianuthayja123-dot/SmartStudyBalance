'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { BrainCircuit, Clock, Lightbulb, TrendingUp, ListChecks } from 'lucide-react';

export default function OverviewPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold font-headline text-primary">
          Welcome to SmartStudyBalance
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Your intelligent partner for focused, balanced, and productive study sessions.
        </p>
      </div>

      <div className="grid gap-8">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-headline">What is SmartStudyBalance?</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              SmartStudyBalance is an AI-powered web application designed to help you optimize your study habits using the proven Pomodoro Technique. It goes beyond a simple timer by integrating intelligent features that help you prioritize tasks, take effective breaks, and track your progress over time. Our goal is to help you find a sustainable balance between focused work and necessary rest, preventing burnout and maximizing learning.
            </p>
          </CardContent>
        </Card>

        <div>
          <h2 className="text-3xl font-bold font-headline text-center mb-8">
            Key Features
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                  <Lightbulb className="text-primary" />
                  AI-Powered Task Scheduling
                </CardTitle>
                <CardDescription>
                  Let our AI organize your to-do list for you.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Feeling overwhelmed? Simply input your tasks, and our AI will analyze their descriptions and deadlines to generate a prioritized schedule. It identifies the most critical task to tackle next, helping you build momentum and stay focused on what truly matters.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                  <Clock className="text-primary" />
                  Customizable Pomodoro Timer
                </CardTitle>
                <CardDescription>
                  Work in focused bursts tailored to your rhythm.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  The core of the app is a fully customizable Pomodoro timer. You can set the duration for your study sessions (Pomodoros), short breaks, and long breaks. Your preferences are automatically saved, ensuring a consistent experience every time you log in.
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                  <BrainCircuit className="text-primary" />
                  Smart Break Suggestions
                </CardTitle>
                <CardDescription>
                  Recharge your mind with AI-driven recommendations.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  After a focused study session, the AI suggests a personalized break activity. It considers the tasks you've completed and the time of day to recommend a short, effective way to rest and recharge, ensuring you come back to your next session refreshed.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                  <TrendingUp className="text-primary" />
                  Productivity Analytics
                </CardTitle>
                <CardDescription>
                  Visualize your progress and build strong habits.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  The Analytics page provides a visual overview of your productivity. Track the number of Pomodoro sessions you complete each week and see how many tasks you accomplish. This data helps you understand your study patterns and stay motivated.
                </p>
              </CardContent>
            </Card>
            
             <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                  <ListChecks className="text-primary" />
                  Seamless Task Management
                </CardTitle>
                <CardDescription>
                  Your central hub for organizing everything you need to do.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Easily add, edit, and delete tasks. Set deadlines to stay on track, and watch as the app automatically categorizes them as upcoming or overdue. Completed and skipped tasks are logged in your history, giving you a full picture of your accomplishments.
                </p>
              </CardContent>
            </Card>

          </div>
        </div>
      </div>
    </div>
  );
}
