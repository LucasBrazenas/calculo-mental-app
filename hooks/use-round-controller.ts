import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';

import { useGameHistory } from '@/hooks/use-game-history';
import {
  DIFFICULTIES,
  type AnswerStatus,
  type Challenge,
  type FinishReason,
  type RoundAnswer,
  type RoundRecord,
  createChallenge,
  createRoundRecord,
  getQuestionTimeLimitMs,
  getScoreDelta,
} from '@/lib/mental-game';
import { DEFAULT_CONFIG, type Feedback, type GameConfig, type RoundPhase } from '@/types/game';

export function useRoundController() {
  const { addRecord, error: storageError } = useGameHistory();
  const [phase, setPhase] = useState<RoundPhase>('setup');
  const [config, setConfig] = useState<GameConfig>(DEFAULT_CONFIG);
  const [current, setCurrent] = useState<Challenge | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [questionNumber, setQuestionNumber] = useState(1);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [timeLeftMs, setTimeLeftMs] = useState(DIFFICULTIES.easy.baseTimeMs);
  const [totalLeftMs, setTotalLeftMs] = useState(DIFFICULTIES.easy.totalTimeMs);
  const [currentTimeLimitMs, setCurrentTimeLimitMs] = useState(DIFFICULTIES.easy.baseTimeMs);
  const [lastRecord, setLastRecord] = useState<RoundRecord | null>(null);

  // Los refs mantienen los valores actuales dentro de timers y callbacks diferidos.
  const phaseRef = useRef<RoundPhase>('setup');
  const configRef = useRef<GameConfig>(DEFAULT_CONFIG);
  const questionStartedAtRef = useRef(Date.now());
  const roundStartedAtRef = useRef(Date.now());
  const answersRef = useRef<RoundAnswer[]>([]);
  const scoreRef = useRef(0);
  const questionNumberRef = useRef(1);
  const settlingRef = useRef(false);
  const advanceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const selectedDifficulty = DIFFICULTIES[config.difficulty];
  const questionProgress =
    currentTimeLimitMs === 0 ? 0 : Math.max(0, Math.min(1, timeLeftMs / currentTimeLimitMs));
  const totalProgress =
    selectedDifficulty.totalTimeMs === 0
      ? 0
      : Math.max(0, Math.min(1, totalLeftMs / selectedDifficulty.totalTimeMs));

  const updatePhase = useCallback((nextPhase: RoundPhase) => {
    phaseRef.current = nextPhase;
    setPhase(nextPhase);
  }, []);

  const updateConfig = useCallback(<K extends keyof GameConfig>(key: K, value: GameConfig[K]) => {
    setConfig((previousConfig) => {
      const nextConfig = {
        ...previousConfig,
        [key]: value,
      };

      configRef.current = nextConfig;
      return nextConfig;
    });
  }, []);

  const clearAdvanceTimeout = useCallback(() => {
    if (advanceTimeoutRef.current) {
      clearTimeout(advanceTimeoutRef.current);
      advanceTimeoutRef.current = null;
    }
  }, []);

  const launchChallenge = useCallback((nextQuestionNumber: number, activeConfig: GameConfig) => {
    const nextTimeLimit = getQuestionTimeLimitMs(
      activeConfig.difficulty,
      nextQuestionNumber - 1,
      activeConfig.dynamicTime
    );
    const nextChallenge = createChallenge(activeConfig.difficulty, activeConfig.mode);
    const now = Date.now();

    settlingRef.current = false;
    questionNumberRef.current = nextQuestionNumber;
    questionStartedAtRef.current = now;
    setQuestionNumber(nextQuestionNumber);
    setCurrent(nextChallenge);
    setCurrentTimeLimitMs(nextTimeLimit);
    setTimeLeftMs(nextTimeLimit);
    setAnswerText('');
    setFeedback(null);
  }, []);

  const finishRound = useCallback(
    (reason: FinishReason, finalAnswers = answersRef.current, finalScore = scoreRef.current) => {
      clearAdvanceTimeout();

      const activeConfig = configRef.current;
      const record = createRoundRecord({
        mode: activeConfig.mode,
        difficulty: activeConfig.difficulty,
        iterationsConfigured: activeConfig.iterations,
        dynamicTime: activeConfig.dynamicTime,
        totalDurationMs: Date.now() - roundStartedAtRef.current,
        totalTimeLimitMs:
          activeConfig.mode === 'timeAttack'
            ? DIFFICULTIES[activeConfig.difficulty].totalTimeMs
            : undefined,
        finishReason: reason,
        score: finalScore,
        answers: finalAnswers,
      });

      setLastRecord(record);
      setCurrent(null);
      setFeedback(null);
      setTotalLeftMs(0);
      updatePhase('results');
      void addRecord(record);
    },
    [addRecord, clearAdvanceTimeout, updatePhase]
  );

  const emitFeedback = (status: AnswerStatus) => {
    if (process.env.EXPO_OS !== 'ios') {
      return;
    }

    const feedbackType =
      status === 'correct'
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error;

    void Haptics.notificationAsync(feedbackType).catch(() => undefined);
  };

  const settleAnswer = useCallback(
    (status: AnswerStatus, givenAnswer: number | boolean | null) => {
      if (settlingRef.current || phaseRef.current !== 'playing' || !current) {
        return;
      }

      settlingRef.current = true;

      const now = Date.now();
      const responseTimeMs =
        status === 'timeout'
          ? currentTimeLimitMs
          : Math.max(0, Math.min(currentTimeLimitMs, now - questionStartedAtRef.current));
      const scoreDelta = getScoreDelta(status, responseTimeMs, currentTimeLimitMs);
      // En verdadero/falso se guarda la igualdad completa para que el historial sea legible.
      const answerRecord: RoundAnswer = {
        id: current.id,
        expression:
          configRef.current.mode === 'trueFalse'
            ? `${current.expression} = ${current.proposedAnswer}`
            : current.expression,
        expectedAnswer: current.answer,
        givenAnswer,
        status,
        responseTimeMs,
        timeLimitMs: currentTimeLimitMs,
        scoreDelta,
      };
      const nextAnswers = [...answersRef.current, answerRecord];
      const nextScore = scoreRef.current + scoreDelta;
      const activeConfig = configRef.current;
      const activeQuestionNumber = questionNumberRef.current;
      const finishedByIteration =
        activeConfig.mode !== 'timeAttack' && activeQuestionNumber >= activeConfig.iterations;
      const failedTimeAttack = activeConfig.mode === 'timeAttack' && status !== 'correct';
      const finishReason: FinishReason =
        failedTimeAttack && status === 'timeout'
          ? 'timeExpired'
          : failedTimeAttack
            ? 'failed'
            : 'completed';

      answersRef.current = nextAnswers;
      scoreRef.current = nextScore;
      setScore(nextScore);
      setFeedback({
        status,
        scoreDelta,
        correctAnswer: current.answer,
      });
      emitFeedback(status);

      // La pausa deja ver el feedback antes de avanzar o cerrar la ronda.
      advanceTimeoutRef.current = setTimeout(() => {
        if (failedTimeAttack || finishedByIteration) {
          finishRound(finishReason, nextAnswers, nextScore);
          return;
        }

        launchChallenge(activeQuestionNumber + 1, activeConfig);
      }, 520);
    },
    [current, currentTimeLimitMs, finishRound, launchChallenge]
  );

  useEffect(() => {
    if (phase !== 'playing' || feedback || !current) {
      return undefined;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const activeConfig = configRef.current;
      const nextQuestionTimeLeft = Math.max(
        0,
        currentTimeLimitMs - (now - questionStartedAtRef.current)
      );
      const nextTotalLeft =
        activeConfig.mode === 'timeAttack'
          ? Math.max(
              0,
              DIFFICULTIES[activeConfig.difficulty].totalTimeMs - (now - roundStartedAtRef.current)
            )
          : totalLeftMs;

      setTimeLeftMs(nextQuestionTimeLeft);

      if (activeConfig.mode === 'timeAttack') {
        setTotalLeftMs(nextTotalLeft);
      }

      // Un solo camino resuelve el timeout para no duplicar registros de respuesta.
      if (nextQuestionTimeLeft <= 0 || (activeConfig.mode === 'timeAttack' && nextTotalLeft <= 0)) {
        settleAnswer('timeout', null);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [current, currentTimeLimitMs, feedback, phase, settleAnswer, totalLeftMs]);

  useEffect(
    () => () => {
      clearAdvanceTimeout();
    },
    [clearAdvanceTimeout]
  );

  const beginRound = () => {
    const activeConfig = configRef.current;

    clearAdvanceTimeout();
    answersRef.current = [];
    scoreRef.current = 0;
    roundStartedAtRef.current = Date.now();
    setScore(0);
    setLastRecord(null);
    setTotalLeftMs(DIFFICULTIES[activeConfig.difficulty].totalTimeMs);
    updatePhase('playing');
    launchChallenge(1, activeConfig);
  };

  const resetGame = () => {
    const activeConfig = configRef.current;

    clearAdvanceTimeout();
    settlingRef.current = false;
    answersRef.current = [];
    scoreRef.current = 0;
    questionNumberRef.current = 1;
    setCurrent(null);
    setFeedback(null);
    setAnswerText('');
    setScore(0);
    setLastRecord(null);
    setQuestionNumber(1);
    setTimeLeftMs(getQuestionTimeLimitMs(activeConfig.difficulty, 0, activeConfig.dynamicTime));
    setTotalLeftMs(DIFFICULTIES[activeConfig.difficulty].totalTimeMs);
    updatePhase('setup');
  };

  const submitDirectAnswer = () => {
    if (!current || answerText.trim().length === 0) {
      return;
    }

    const normalizedAnswer = Number(answerText.replace(',', '.'));

    if (Number.isNaN(normalizedAnswer)) {
      return;
    }

    settleAnswer(normalizedAnswer === current.answer ? 'correct' : 'incorrect', normalizedAnswer);
  };

  const submitBooleanAnswer = (answer: boolean) => {
    if (!current || typeof current.expectedTruth !== 'boolean') {
      return;
    }

    settleAnswer(answer === current.expectedTruth ? 'correct' : 'incorrect', answer);
  };

  const submitChoiceAnswer = (answer: number) => {
    if (!current) {
      return;
    }

    settleAnswer(answer === current.answer ? 'correct' : 'incorrect', answer);
  };

  return {
    phase,
    config,
    current,
    answerText,
    setAnswerText,
    questionNumber,
    score,
    feedback,
    timeLeftMs,
    totalLeftMs,
    lastRecord,
    selectedDifficulty,
    questionProgress,
    totalProgress,
    storageError,
    beginRound,
    resetGame,
    updateConfig,
    submitDirectAnswer,
    submitBooleanAnswer,
    submitChoiceAnswer,
  };
}
