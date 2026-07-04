// Day Detail screen. Shows a selected day's entries with edit/delete/reset.

import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../context/AppContext';
import ProgressStrip from '../components/ProgressStrip';
import ConfirmModal from '../components/ConfirmModal';
import { DangerButton, PrimaryButton, InlineNote } from '../components/ui';
import { colors, spacing, radius, font } from '../theme/theme';
import { entriesForDate, dailyTotal, goalProgress } from '../utils/stats';
import { formatAmount, formatTotal } from '../utils/units';
import { formatDateLabel, todayKey } from '../utils/date';

export default function DayDetailScreen({ navigation, route }) {
  const { entries, unit, dailyGoalMl, deleteEntry, resetDay } = useApp();
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const dateKey = route?.params?.dateKey ?? todayKey();
  const dayEntries = entriesForDate(entries, dateKey);
  const total = dailyTotal(entries, dateKey);
  const progress = goalProgress(total, dailyGoalMl);
  const reached = total >= dailyGoalMl;
  const isToday = dateKey === todayKey();

  function onReset() {
    setConfirmReset(false);
    resetDay(dateKey);
  }

  function onDelete() {
    const id = confirmDelete;
    setConfirmDelete(null);
    if (id) deleteEntry(id);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.summary}>
          <Text style={styles.date}>{formatDateLabel(dateKey)}</Text>
          <Text style={styles.total}>
            {formatTotal(total, unit)}{' '}
            <Text style={styles.goal}>of {formatTotal(dailyGoalMl, unit)}</Text>
          </Text>
          <View style={{ marginTop: spacing.md }}>
            <ProgressStrip progress={progress} />
          </View>
          <Text style={styles.status}>
            {reached ? 'Goal reached' : `${Math.round(Math.min(1, progress) * 100)}% of goal`}
            {' · '}
            {dayEntries.length} entr{dayEntries.length === 1 ? 'y' : 'ies'}
          </Text>
        </View>

        {isToday ? (
          <PrimaryButton
            label="Add water entry"
            onPress={() => navigation.navigate('EditEntry', { dateKey })}
            style={{ marginBottom: spacing.lg }}
          />
        ) : null}

        {dayEntries.length === 0 ? (
          <InlineNote>No water added on this day.</InlineNote>
        ) : (
          dayEntries.map((e) => (
            <View key={e.id} style={styles.entryRow}>
              <View style={styles.timeTag}>
                <Text style={styles.timeText}>{e.time}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.entryName} numberOfLines={1}>
                  {e.glassNameSnapshot}
                </Text>
                <Text style={styles.entryType}>{e.glassTypeSnapshot}</Text>
              </View>
              <Text style={styles.entryAmount}>{formatAmount(e.amountMl, unit)}</Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('EditEntry', { entryId: e.id })}
                style={styles.actionBtn}
                activeOpacity={0.7}
              >
                <Text style={styles.actionEdit}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setConfirmDelete(e.id)}
                style={styles.actionBtn}
                activeOpacity={0.7}
              >
                <Text style={styles.actionDelete}>✕</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        {dayEntries.length > 0 ? (
          <DangerButton
            label="Reset this day"
            onPress={() => setConfirmReset(true)}
            style={{ marginTop: spacing.lg }}
          />
        ) : null}
      </ScrollView>

      <ConfirmModal
        visible={confirmReset}
        title="Reset this day?"
        message="This deletes all water entries for this day. This cannot be undone."
        confirmLabel="Reset Day"
        onConfirm={onReset}
        onCancel={() => setConfirmReset(false)}
      />
      <ConfirmModal
        visible={confirmDelete !== null}
        title="Delete this entry?"
        message="This removes the water entry from your log."
        confirmLabel="Delete Entry"
        onConfirm={onDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  summary: {
    backgroundColor: colors.shelfPanel,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  date: { fontSize: font.body, color: colors.textSecondary, fontWeight: '600' },
  total: {
    fontSize: font.title,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 4,
  },
  goal: { fontSize: font.small, color: colors.textMuted, fontWeight: '600' },
  status: { fontSize: font.small, color: colors.tealDark, marginTop: spacing.sm, fontWeight: '600' },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  timeTag: {
    backgroundColor: colors.shelfPanel,
    borderRadius: radius.sm,
    paddingVertical: 4,
    paddingHorizontal: 8,
    marginRight: spacing.sm,
  },
  timeText: { fontSize: font.small, fontWeight: '700', color: colors.tealDark },
  entryName: { fontSize: font.body, fontWeight: '600', color: colors.textPrimary },
  entryType: { fontSize: font.tiny, color: colors.textMuted },
  entryAmount: {
    fontSize: font.body,
    fontWeight: '700',
    color: colors.textPrimary,
    marginHorizontal: spacing.sm,
  },
  actionBtn: { paddingHorizontal: 6, paddingVertical: 4 },
  actionEdit: { fontSize: font.tiny, color: colors.tealDark, fontWeight: '700' },
  actionDelete: { fontSize: font.body, color: colors.danger, fontWeight: '700' },
});
