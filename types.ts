export enum AppMode {
  CLOCK = 'CLOCK',
  TIMER = 'TIMER',
  STOPWATCH = 'STOPWATCH',
  FOCUS_AI = 'FOCUS_AI'
}

export interface Lap {
  id: number;
  time: number; // in milliseconds
  split: number; // in milliseconds
}

export interface SmartTimerResponse {
  durationSeconds: number;
  label: number;
  advice: string;
}

export interface TimerSession {
  id: string;
  label: string;
  durationSeconds: number;
  completedAt: string; // ISO date
}
