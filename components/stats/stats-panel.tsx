import { Link } from 'expo-router';
import { useMemo } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { MetricCard } from '@/components/common/metric-card';
import { SectionTitle } from '@/components/common/section-title';
import { RecordRow } from '@/components/stats/record-row';
import { palette } from '@/constants/app-theme';
import {
  GAME_MODES,
  type GameMode,
  type RoundRecord,
  getBestRecords,
  summarizeRecords,
} from '@/lib/mental-game';

type StatsPanelProps = {
  records: RoundRecord[];
  isLoading: boolean;
  error: string | null;
  topInset: number;
};

export function StatsPanel({
  records,
  isLoading,
  error,
  topInset,
}: StatsPanelProps) {
  const aggregate = useMemo(() => summarizeRecords(records), [records]);
  const bestRecords = useMemo(() => getBestRecords(records, 3), [records]);
  const modeStats = useMemo(
    () =>
      (Object.keys(GAME_MODES) as GameMode[]).map((mode) => ({
        mode,
        stats: summarizeRecords(records.filter((record) => record.mode === mode)),
      })),
    [records]
  );

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[styles.content, { paddingTop: topInset }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Estadísticas</Text>
        <Text style={styles.subtitle}>Historial y mejores puntajes guardados localmente.</Text>
      </View>

      {isLoading && (
        <View style={styles.card}>
          <ActivityIndicator color={palette.primary} />
          <Text style={styles.mutedText}>Cargando...</Text>
        </View>
      )}

      {error && <Text style={styles.errorText}>{error}</Text>}

      {!isLoading && records.length === 0 && (
        <View style={styles.card}>
          <Text style={styles.emptyTitle}>Sin rondas todavía</Text>
          <Text style={styles.mutedText}>Jugá una ronda para ver tus estadísticas.</Text>
          <Link href="/" asChild>
            <Pressable style={styles.primaryButton}>
              <Text style={styles.primaryButtonLabel}>Jugar</Text>
            </Pressable>
          </Link>
        </View>
      )}

      {!isLoading && records.length > 0 && (
        <View style={styles.stack}>
          <View style={styles.card}>
            <View style={styles.metricGrid}>
              <MetricCard label="Rondas" value={aggregate.rounds.toString()} minWidth={135} />
              <MetricCard label="Preguntas" value={aggregate.questions.toString()} minWidth={135} />
              <MetricCard label="Precisión" value={`${aggregate.accuracy}%`} minWidth={135} />
              <MetricCard label="Mejor" value={aggregate.bestScore.toString()} minWidth={135} />
            </View>
          </View>

          <View style={styles.card}>
            <SectionTitle title="Por modo" />
            {modeStats.map(({ mode, stats }) => (
              <View key={mode} style={styles.modeRow}>
                <View style={styles.modeRowTop}>
                  <Text selectable numberOfLines={2} style={styles.rowTitle}>
                    {GAME_MODES[mode].label}
                  </Text>
                  <Text style={styles.rowMeta}>
                    {stats.questions === 0 ? 'Sin datos' : `${stats.accuracy}%`}
                  </Text>
                </View>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${stats.questions === 0 ? 2 : stats.accuracy}%` },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <SectionTitle title="Mejores" />
            {bestRecords.map((record, index) => (
              <RecordRow key={record.id} record={record} prefix={`#${index + 1}`} />
            ))}
          </View>

          <View style={styles.card}>
            <SectionTitle title="Historial" />
            {records.slice(0, 10).map((record) => (
              <RecordRow key={record.id} record={record} />
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    backgroundColor: palette.background,
    gap: 16,
    minHeight: '100%',
    padding: 18,
    paddingBottom: 36,
  },
  header: {
    gap: 4,
    paddingTop: 6,
  },
  title: {
    color: palette.ink,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0,
  },
  subtitle: {
    color: palette.muted,
    fontSize: 15,
    lineHeight: 21,
  },
  stack: {
    gap: 14,
  },
  card: {
    backgroundColor: palette.card,
    borderColor: palette.line,
    borderRadius: 8,
    borderWidth: 1,
    gap: 12,
    padding: 14,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  modeRow: {
    gap: 7,
  },
  modeRowTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  rowTitle: {
    color: palette.ink,
    flex: 1,
    fontSize: 15,
    fontWeight: '900',
    lineHeight: 20,
  },
  rowMeta: {
    color: palette.muted,
    flexShrink: 0,
    fontSize: 12,
    lineHeight: 17,
  },
  barTrack: {
    backgroundColor: '#E2E8F0',
    borderRadius: 999,
    height: 8,
    overflow: 'hidden',
  },
  barFill: {
    backgroundColor: palette.primary,
    borderRadius: 999,
    height: '100%',
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: palette.primary,
    borderRadius: 8,
    justifyContent: 'center',
    minHeight: 50,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  primaryButtonLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  emptyTitle: {
    color: palette.ink,
    fontSize: 18,
    fontWeight: '900',
  },
  mutedText: {
    color: palette.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  errorText: {
    color: palette.danger,
    fontSize: 14,
    fontWeight: '800',
  },
});
