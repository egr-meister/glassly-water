// Settings screen. Shortcuts, data controls, disclaimers, privacy note.

import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../context/AppContext';
import ConfirmModal from '../components/ConfirmModal';
import { ToggleRow, InlineNote, SectionLabel, Divider } from '../components/ui';
import { colors, spacing, radius, font } from '../theme/theme';
import { formatTotal } from '../utils/units';

function LinkRow({ label, value, onPress }) {
  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={styles.linkRow}>
      <Text style={styles.linkLabel}>{label}</Text>
      <View style={styles.linkRight}>
        {value ? <Text style={styles.linkValue}>{value}</Text> : null}
        <Text style={styles.chevron}>›</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function SettingsScreen({ navigation }) {
  const {
    settings,
    unit,
    dailyGoalMl,
    setCompactMode,
    showOnboardingAgain,
    deleteAllEntries,
    deleteAllGlasses,
    resetAllData,
  } = useApp();

  const [dialog, setDialog] = useState(null); // 'entries' | 'glasses' | 'all'

  function runDialogAction() {
    const which = dialog;
    setDialog(null);
    if (which === 'entries') deleteAllEntries();
    else if (which === 'glasses') deleteAllGlasses();
    else if (which === 'all') {
      resetAllData().then(() => {
        navigation.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
      });
    }
  }

  function onShowOnboarding() {
    showOnboardingAgain();
    navigation.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
  }

  const dialogText = {
    entries: {
      title: 'Delete all water records?',
      message: 'This removes every water entry from every day. Your saved glasses stay. This cannot be undone.',
      confirm: 'Delete Records',
    },
    glasses: {
      title: 'Delete all custom glasses?',
      message: 'This removes every glass from your shelf. Past water history keeps its own saved amounts. This cannot be undone.',
      confirm: 'Delete Glasses',
    },
    all: {
      title: 'Reset all local data?',
      message: 'This clears glasses, entries, goals, units, and reminders, then restores starter glasses. This cannot be undone.',
      confirm: 'Reset Everything',
    },
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <SectionLabel>Tracking</SectionLabel>
        <View style={styles.group}>
          <LinkRow
            label="Daily goal"
            value={formatTotal(dailyGoalMl, unit)}
            onPress={() => navigation.navigate('GoalSettings')}
          />
          <Divider />
          <LinkRow
            label="Units"
            value={unit === 'oz' ? 'Ounces (oz)' : 'Milliliters (ml)'}
            onPress={() => navigation.navigate('UnitSettings')}
          />
          <Divider />
          <LinkRow label="Reminders" onPress={() => navigation.navigate('ReminderSettings')} />
        </View>

        <SectionLabel style={{ marginTop: spacing.lg }}>Display</SectionLabel>
        <View style={[styles.group, styles.groupPadded]}>
          <ToggleRow
            label="Compact mode"
            description="Fit more glasses per shelf row."
            value={Boolean(settings?.compactMode)}
            onValueChange={setCompactMode}
          />
          <Divider />
          <LinkRow label="Show onboarding again" onPress={onShowOnboarding} />
        </View>

        <SectionLabel style={{ marginTop: spacing.lg }}>Local data</SectionLabel>
        <View style={styles.group}>
          <TouchableOpacity
            style={styles.dangerRow}
            activeOpacity={0.8}
            onPress={() => setDialog('entries')}
          >
            <Text style={styles.dangerText}>Delete all water records</Text>
          </TouchableOpacity>
          <Divider />
          <TouchableOpacity
            style={styles.dangerRow}
            activeOpacity={0.8}
            onPress={() => setDialog('glasses')}
          >
            <Text style={styles.dangerText}>Delete all custom glasses</Text>
          </TouchableOpacity>
          <Divider />
          <TouchableOpacity
            style={styles.dangerRow}
            activeOpacity={0.8}
            onPress={() => setDialog('all')}
          >
            <Text style={styles.dangerText}>Reset all local data</Text>
          </TouchableOpacity>
        </View>

        <SectionLabel style={{ marginTop: spacing.lg }}>About</SectionLabel>
        <View style={[styles.group, styles.groupPadded]}>
          <Text style={styles.aboutTitle}>Glassly Water</Text>
          <Text style={styles.aboutVersion}>Version 1.0.0 · Offline utility</Text>
          <Text style={styles.aboutText}>
            A practical, offline manual water tracker built around your own glasses, cups, and
            bottles. Not a medical app. It does not diagnose, treat, or give medical advice.
          </Text>
        </View>

        <InlineNote tone="warn" style={{ marginTop: spacing.lg }}>
          Glassly Water is a manual water tracker. It does not detect drinking automatically and
          does not connect to Health Connect, Google Fit, sensors, or wearable devices. Water
          intake is entered manually.
        </InlineNote>

        <InlineNote style={{ marginTop: spacing.md }}>
          Privacy: Glassly Water stores glasses, water entries, goals, units, reminders, and
          statistics only on this device. No account, no ads, no analytics, no internet
          connection, no sensors, no Google Fit, no Health Connect, and no notification
          permission.
        </InlineNote>

        <View style={{ height: spacing.xl }} />
      </ScrollView>

      <ConfirmModal
        visible={dialog !== null}
        title={dialog ? dialogText[dialog].title : ''}
        message={dialog ? dialogText[dialog].message : ''}
        confirmLabel={dialog ? dialogText[dialog].confirm : 'Confirm'}
        onConfirm={runDialogAction}
        onCancel={() => setDialog(null)}
      />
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
    overflow: 'hidden',
  },
  groupPadded: { paddingHorizontal: spacing.lg },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  linkLabel: { fontSize: font.body, color: colors.textPrimary, fontWeight: '600' },
  linkRight: { flexDirection: 'row', alignItems: 'center' },
  linkValue: { fontSize: font.small, color: colors.textMuted, marginRight: spacing.sm },
  chevron: { fontSize: 22, color: colors.textMuted },
  dangerRow: { paddingVertical: spacing.md, paddingHorizontal: spacing.lg },
  dangerText: { fontSize: font.body, color: colors.danger, fontWeight: '600' },
  aboutTitle: {
    fontSize: font.heading,
    fontWeight: '800',
    color: colors.textPrimary,
    paddingTop: spacing.md,
  },
  aboutVersion: { fontSize: font.small, color: colors.textMuted, marginTop: 2 },
  aboutText: {
    fontSize: font.small,
    color: colors.textSecondary,
    lineHeight: 20,
    marginTop: spacing.sm,
    paddingBottom: spacing.md,
  },
});
