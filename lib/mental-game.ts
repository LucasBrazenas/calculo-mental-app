export type Difficulty = 'easy' | 'medium' | 'hard';

export type GameMode = 'classic' | 'trueFalse' | 'multipleChoice' | 'timeAttack';

export type AnswerStatus = 'correct' | 'incorrect' | 'timeout';

export type FinishReason = 'completed' | 'failed' | 'timeExpired' | 'reset';

export type DifficultyConfig = {
  label: string;
  description: string;
  baseTimeMs: number;
  minTimeMs: number;
  decrementMs: number;
  totalTimeMs: number;
};

export type GameModeConfig = {
  label: string;
  description: string;
};

export type Operation = {
  expression: string;
  answer: number;
};

export type Challenge = Operation & {
  id: string;
  proposedAnswer?: number;
  expectedTruth?: boolean;
  options?: number[];
};

export type RoundAnswer = {
  id: string;
  expression: string;
  expectedAnswer: number;
  givenAnswer: number | boolean | null;
  status: AnswerStatus;
  responseTimeMs: number;
  timeLimitMs: number;
  scoreDelta: number;
};

export type RoundStats = {
  total: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  accuracy: number;
  averageResponseMs: number;
  fastestResponseMs: number;
  bestStreak: number;
};

export type RoundRecord = {
  id: string;
  playedAt: string;
  mode: GameMode;
  difficulty: Difficulty;
  iterationsConfigured: number;
  dynamicTime: boolean;
  totalDurationMs: number;
  totalTimeLimitMs?: number;
  finishReason: FinishReason;
  score: number;
  answers: RoundAnswer[];
  stats: RoundStats;
};

export type AggregateStats = {
  rounds: number;
  questions: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  accuracy: number;
  averageScore: number;
  averageResponseMs: number;
  bestScore: number;
};

export const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  easy: {
    label: 'Fácil',
    description: 'Sumas y restas simples con números pequeños.',
    baseTimeMs: 10000,
    minTimeMs: 5000,
    decrementMs: 250,
    totalTimeMs: 60000,
  },
  medium: {
    label: 'Medio',
    description: 'Sumas, restas y multiplicaciones moderadas.',
    baseTimeMs: 8000,
    minTimeMs: 4000,
    decrementMs: 300,
    totalTimeMs: 45000,
  },
  hard: {
    label: 'Difícil',
    description: 'Incluye divisiones exactas y operaciones más exigentes.',
    baseTimeMs: 6000,
    minTimeMs: 3000,
    decrementMs: 350,
    totalTimeMs: 30000,
  },
};

export const GAME_MODES: Record<GameMode, GameModeConfig> = {
  classic: {
    label: 'Clásico',
    description: 'Ingresá el resultado exacto de cada operación.',
  },
  trueFalse: {
    label: 'Verdadero / falso',
    description: 'Decidí si el resultado mostrado es correcto.',
  },
  multipleChoice: {
    label: 'Multiple choice',
    description: 'Elegí la respuesta correcta entre cuatro opciones.',
  },
  timeAttack: {
    label: 'Contra reloj',
    description: 'Respondé sin fallar hasta que se termine el tiempo total.',
  },
};

const randomInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const shuffle = <T,>(items: T[]) => {
  const next = [...items];

  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(0, index);
    [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
  }

  return next;
};

const createId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const createOperation = (difficulty: Difficulty): Operation => {
  // Las restas se ordenan para evitar resultados negativos en las primeras dificultades.
  if (difficulty === 'easy') {
    const operator = Math.random() > 0.45 ? '+' : '-';
    const left = randomInt(1, 20);
    const right = randomInt(1, 20);

    if (operator === '+') {
      return {
        expression: `${left} + ${right}`,
        answer: left + right,
      };
    }

    const bigger = Math.max(left, right);
    const smaller = Math.min(left, right);

    return {
      expression: `${bigger} - ${smaller}`,
      answer: bigger - smaller,
    };
  }

  if (difficulty === 'medium') {
    const operator = shuffle(['+', '-', 'x'])[0];
    const left = randomInt(2, operator === 'x' ? 12 : 60);
    const right = randomInt(2, operator === 'x' ? 12 : 60);

    if (operator === '+') {
      return {
        expression: `${left} + ${right}`,
        answer: left + right,
      };
    }

    if (operator === '-') {
      const bigger = Math.max(left, right);
      const smaller = Math.min(left, right);

      return {
        expression: `${bigger} - ${smaller}`,
        answer: bigger - smaller,
      };
    }

    return {
      expression: `${left} x ${right}`,
      answer: left * right,
    };
  }

  const operator = shuffle(['+', '-', 'x', '/'])[0];

  if (operator === '/') {
    // Se arma la división desde el resultado para que siempre sea exacta.
    const divisor = randomInt(2, 12);
    const result = randomInt(2, 15);
    const dividend = divisor * result;

    return {
      expression: `${dividend} / ${divisor}`,
      answer: result,
    };
  }

  const left = randomInt(4, operator === 'x' ? 18 : 120);
  const right = randomInt(3, operator === 'x' ? 15 : 120);

  if (operator === '+') {
    return {
      expression: `${left} + ${right}`,
      answer: left + right,
    };
  }

  if (operator === '-') {
    const bigger = Math.max(left, right);
    const smaller = Math.min(left, right);

    return {
      expression: `${bigger} - ${smaller}`,
      answer: bigger - smaller,
    };
  }

  return {
    expression: `${left} x ${right}`,
    answer: left * right,
  };
};

const createWrongAnswer = (answer: number, used: Set<number>) => {
  let next = answer;

  // Evita repetir la respuesta correcta o distractores ya usados.
  while (used.has(next)) {
    const offset = randomInt(1, Math.max(5, Math.min(18, Math.abs(answer) + 5)));
    next = answer + offset * (Math.random() > 0.5 ? 1 : -1);
  }

  return next;
};

export const createChallenge = (difficulty: Difficulty, mode: GameMode): Challenge => {
  const operation = createOperation(difficulty);
  const challenge: Challenge = {
    id: createId(),
    ...operation,
  };

  if (mode === 'trueFalse') {
    const expectedTruth = Math.random() > 0.5;
    const used = new Set([operation.answer]);
    const proposedAnswer = expectedTruth
      ? operation.answer
      : createWrongAnswer(operation.answer, used);

    return {
      ...challenge,
      expectedTruth,
      proposedAnswer,
    };
  }

  if (mode === 'multipleChoice') {
    const used = new Set([operation.answer]);
    const options = [operation.answer];

    while (options.length < 4) {
      const wrongAnswer = createWrongAnswer(operation.answer, used);
      used.add(wrongAnswer);
      options.push(wrongAnswer);
    }

    return {
      ...challenge,
      options: shuffle(options),
    };
  }

  return challenge;
};

export const getQuestionTimeLimitMs = (
  difficulty: Difficulty,
  zeroBasedQuestionIndex: number,
  dynamicTime: boolean
) => {
  const config = DIFFICULTIES[difficulty];

  if (!dynamicTime) {
    return config.baseTimeMs;
  }

  return Math.max(config.minTimeMs, config.baseTimeMs - config.decrementMs * zeroBasedQuestionIndex);
};

export const getScoreDelta = (
  status: AnswerStatus,
  responseTimeMs: number,
  timeLimitMs: number
) => {
  if (status === 'timeout') {
    return -50;
  }

  if (status === 'incorrect') {
    return -30;
  }

  return responseTimeMs < timeLimitMs * 0.75 ? 100 : 70;
};

export const computeRoundStats = (answers: RoundAnswer[]): RoundStats => {
  const total = answers.length;
  const correct = answers.filter((answer) => answer.status === 'correct').length;
  const incorrect = answers.filter((answer) => answer.status === 'incorrect').length;
  const unanswered = answers.filter((answer) => answer.status === 'timeout').length;
  const timedAnswers = answers.filter((answer) => answer.status !== 'timeout');
  const averageResponseMs =
    timedAnswers.length === 0
      ? 0
      : Math.round(
          timedAnswers.reduce((sum, answer) => sum + answer.responseTimeMs, 0) /
            timedAnswers.length
        );
  const fastestResponseMs =
    timedAnswers.length === 0
      ? 0
      : Math.min(...timedAnswers.map((answer) => answer.responseTimeMs));

  let currentStreak = 0;
  let bestStreak = 0;

  // La racha se corta con cualquier error o timeout.
  answers.forEach((answer) => {
    if (answer.status === 'correct') {
      currentStreak += 1;
      bestStreak = Math.max(bestStreak, currentStreak);
      return;
    }

    currentStreak = 0;
  });

  return {
    total,
    correct,
    incorrect,
    unanswered,
    accuracy: total === 0 ? 0 : Math.round((correct / total) * 100),
    averageResponseMs,
    fastestResponseMs,
    bestStreak,
  };
};

export const summarizeRecords = (records: RoundRecord[]): AggregateStats => {
  const rounds = records.length;
  const questions = records.reduce((sum, record) => sum + record.stats.total, 0);
  const correct = records.reduce((sum, record) => sum + record.stats.correct, 0);
  const incorrect = records.reduce((sum, record) => sum + record.stats.incorrect, 0);
  const unanswered = records.reduce((sum, record) => sum + record.stats.unanswered, 0);
  const answeredRecords = records.filter((record) => record.stats.averageResponseMs > 0);
  const averageResponseMs =
    answeredRecords.length === 0
      ? 0
      : Math.round(
          answeredRecords.reduce((sum, record) => sum + record.stats.averageResponseMs, 0) /
            answeredRecords.length
        );

  return {
    rounds,
    questions,
    correct,
    incorrect,
    unanswered,
    accuracy: questions === 0 ? 0 : Math.round((correct / questions) * 100),
    averageScore:
      rounds === 0
        ? 0
        : Math.round(records.reduce((sum, record) => sum + record.score, 0) / rounds),
    averageResponseMs,
    bestScore: rounds === 0 ? 0 : Math.max(...records.map((record) => record.score)),
  };
};

export const getBestRecords = (records: RoundRecord[], limit = 5) =>
  [...records].sort((left, right) => right.score - left.score).slice(0, limit);

export const formatMs = (milliseconds: number) => `${(milliseconds / 1000).toFixed(1)}s`;

export const formatDate = (isoDate: string) =>
  new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(isoDate));

export const createRoundRecord = (
  params: Omit<RoundRecord, 'id' | 'playedAt' | 'stats'>
): RoundRecord => ({
  ...params,
  id: createId(),
  playedAt: new Date().toISOString(),
  stats: computeRoundStats(params.answers),
});
