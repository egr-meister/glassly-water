// Reminder Settings screen. In-app reminder cards only. No system notifications.

import React from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../context/AppContext';
import { ToggleRow, InlineNote, Divider } from '../components/ui';
import { colors, spacing, radius } from '../theme/theme';

export default function ReminderSettingsScreen() {
  const { reminders, updateReminderSettings } = useApp();
  const enabled = reminders?.enabled !== false;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <InlineNote tone="warn" style={{ marginBottom: spacing.lg }}>
          These are in-app reminder cards only. They appear on the home screen while the app is
          open and do not send phone notifications.
        </InlineNote>

        <View style={styles.group}>
          <ToggleRow
            label="Enable in-app reminders"
            description="Show gentle reminder cards based on today's progress."
            value={enabled}
            onValueChange={(v) => updateReminderSettings({ enabled: v })}
          />
          <Divider />
          <ToggleRow
            label="Morning reminder"
            description="If nothing is logged by late morning."
            value={reminders?.morningEnabled !== false}
            onValueChange={(v) => updateReminderSettings({ morningEnabled: v })}
          />
          <Divider />
          <ToggleRow
            label="Afternoon reminder"
            description="If you're under half your goal in the afternoon."
            value={reminders?.afternoonEnabled !== false}
            onValueChange={(v) => updateReminderSettings({ afternoonEnabled: v })}
          />
          <Divider />
          <ToggleRow
            label="Evening reminder"
            description="A calm check-in if the goal isn't reached."
            value={reminders?.eveningEnabled !== false}
            onValueChange={(v) => updateReminderSettings({ eveningEnabled: v })}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  group: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.divider,
    paddingHorizontal: spacing.lg,
  },
});
