// Goal Settings screen. Edit the daily water goal (stored in ml).

import React, { useState } from 'react';
import { ScrollView, Text, TextInput, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../context/AppContext';
import { PrimaryButton, SecondaryButton, InlineNote } from '../components/ui';
import { colors, spacing, radius, font } from '../theme/theme';
import { DEFAULT_GOAL_ML, MAX_GOAL_ML } from '../storage/models';
import { unitLabel, mlToInputValue, inputValueToMl, formatTotal } from '../utils/units';

export default function GoalSettingsScreen({ navigation }) {
  const { dailyGoalMl, unit, setDailyGoal } = useApp();
  const [goalText, setGoalText] = useState(mlToInputValue(dailyGoalMl, unit));
  const [error, setError] = useState('');

  const previewMl = inputValueToMl(goalText, unit);

  function onSave() {
    const ml = inputValueToMl(goalText, unit);
    if (!Number.isFinite(ml) || ml <= 0) {
      setError('Goal must be greater than 0.');
      return;
    }
    if (ml > MAX_GOAL_ML) {
      setError(`Goal should not exceed ${MAX_GOAL_ML} ml.`);
      return;
    }
    setError('');
    setDailyGoal(ml);
    navigation.goBack();
  }

  function onReset() {
    setGoalText(mlToInputValue(DEFAULT_GOAL_ML, unit));
    setError('');
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.preview}>
          <Text style={styles.previewLabel}>Current daily goal</Text>
          <Text style={styles.previewValue}>{formatTotal(dailyGoalMl, unit)}</Text>
        </View>

        <Text style={styles.label}>Daily goal ({unitLabel(unit)})</Text>
        <TextInput
          style={styles.input}
          value={goalText}
          onChangeText={setGoalText}
          placeholder={unit === 'oz' ? 'e.g. 68' : 'e.g. 2000'}
          placeholderTextColor={colors.textMuted}
          keyboardType="decimal-pad"
          maxLength={7}
        />
        {unit === 'oz' && previewMl > 0 ? (
          <Text style={styles.hint}>≈ {Math.round(previewMl)} ml stored internally.</Text>
        ) : null}

        {error ? (
          <InlineNote tone="warn" style={{ marginTop: spacing.md }}>
            {error}
          </InlineNote>
        ) : null}

        <PrimaryButton label="Save Goal" onPress={onSave} style={{ marginTop: spacing.lg }} />
        <SecondaryButton
          label="Reset to default (2000 ml)"
          onPress={onReset}
          style={{ marginTop: spacing.md }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  preview: {
    backgroundColor: colors.shelfPanel,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  previewLabel: { fontSize: font.small, color: colors.textMuted, fontWeight: '600' },
  previewValue: {
    fontSize: font.title,
    fontWeight: '800',
    color: colors.tealDark,
    marginTop: 4,
  },
  label: {
    fontSize: font.small,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.divider,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: font.body,
    color: colors.textPrimary,
  },
  hint: { fontSize: font.tiny, color: colors.textMuted, marginTop: 6 },
});
