import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, SecondaryButton } from '@/components/common/action-buttons';
import { MetricCard } from '@/components/common/metric-card';
import { SectionTitle } from '@/components/common/section-title';
import { palette } from '@/constants/app-theme';
import { DIFFICULTIES, GAME_MODES, type RoundRecord, formatMs } from '@/lib/mental-game';

type ResultsPanelProps = {
  lastRecord: RoundRecord;
  onBeginRound: () => void;
  onReset: () => void;
};

const RESULT_METRIC_MIN_WIDTH = 132;

export function ResultsPanel({ lastRecord, onBeginRound, onReset }: ResultsPanelProps) {
  return (
    <View style={styles.stack}>
      <View style={styles.simpleHeader}>
        <Text style={styles.screenTitle}>Resultado</Text>
        <Text style={styles.screenSubtitle}>
          {GAME_MODES[lastRecord.mode].label} · {DIFFICULTIES[lastRecord.difficulty].label}
        </Text>
      </View>

      <View style={styles.card}>
        <View style={styles.resultGrid}>
          <MetricCard
            label="Puntos"
            value={lastRecord.score.toString()}
            large
            compact
            minWidth={RESULT_METRIC_MIN_WIDTH}
          />
          <MetricCard
            label="Precisión"
            value={`${lastRecord.stats.accuracy}%`}
            large
            compact
            minWidth={RESULT_METRIC_MIN_WIDTH}
          />
          <MetricCard
            label="Correctas"
            value={lastRecord.stats.correct.toString()}
            compact
            minWidth={RESULT_METRIC_MIN_WIDTH}
          />
          <MetricCard
            label="Incorrectas"
            value={lastRecord.stats.incorrect.toString()}
            warning
            compact
            minWidth={RESULT_METRIC_MIN_WIDTH}
          />
          <MetricCard
            label="Sin responder"
            value={lastRecord.stats.unanswered.toString()}
            warning
            compact
            minWidth={RESULT_METRIC_MIN_WIDTH}
          />
          <MetricCard
            label="Promedio"
            value={formatMs(lastRecord.stats.averageResponseMs)}
            compact
            minWidth={RESULT_METRIC_MIN_WIDTH}
          />
        </View>
      </View>

      <View style={styles.card}>
        <SectionTitle title="Últimas respuestas" />
        {lastRecord.answers.slice(-5).map((answer) => (
          <View key={answer.id} style={styles.answerHistoryRow}>
            <View style={styles.answerHistoryCopy}>
              <Text selectable style={styles.answerExpression}>
                {answer.expression}
              </Text>
              <Text style={styles.answerMeta}>
                {answer.status === 'timeout'
                  ? 'Sin respuesta'
                  : `Tu respuesta: ${String(answer.givenAnswer)}`}{' '}
                · {formatMs(answer.responseTimeMs)}
              </Text>
            </View>
            <Text
              style={[
                styles.answerDelta,
                answer.scoreDelta >= 0 ? styles.successText : styles.dangerText,
              ]}>
              {answer.scoreDelta > 0 ? '+' : ''}
              {answer.scoreDelta}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.twoActions}>
        <PrimaryButton label="Otra ronda" onPress={onBeginRound} />
        <SecondaryButton label="Configurar" onPress={onReset} />
      </View>

      <Link href="/explore" asChild>
        <Pressable style={styles.linkButton}>
          <Text adjustsFontSizeToFit numberOfLines={1} style={styles.linkButtonLabel}>
            Ver historial
          </Text>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: 14,
  },
  simpleHeader: {
    gap: 4,
    paddingTop: 6,
  },
  screenTitle: {
    color: palette.ink,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0,
  },
  screenSubtitle: {
    color: palette.muted,
    fontSize: 15,
    lineHeight: 21,
  },
  card: {
    backgroundColor: palette.card,
    borderColor: palette.line,
    borderRadius: 8,
    borderWidth: 1,
    gap: 12,
    padding: 14,
  },
  resultGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  answerHistoryRow: {
    alignItems: 'center',
    borderColor: palette.line,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
    padding: 10,
  },
  answerHistoryCopy: {
    flex: 1,
    gap: 3,
  },
  answerExpression: {
    color: palette.ink,
    fontSize: 15,
    fontWeight: '900',
  },
  answerMeta: {
    color: palette.muted,
    fontSize: 12,
  },
  answerDelta: {
    fontSize: 17,
    fontVariant: ['tabular-nums'],
    fontWeight: '900',
  },
  twoActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  linkButton: {
    alignItems: 'center',
    borderColor: palette.line,
    borderRadius: 8,
    borderWidth: 1,
    padding: 13,
  },
  linkButtonLabel: {
    color: palette.primary,
    fontSize: 15,
    fontWeight: '900',
    textAlign: 'center',
  },
  successText: {
    color: palette.success,
  },
  dangerText: {
    color: palette.danger,
  },
});
