import type { Timestamp } from 'firebase/firestore';

export type TaskStatus = 'pending' | 'completed' | 'skipped';

export type Task = {
  id: string;
  userId: string;
  text: string;
  status: TaskStatus;
  deadline: string;
  priority: 'High' | 'Medium' | 'Low';
  createdAt: Timestamp;
  completedAt?: Timestamp;
};

export type SessionType = 'pomodoro' | 'shortBreak' | 'longBreak';

export type TimerSettings = {
  pomodoro: number;
  shortBreak: number;
  longBreak: number;
  longBreakInterval: number;
};
