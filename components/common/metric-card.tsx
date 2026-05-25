import { StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/app-theme';

type MetricCardProps = {
  label: string;
  value: string;
  warning?: boolean;
  large?: boolean;
  minWidth?: number;
  compact?: boolean;
};

export function MetricCard({ label, value, warning, large, minWidth, compact }: MetricCardProps) {
  return (
    <View style={[styles.metric, compact && styles.metricCompact, minWidth ? { minWidth } : undefined]}>
      <Text numberOfLines={2} style={styles.metricLabel}>
        {label}
      </Text>
      <Text
        selectable
        style={[styles.metricValue, warning && styles.warningText, large && styles.metricValueLarge]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  metric: {
    backgroundColor: palette.card,
    borderColor: palette.line,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    gap: 4,
    minHeight: 64,
    padding: 10,
  },
  metricCompact: {
    minHeight: 82,
  },
  metricLabel: {
    color: palette.muted,
    fontSize: 11,
    fontWeight: '800',
    lineHeight: 14,
    textTransform: 'uppercase',
  },
  metricValue: {
    color: palette.primary,
    fontSize: 20,
    fontVariant: ['tabular-nums'],
    fontWeight: '900',
  },
  metricValueLarge: {
    fontSize: 26,
  },
  warningText: {
    color: palette.warn,
  },
});
