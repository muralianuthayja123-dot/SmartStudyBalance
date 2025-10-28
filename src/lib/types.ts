export type Task = {
  id: string;
  text: string;
  completed: boolean;
};

export type SessionType = 'pomodoro' | 'shortBreak' | 'longBreak';

export type TimerSettings = {
  pomodoro: number;
  shortBreak: number;
  longBreak: number;
  longBreakInterval: number;
};
