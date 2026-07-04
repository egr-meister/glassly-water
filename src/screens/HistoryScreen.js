// History screen. Reverse-chronological daily summaries (saved drinking log).

import React from 'react';
import { ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../context/AppContext';
import { colors, spacing, radius, font } from '../theme/theme';
import { buildHistory } from '../utils/stats';
import { formatTotal } from '../utils/units';
import { formatDateLabel } from '../utils/date';

export default function HistoryScreen({ navigation }) {
  const { entries, unit, dailyGoalMl } = useApp();
  const history = buildHistory(entries, dailyGoalMl);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        {history.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No water history yet.</Text>
            <Text style={styles.emptyText}>
              Tap a glass on your shelf to log water. Your days will appear here.
            </Text>
          </View>
        ) : (
          history.map((day) => (
            <TouchableOpacity
              key={day.dateKey}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('DayDetail', { dateKey: day.dateKey })}
              style={styles.card}
            >
              <View style={styles.cardTop}>
                <Text style={styles.cardDate}>{formatDateLabel(day.dateKey)}</Text>
                {day.goalReached ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>Goal reached</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.cardTotal}>{formatTotal(day.totalMl, unit)}</Text>
              <View style={styles.cardMetaRow}>
                <Text style={styles.cardMeta}>
                  {day.entryCount} entr{day.entryCount === 1 ? 'y' : 'ies'}
                </Text>
                {day.mostUsedGlass ? (
                  <Text style={styles.cardMeta}>Most used: {day.mostUsedGlass}</Text>
                ) : null}
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  empty: {
    backgroundColor: colors.shelfPanel,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyTitle: { fontSize: font.heading, fontWeight: '700', color: colors.textPrimary },
  emptyText: {
    fontSize: font.small,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 19,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardDate: { fontSize: font.body, fontWeight: '700', color: colors.textPrimary },
  badge: {
    backgroundColor: colors.tealSoft,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: { fontSize: font.tiny, color: colors.tealDark, fontWeight: '700' },
  cardTotal: {
    fontSize: font.title,
    fontWeight: '800',
    color: colors.tealDark,
    marginTop: spacing.sm,
  },
  cardMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  cardMeta: { fontSize: font.small, color: colors.textMuted },
});
