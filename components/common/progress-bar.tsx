import { StyleSheet, View } from 'react-native';

import { palette } from '@/constants/app-theme';

type ProgressBarProps = {
  progress: number;
  secondary?: boolean;
};

export function ProgressBar({ progress, secondary }: ProgressBarProps) {
  return (
    <View style={styles.progressTrack}>
      <View
        style={[
          styles.progressFill,
          secondary && styles.progressFillSecondary,
          { width: `${Math.round(progress * 100)}%` },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  progressTrack: {
    backgroundColor: '#E2E8F0',
    borderRadius: 999,
    height: 8,
    overflow: 'hidden',
  },
  progressFill: {
    backgroundColor: palette.warn,
    borderRadius: 999,
    height: '100%',
  },
  progressFillSecondary: {
    backgroundColor: palette.primary,
  },
});
