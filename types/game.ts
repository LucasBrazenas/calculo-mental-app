import type { AnswerStatus, Difficulty, GameMode } from '@/lib/mental-game';

export type RoundPhase = 'setup' | 'playing' | 'results';

export type GameConfig = {
  difficulty: Difficulty;
  mode: GameMode;
  iterations: number;
  dynamicTime: boolean;
};

export type Feedback = {
  status: AnswerStatus;
  scoreDelta: number;
  correctAnswer: number;
};

export const DEFAULT_CONFIG: GameConfig = {
  difficulty: 'easy',
  mode: 'classic',
  iterations: 10,
  dynamicTime: true,
};
