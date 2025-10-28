export type TaskStatus = 'pending' | 'completed' | 'skipped';

export type Task = {
  id: string;
  text: string;
  status: TaskStatus;
  deadline?: string;
};

export type SessionType = 'pomodoro' | 'shortBreak' | 'longBreak';

export type TimerSettings = {
  pomodoro: number;
  shortBreak: number;
  longBreak: number;
  longBreakInterval: number;
};
