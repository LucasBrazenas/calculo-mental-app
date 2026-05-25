import { StyleSheet, Text } from 'react-native';

import { palette } from '@/constants/app-theme';

export function SectionTitle({ title }: { title: string }) {
  return <Text style={styles.sectionTitle}>{title}</Text>;
}

const styles = StyleSheet.create({
  sectionTitle: {
    color: palette.ink,
    fontSize: 17,
    fontWeight: '900',
  },
});
