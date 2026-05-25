import { ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PlayingPanel } from '@/components/game/playing-panel';
import { ResultsPanel } from '@/components/game/results-panel';
import { SetupPanel } from '@/components/game/setup-panel';
import { palette } from '@/constants/app-theme';
import { useRoundController } from '@/hooks/use-round-controller';

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const { height, width } = useWindowDimensions();
  const round = useRoundController();
  const isCompact = height < 760 || width < 380;
  const topInset = 18 + insets.top;

  if (round.phase === 'playing' && round.current) {
    return (
      <PlayingPanel
        config={round.config}
        current={round.current}
        answerText={round.answerText}
        questionNumber={round.questionNumber}
        score={round.score}
        feedback={round.feedback}
        timeLeftMs={round.timeLeftMs}
        totalLeftMs={round.totalLeftMs}
        questionProgress={round.questionProgress}
        totalProgress={round.totalProgress}
        topInset={topInset}
        isCompact={isCompact}
        onAnswerTextChange={round.setAnswerText}
        onReset={round.resetGame}
        onSubmitDirectAnswer={round.submitDirectAnswer}
        onSubmitBooleanAnswer={round.submitBooleanAnswer}
        onSubmitChoiceAnswer={round.submitChoiceAnswer}
      />
    );
  }

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[styles.scrollContent, { paddingTop: topInset }]}>
      {round.phase === 'setup' && (
        <SetupPanel
          config={round.config}
          selectedDifficulty={round.selectedDifficulty}
          storageError={round.storageError}
          onBeginRound={round.beginRound}
          onUpdateConfig={round.updateConfig}
        />
      )}

      {round.phase === 'results' && round.lastRecord && (
        <ResultsPanel
          lastRecord={round.lastRecord}
          onBeginRound={round.beginRound}
          onReset={round.resetGame}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    backgroundColor: palette.background,
    gap: 16,
    minHeight: '100%',
    padding: 18,
    paddingBottom: 36,
  },
});
