import { StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/app-theme';
import { DIFFICULTIES, GAME_MODES, type RoundRecord, formatDate, formatMs } from '@/lib/mental-game';

type RecordRowProps = {
  record: RoundRecord;
  prefix?: string;
};

export function RecordRow({ record, prefix }: RecordRowProps) {
  return (
    <View style={styles.recordRow}>
      <View style={styles.recordCopy}>
        <Text selectable style={styles.rowTitle}>
          {prefix ? `${prefix} · ` : ''}
          {GAME_MODES[record.mode].label} · {DIFFICULTIES[record.difficulty].label}
        </Text>
        <Text style={styles.rowMeta}>
          {formatDate(record.playedAt)} · {record.stats.accuracy}% ·{' '}
          {formatMs(record.stats.averageResponseMs)}
        </Text>
      </View>
      <Text selectable style={styles.score}>
        {record.score}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  recordRow: {
    alignItems: 'center',
    borderColor: palette.line,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
    padding: 10,
  },
  recordCopy: {
    flex: 1,
    gap: 3,
  },
  rowTitle: {
    color: palette.ink,
    fontSize: 15,
    fontWeight: '900',
  },
  rowMeta: {
    color: palette.muted,
    fontSize: 12,
    lineHeight: 17,
  },
  score: {
    color: palette.primary,
    fontSize: 21,
    fontVariant: ['tabular-nums'],
    fontWeight: '900',
  },
});
