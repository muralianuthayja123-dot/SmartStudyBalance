import type { TimerSettings } from './types';

export const DEFAULT_TIMER_SETTINGS: TimerSettings = {
  pomodoro: 25, // minutes
  shortBreak: 5, // minutes
  longBreak: 15, // minutes
  longBreakInterval: 4, // pomodoros before a long break
};
