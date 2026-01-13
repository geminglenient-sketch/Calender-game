
export enum GameMode {
  IDLE = 'IDLE',
  DATE_DETECTIVE = 'DATE_DETECTIVE', // Guess day of the week
  TIMELINE_ALCHEMIST = 'TIMELINE_ALCHEMIST', // AI Riddles
  ANOMALY_HUNTER = 'ANOMALY_HUNTER' // Spot fake history
}

export interface GameState {
  score: number;
  multiplier: number;
  level: number;
  timeRemaining: number;
  status: 'playing' | 'gameover' | 'menu';
  currentMode: GameMode;
}

export interface CalendarQuestion {
  question: string;
  answer: string | number;
  options: string[];
  context?: string;
}

export interface HistoricalAnomaly {
  date: string;
  realEvent: string;
  fakeEvent: string;
  isReal: boolean;
}
