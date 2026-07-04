// Glass Shelf Home Screen - the main screen and core interaction.
// Layout: compact header + thin water strip + personal glass shelf +
// today's log slips + shelf report shortcut. NOT a generic dashboard.

import React, { useMemo, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { useApp } from '../context/AppContext';
import GlassCard, { AddGlassSlot } from '../components/GlassCard';
import GlassGlyph from '../components/GlassGlyph';
import ProgressStrip from '../components/ProgressStrip';
import { SectionLabel, TextLink } from '../components/ui';
import { colors, spacing, radius, font, colorFromKey } from '../theme/theme';
import { entriesForDate, dailyTotal, goalProgress } from '../utils/stats';
import { computeReminder } from '../utils/reminders';
import { formatAmount, formatTotal } from '../utils/units';
import { todayKey, formatDateLabel } from '../utils/date';

export default function HomeScreen({ navigation }) {
  const {
    glasses,
    entries,
    unit,
    dailyGoalMl,
    reminders,
    settings,
    addEntryFromGlass,
    undoLastEntry,
  } = useApp();
  const compact = Boolean(settings?.compactMode);

  const [tick, setTick] = useState(0);
  const [lastAdded, setLastAdded] = useState(null);

  // Re-evaluate reminder each time screen is focused.
  useFocusEffect(
    React.useCallback(() => {
      setTick((t) => t + 1);
      return undefined;
    }, [])
  );

  const dateKey = todayKey();
  const safeGlasses = Array.isArray(glasses) ? glasses : [];
  const todaysEntries = useMemo(
    () => entriesForDate(entries, dateKey),
    [entries, dateKey]
  );
  const totalMl = dailyTotal(entries, dateKey);
  const progress = goalProgress(totalMl, dailyGoalMl);
  const remaining = Math.max(0, dailyGoalMl - totalMl);
  const reached = totalMl >= dailyGoalMl;

  const favorites = safeGlasses.filter((g) => g?.favorite);

  const reminder = useMemo(
    () => computeReminder(totalMl, dailyGoalMl, reminders),
    [totalMl, dailyGoalMl, reminders, tick]
  );

  function handleTap(glass) {
    const entry = addEntryFromGlass(glass);
    if (entry) setLastAdded(entry.id);
  }

  function handleUndo() {
    undoLastEntry();
    setLastAdded(null);
  }

  const previewEntries = todaysEntries.slice().reverse().slice(0, 4);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Compact header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.appTitle}>Glassly Water</Text>
          <Text style={styles.shelfLabel}>{formatDateLabel(dateKey)}</Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('Settings')}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Text style={styles.iconGear}>⚙</Text>
        </TouchableOpacity>
      </View>

      {/* Thin water strip + totals */}
      <View style={styles.stripWrap}>
        <ProgressStrip progress={progress} />
        <View style={styles.stripMeta}>
          <Text style={styles.stripTotal}>
            {formatTotal(totalMl, unit)}{' '}
            <Text style={styles.stripGoal}>of {formatTotal(dailyGoalMl, unit)}</Text>
          </Text>
          <Text style={styles.stripRight}>
            {reached ? 'Goal reached' : `${formatAmount(remaining, unit)} left`}
          </Text>
        </View>
        <Text style={styles.manualTag}>Manual entry · Tap a glass to log water</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Gentle in-app reminder card */}
        {reminder ? (
          <View style={styles.reminderCard}>
            <Text style={styles.reminderTitle}>{reminder.title}</Text>
            <Text style={styles.reminderText}>{reminder.message}</Text>
          </View>
        ) : null}

        {/* Favorite glasses row */}
        {favorites.length > 0 ? (
          <View style={styles.favSection}>
            <SectionLabel>Favorites</SectionLabel>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.favRow}
            >
              {favorites.map((g) => (
                <TouchableOpacity
                  key={g.id}
                  activeOpacity={0.85}
                  onPress={() => handleTap(g)}
                  onLongPress={() => navigation.navigate('EditGlass', { glassId: g.id })}
                  style={styles.favChip}
                >
                  <GlassGlyph type={g.glassType} tint={colorFromKey(g.colorKey)} size={30} />
                  <Text style={styles.favName} numberOfLines={1}>
                    {g.name}
                  </Text>
                  <Text style={styles.favVol}>{formatAmount(g.volumeMl, unit)}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        ) : null}

        {/* The shelf */}
        <View style={styles.shelfHeader}>
          <SectionLabel>Your glass shelf</SectionLabel>
          <TextLink label="+ Add glass" onPress={() => navigation.navigate('EditGlass', {})} />
        </View>

        {safeGlasses.length === 0 ? (
          <View style={styles.emptyShelf}>
            <Text style={styles.emptyTitle}>No glasses yet.</Text>
            <Text style={styles.emptyText}>
              Create your first glass to start tracking. Add the bottle you use every day.
            </Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('EditGlass', {})}
            >
              <Text style={styles.emptyBtnText}>Create your first glass</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.shelfGrid}>
            {safeGlasses.map((g) => (
              <GlassCard
                key={g.id}
                glass={g}
                unit={unit}
                compact={compact}
                onTap={() => handleTap(g)}
                onEdit={() => navigation.navigate('EditGlass', { glassId: g.id })}
              />
            ))}
            <AddGlassSlot compact={compact} onPress={() => navigation.navigate('EditGlass', {})} />
          </View>
        )}
        <View style={styles.shelfBoard} />

        {/* Today's entries as small log slips */}
        <View style={styles.logHeader}>
          <SectionLabel>Today's log</SectionLabel>
          {lastAdded && todaysEntries.length > 0 ? (
            <TextLink label="Undo last" onPress={handleUndo} color={colors.danger} />
          ) : null}
        </View>

        {todaysEntries.length === 0 ? (
          <View style={styles.logEmpty}>
            <Text style={styles.logEmptyTitle}>No water added today.</Text>
            <Text style={styles.logEmptyText}>Tap one of your glasses to start.</Text>
          </View>
        ) : (
          <View>
            {previewEntries.map((e) => (
              <TouchableOpacity
                key={e.id}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('EditEntry', { entryId: e.id })}
                style={styles.slip}
              >
                <View style={styles.slipTime}>
                  <Text style={styles.slipTimeText}>{e.time}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.slipName} numberOfLines={1}>
                    {e.glassNameSnapshot}
                  </Text>
                  <Text style={styles.slipType}>{e.glassTypeSnapshot}</Text>
                </View>
                <Text style={styles.slipAmount}>{formatAmount(e.amountMl, unit)}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => navigation.navigate('DayDetail', { dateKey })}
              style={styles.viewDayLink}
            >
              <Text style={styles.viewDayText}>
                View full day ({todaysEntries.length} entr{todaysEntries.length === 1 ? 'y' : 'ies'})
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Shelf report + history shortcuts */}
        <View style={styles.shortcutRow}>
          <TouchableOpacity
            style={styles.shortcutCard}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('History')}
          >
            <Text style={styles.shortcutIcon}>▤</Text>
            <Text style={styles.shortcutTitle}>History</Text>
            <Text style={styles.shortcutSub}>Saved daily log</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.shortcutCard, styles.shortcutReport]}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Statistics')}
          >
            <Text style={styles.shortcutIcon}>▥</Text>
            <Text style={styles.shortcutTitle}>Glass report</Text>
            <Text style={styles.shortcutSub}>Usage by glass & type</Text>
          </TouchableOpacity>
        </View>
        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  appTitle: {
    fontSize: font.title,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  shelfLabel: {
    fontSize: font.small,
    color: colors.textMuted,
    marginTop: 2,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.shelfPanel,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconGear: { fontSize: 20, color: colors.textSecondary },
  stripWrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  stripMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: spacing.sm,
  },
  stripTotal: {
    fontSize: font.heading,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  stripGoal: { fontSize: font.small, color: colors.textMuted, fontWeight: '600' },
  stripRight: {
    fontSize: font.small,
    color: colors.tealDark,
    fontWeight: '700',
  },
  manualTag: {
    fontSize: font.tiny,
    color: colors.textMuted,
    marginTop: 6,
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  reminderCard: {
    backgroundColor: colors.sand,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.shelfLine,
  },
  reminderTitle: {
    fontSize: font.body,
    fontWeight: '700',
    color: colors.sandText,
    marginBottom: 4,
  },
  reminderText: {
    fontSize: font.small,
    color: colors.sandText,
    lineHeight: 19,
  },
  favSection: { marginBottom: spacing.lg },
  favRow: { paddingVertical: 2 },
  favChip: {
    width: 96,
    backgroundColor: colors.glassCard,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.glassCardBorder,
    padding: spacing.sm,
    marginRight: spacing.sm,
    alignItems: 'center',
  },
  favName: {
    fontSize: font.tiny,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 4,
  },
  favVol: { fontSize: font.tiny, color: colors.tealDark, marginTop: 1 },
  shelfHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  shelfGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  shelfBoard: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.shelfLine,
    opacity: 0.55,
    marginTop: -4,
    marginBottom: spacing.lg,
  },
  emptyShelf: {
    backgroundColor: colors.shelfPanel,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: font.heading,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  emptyText: {
    fontSize: font.small,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 19,
  },
  emptyBtn: {
    marginTop: spacing.lg,
    backgroundColor: colors.teal,
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: spacing.xl,
  },
  emptyBtnText: { color: colors.white, fontWeight: '700', fontSize: font.body },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  logEmpty: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.divider,
    marginBottom: spacing.lg,
  },
  logEmptyTitle: {
    fontSize: font.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  logEmptyText: {
    fontSize: font.small,
    color: colors.textMuted,
    marginTop: 2,
  },
  slip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  slipTime: {
    backgroundColor: colors.shelfPanel,
    borderRadius: radius.sm,
    paddingVertical: 4,
    paddingHorizontal: 8,
    marginRight: spacing.md,
  },
  slipTimeText: {
    fontSize: font.small,
    fontWeight: '700',
    color: colors.tealDark,
  },
  slipName: {
    fontSize: font.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  slipType: { fontSize: font.tiny, color: colors.textMuted },
  slipAmount: {
    fontSize: font.body,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  viewDayLink: { paddingVertical: spacing.sm, alignItems: 'center' },
  viewDayText: {
    fontSize: font.small,
    color: colors.tealDark,
    fontWeight: '600',
  },
  shortcutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
  },
  shortcutCard: {
    width: '48%',
    backgroundColor: colors.shelfPanel,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  shortcutReport: {
    backgroundColor: colors.sand,
    borderColor: colors.shelfLine,
  },
  shortcutIcon: { fontSize: 22, color: colors.tealDark, marginBottom: 6 },
  shortcutTitle: {
    fontSize: font.body,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  shortcutSub: { fontSize: font.tiny, color: colors.textSecondary, marginTop: 2 },
});
