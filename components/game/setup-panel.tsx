import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MiniButton, PrimaryButton } from '@/components/common/action-buttons';
import { SectionTitle } from '@/components/common/section-title';
import { palette } from '@/constants/app-theme';
import { DIFFICULTIES, GAME_MODES, type Difficulty, type GameMode, formatMs } from '@/lib/mental-game';
import type { GameConfig } from '@/types/game';

type SetupPanelProps = {
  config: GameConfig;
  selectedDifficulty: (typeof DIFFICULTIES)[Difficulty];
  storageError: string | null;
  onBeginRound: () => void;
  onUpdateConfig: <K extends keyof GameConfig>(key: K, value: GameConfig[K]) => void;
};

export function SetupPanel({
  config,
  selectedDifficulty,
  storageError,
  onBeginRound,
  onUpdateConfig,
}: SetupPanelProps) {
  return (
    <View style={styles.stack}>
      <View style={styles.simpleHeader}>
        <Text style={styles.screenTitle}>Cálculo mental</Text>
        <Text style={styles.screenSubtitle}>Elegí modo, dificultad y empezá la ronda.</Text>
      </View>

      <View style={styles.card}>
        <SectionTitle title="Dificultad" />
        <View style={styles.segmentRow}>
          {(Object.keys(DIFFICULTIES) as Difficulty[]).map((difficulty) => (
            <SetupOption
              key={difficulty}
              label={DIFFICULTIES[difficulty].label}
              selected={config.difficulty === difficulty}
              onPress={() => onUpdateConfig('difficulty', difficulty)}
            />
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <SectionTitle title="Modo" />
        <View style={styles.modeList}>
          {(Object.keys(GAME_MODES) as GameMode[]).map((mode) => (
            <SetupOption
              key={mode}
              label={GAME_MODES[mode].label}
              selected={config.mode === mode}
              onPress={() => onUpdateConfig('mode', mode)}
            />
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <SectionTitle title="Ronda" />
        <View style={styles.settingLine}>
          <View style={styles.settingText}>
            <Text style={styles.settingLabel}>Operaciones</Text>
            <Text style={styles.settingHint}>Para todos los modos salvo contra reloj.</Text>
          </View>
          <View style={styles.stepper}>
            <MiniButton
              label="-"
              disabled={config.iterations <= 5}
              onPress={() => onUpdateConfig('iterations', Math.max(5, config.iterations - 5))}
            />
            <Text selectable style={styles.stepperValue}>
              {config.iterations}
            </Text>
            <MiniButton
              label="+"
              disabled={config.iterations >= 30}
              onPress={() => onUpdateConfig('iterations', Math.min(30, config.iterations + 5))}
            />
          </View>
        </View>

        <Pressable
          onPress={() => onUpdateConfig('dynamicTime', !config.dynamicTime)}
          style={({ pressed }) => [
            styles.settingLine,
            styles.toggleLine,
            config.dynamicTime && styles.toggleLineOn,
            pressed && styles.pressed,
          ]}>
          <View style={styles.settingText}>
            <Text style={styles.settingLabel}>Tiempo dinámico</Text>
            <Text style={styles.settingHint}>Baja un poco en cada pregunta.</Text>
          </View>
          <View style={[styles.switchTrack, config.dynamicTime && styles.switchTrackOn]}>
            <View style={[styles.switchThumb, config.dynamicTime && styles.switchThumbOn]} />
          </View>
        </Pressable>

        <View style={styles.infoLine}>
          <Text style={styles.infoText}>Por pregunta: {formatMs(selectedDifficulty.baseTimeMs)}</Text>
          <Text style={styles.infoText}>Contra reloj: {formatMs(selectedDifficulty.totalTimeMs)}</Text>
        </View>
      </View>

      {storageError && <Text style={styles.errorText}>{storageError}</Text>}

      <PrimaryButton label="Iniciar" onPress={onBeginRound} />
    </View>
  );
}

function SetupOption({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.setupOption,
        selected && styles.setupOptionSelected,
        pressed && styles.pressed,
      ]}>
      <Text style={[styles.setupOptionText, selected && styles.setupOptionTextSelected]}>{label}</Text>
    </Pressable>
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
  segmentRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modeList: {
    gap: 8,
  },
  setupOption: {
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderColor: palette.line,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  setupOptionSelected: {
    backgroundColor: palette.primarySoft,
    borderColor: palette.primary,
  },
  setupOptionText: {
    color: palette.muted,
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
  },
  setupOptionTextSelected: {
    color: palette.primary,
  },
  settingLine: {
    alignItems: 'center',
    borderColor: palette.line,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
    padding: 12,
  },
  toggleLine: {
    backgroundColor: '#F8FAFC',
  },
  toggleLineOn: {
    backgroundColor: palette.primarySoft,
    borderColor: palette.primary,
  },
  settingText: {
    flex: 1,
  },
  settingLabel: {
    color: palette.ink,
    fontSize: 15,
    fontWeight: '900',
  },
  settingHint: {
    color: palette.muted,
    fontSize: 12,
    marginTop: 2,
  },
  stepper: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 0,
    gap: 6,
  },
  stepperValue: {
    color: palette.ink,
    fontSize: 18,
    fontVariant: ['tabular-nums'],
    fontWeight: '900',
    minWidth: 30,
    textAlign: 'center',
  },
  switchTrack: {
    alignItems: 'center',
    backgroundColor: '#CBD5E1',
    borderRadius: 999,
    flexDirection: 'row',
    flexShrink: 0,
    height: 30,
    justifyContent: 'flex-start',
    padding: 3,
    width: 54,
  },
  switchTrackOn: {
    backgroundColor: palette.primary,
    justifyContent: 'flex-end',
  },
  switchThumb: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    height: 24,
    width: 24,
  },
  switchThumbOn: {},
  infoLine: {
    gap: 4,
  },
  infoText: {
    color: palette.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  errorText: {
    color: palette.danger,
    fontSize: 14,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.75,
  },
});
