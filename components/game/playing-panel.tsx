import { KeyboardAvoidingView, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { PrimaryButton, SecondaryButton } from '@/components/common/action-buttons';
import { MetricCard } from '@/components/common/metric-card';
import { ProgressBar } from '@/components/common/progress-bar';
import { palette } from '@/constants/app-theme';
import { DIFFICULTIES, GAME_MODES, type Challenge, formatMs } from '@/lib/mental-game';
import type { Feedback, GameConfig } from '@/types/game';

type PlayingPanelProps = {
  config: GameConfig;
  current: Challenge;
  answerText: string;
  questionNumber: number;
  score: number;
  feedback: Feedback | null;
  timeLeftMs: number;
  totalLeftMs: number;
  questionProgress: number;
  totalProgress: number;
  topInset: number;
  isCompact: boolean;
  onAnswerTextChange: (value: string) => void;
  onReset: () => void;
  onSubmitDirectAnswer: () => void;
  onSubmitBooleanAnswer: (answer: boolean) => void;
  onSubmitChoiceAnswer: (answer: number) => void;
};

export function PlayingPanel({
  config,
  current,
  answerText,
  questionNumber,
  score,
  feedback,
  timeLeftMs,
  totalLeftMs,
  questionProgress,
  totalProgress,
  topInset,
  isCompact,
  onAnswerTextChange,
  onReset,
  onSubmitDirectAnswer,
  onSubmitBooleanAnswer,
  onSubmitChoiceAnswer,
}: PlayingPanelProps) {
  return (
    <KeyboardAvoidingView
      behavior={process.env.EXPO_OS === 'ios' ? 'padding' : undefined}
      style={styles.fixedScreen}>
      <View style={[styles.playingShell, { paddingTop: topInset }]}>
        <View style={styles.playingHeader}>
          <View>
            <Text style={styles.smallLabel}>
              {GAME_MODES[config.mode].label} · {DIFFICULTIES[config.difficulty].label}
            </Text>
            <Text style={styles.playingTitle}>Cálculo mental</Text>
          </View>
          <Pressable onPress={onReset} style={styles.textButton}>
            <Text style={styles.textButtonLabel}>Salir</Text>
          </Pressable>
        </View>

        <View style={styles.scoreStrip}>
          <MetricCard label="Puntos" value={score.toString()} />
          <MetricCard
            label={config.mode === 'timeAttack' ? 'Op.' : 'Pregunta'}
            value={
              config.mode === 'timeAttack'
                ? questionNumber.toString()
                : `${questionNumber}/${config.iterations}`
            }
          />
          <MetricCard label="Tiempo" value={formatMs(timeLeftMs)} warning />
        </View>

        <ProgressBar progress={questionProgress} />
        {config.mode === 'timeAttack' && (
          <View style={styles.totalTimeBlock}>
            <Text style={styles.totalTimeText}>Total {formatMs(totalLeftMs)}</Text>
            <ProgressBar progress={totalProgress} secondary />
          </View>
        )}

        <View style={styles.operationBox}>
          <Text
            selectable
            adjustsFontSizeToFit
            numberOfLines={1}
            style={[styles.operation, isCompact && styles.operationCompact]}>
            {config.mode === 'trueFalse'
              ? `${current.expression} = ${current.proposedAnswer}`
              : current.expression}
          </Text>
        </View>

        <View style={styles.answerArea}>
          {config.mode === 'classic' || config.mode === 'timeAttack' ? (
            <>
              <TextInput
                value={answerText}
                onChangeText={onAnswerTextChange}
                editable={!feedback}
                keyboardType="numeric"
                returnKeyType="done"
                onSubmitEditing={onSubmitDirectAnswer}
                placeholder="Resultado"
                placeholderTextColor="#94A3B8"
                style={styles.answerInput}
              />
              <PrimaryButton
                label="Responder"
                disabled={!answerText.trim() || Boolean(feedback)}
                onPress={onSubmitDirectAnswer}
              />
            </>
          ) : null}

          {config.mode === 'trueFalse' && (
            <View style={styles.twoActions}>
              <PrimaryButton
                label="Verdadero"
                disabled={Boolean(feedback)}
                onPress={() => onSubmitBooleanAnswer(true)}
              />
              <SecondaryButton
                label="Falso"
                disabled={Boolean(feedback)}
                onPress={() => onSubmitBooleanAnswer(false)}
              />
            </View>
          )}

          {config.mode === 'multipleChoice' && current.options && (
            <View style={styles.optionGrid}>
              {current.options.map((option) => (
                <SecondaryButton
                  key={option}
                  label={option.toString()}
                  disabled={Boolean(feedback)}
                  onPress={() => onSubmitChoiceAnswer(option)}
                />
              ))}
            </View>
          )}
        </View>

        <View
          style={[
            styles.feedbackSlot,
            feedback?.status === 'correct' && styles.feedbackOk,
            feedback && feedback.status !== 'correct' && styles.feedbackBad,
          ]}>
          {feedback ? (
            <>
              <Text
                style={[
                  styles.feedbackTitle,
                  feedback.status === 'correct' ? styles.successText : styles.dangerText,
                ]}>
                {feedback.status === 'correct'
                  ? 'Correcto'
                  : feedback.status === 'timeout'
                    ? 'Sin respuesta'
                    : 'Incorrecto'}
              </Text>
              <Text style={styles.feedbackText}>
                {feedback.scoreDelta > 0 ? '+' : ''}
                {feedback.scoreDelta} pts · respuesta {feedback.correctAnswer}
              </Text>
            </>
          ) : (
            <Text style={styles.feedbackPlaceholder}>Respondé antes de que termine el tiempo.</Text>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fixedScreen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  playingShell: {
    flex: 1,
    gap: 14,
    justifyContent: 'space-between',
    padding: 18,
  },
  playingHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  smallLabel: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  playingTitle: {
    color: palette.ink,
    fontSize: 22,
    fontWeight: '900',
  },
  textButton: {
    borderColor: palette.line,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  textButtonLabel: {
    color: palette.danger,
    fontSize: 13,
    fontWeight: '900',
  },
  scoreStrip: {
    flexDirection: 'row',
    gap: 10,
  },
  totalTimeBlock: {
    gap: 6,
  },
  totalTimeText: {
    color: palette.muted,
    fontSize: 13,
    fontWeight: '800',
  },
  operationBox: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    minHeight: 120,
  },
  operation: {
    color: palette.ink,
    fontSize: 58,
    fontVariant: ['tabular-nums'],
    fontWeight: '900',
    letterSpacing: 0,
  },
  operationCompact: {
    fontSize: 46,
  },
  answerArea: {
    gap: 10,
  },
  answerInput: {
    backgroundColor: palette.card,
    borderColor: palette.line,
    borderRadius: 8,
    borderWidth: 1,
    color: palette.ink,
    fontSize: 24,
    fontVariant: ['tabular-nums'],
    fontWeight: '800',
    minHeight: 56,
    paddingHorizontal: 14,
  },
  twoActions: {
    flexDirection: 'row',
    gap: 10,
  },
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  feedbackSlot: {
    backgroundColor: palette.card,
    borderColor: palette.line,
    borderRadius: 8,
    borderWidth: 1,
    minHeight: 62,
    padding: 10,
  },
  feedbackOk: {
    borderColor: palette.success,
  },
  feedbackBad: {
    borderColor: palette.danger,
  },
  feedbackTitle: {
    fontSize: 16,
    fontWeight: '900',
  },
  feedbackText: {
    color: palette.muted,
    fontSize: 13,
    marginTop: 2,
  },
  feedbackPlaceholder: {
    color: palette.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  successText: {
    color: palette.success,
  },
  dangerText: {
    color: palette.danger,
  },
});
