import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StatsPanel } from '@/components/stats/stats-panel';
import { useGameHistory } from '@/hooks/use-game-history';

export default function StatsScreen() {
  const insets = useSafeAreaInsets();
  const { records, isLoading, error, reload } = useGameHistory();

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload])
  );

  return (
    <StatsPanel
      records={records}
      isLoading={isLoading}
      error={error}
      topInset={18 + insets.top}
    />
  );
}
