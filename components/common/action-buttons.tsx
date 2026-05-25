import { Pressable, StyleSheet, Text } from 'react-native';

import { palette } from '@/constants/app-theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

export function PrimaryButton({ label, onPress, disabled }: ButtonProps) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        disabled && styles.disabledButton,
        pressed && !disabled && styles.pressed,
      ]}>
      <Text adjustsFontSizeToFit numberOfLines={1} style={styles.primaryButtonLabel}>
        {label}
      </Text>
    </Pressable>
  );
}

export function SecondaryButton({ label, onPress, disabled }: ButtonProps) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.secondaryButton,
        disabled && styles.disabledButton,
        pressed && !disabled && styles.pressed,
      ]}>
      <Text adjustsFontSizeToFit numberOfLines={1} style={styles.secondaryButtonLabel}>
        {label}
      </Text>
    </Pressable>
  );
}

export function MiniButton({ label, onPress, disabled }: ButtonProps) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.miniButton,
        disabled && styles.disabledButton,
        pressed && !disabled && styles.pressed,
      ]}>
      <Text style={styles.miniButtonLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  primaryButton: {
    alignItems: 'center',
    backgroundColor: palette.primary,
    borderRadius: 8,
    flex: 1,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  primaryButtonLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    textAlign: 'center',
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: palette.card,
    borderColor: palette.primary,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    justifyContent: 'center',
    minHeight: 52,
    minWidth: '47%',
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  secondaryButtonLabel: {
    color: palette.primary,
    fontSize: 16,
    fontWeight: '900',
    textAlign: 'center',
  },
  miniButton: {
    alignItems: 'center',
    backgroundColor: palette.ink,
    borderRadius: 8,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  miniButtonLabel: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },
  disabledButton: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.75,
  },
});
