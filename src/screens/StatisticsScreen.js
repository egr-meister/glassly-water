// Glass Statistics screen - a calm "glass usage report".
// Simple horizontal bars + compact rows, no chart library.

import React from 'react';
import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../context/AppContext';
import { SectionLabel } from '../components/ui';
import { colors, spacing, radius, font } from '../theme/theme';
import { buildStats } from '../utils/stats';
import { formatTotal } from '../utils/units';

function Bar({ label, sub, value, max, unit }) {
  const ratio = max > 0 ? Math.max(0.04, value / max) : 0.04;
  return (
    <View style={styles.barRow}>
      <View style={styles.barHead}>
        <Text style={styles.barLabel} numberOfLines={1}>
          {label}
        </Text>
        <Text style={styles.barValue}>{formatTotal(value, unit)}</Text>
      </View>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${Math.round(ratio * 100)}%` }]} />
      </View>
      {sub ? <Text style={styles.barSub}>{sub}</Text> : null}
    </View>
  );
}

export default function StatisticsScreen() {
  const { entries, unit } = useApp();
  const stats = buildStats(entries);
  const hasData = stats.totalEntries > 0;

  const maxGlass = stats.byGlass.reduce((m, g) => Math.max(m, g.totalMl), 0);
  const maxType = stats.byType.reduce((m, t) => Math.max(m, t.totalMl), 0);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        {!hasData ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No statistics yet.</Text>
            <Text style={styles.emptyText}>
              Log water with your glasses and your usage report will build here.
            </Text>
          </View>
        ) : (
          <>
            {/* Highlight cards */}
            <View style={styles.highlightRow}>
              <View style={styles.highlight}>
                <Text style={styles.highlightLabel}>Most used glass</Text>
                <Text style={styles.highlightValue} numberOfLines={1}>
                  {stats.mostUsedGlass?.name ?? '—'}
                </Text>
                <Text style={styles.highlightSub}>
                  {stats.mostUsedGlass?.count ?? 0} entries
                </Text>
              </View>
              <View style={[styles.highlight, styles.highlightAlt]}>
                <Text style={styles.highlightLabel}>Most used type</Text>
                <Text style={styles.highlightValue} numberOfLines={1}>
                  {stats.mostUsedType?.type ?? '—'}
                </Text>
                <Text style={styles.highlightSub}>
                  {stats.mostUsedType?.count ?? 0} entries
                </Text>
              </View>
            </View>

            {/* Totals row */}
            <View style={styles.totalsRow}>
              <View style={styles.totalCell}>
                <Text style={styles.totalValue}>{formatTotal(stats.last7, unit)}</Text>
                <Text style={styles.totalLabel}>Last 7 days</Text>
              </View>
              <View style={styles.totalCell}>
                <Text style={styles.totalValue}>{formatTotal(stats.last30, unit)}</Text>
                <Text style={styles.totalLabel}>Last 30 days</Text>
              </View>
              <View style={styles.totalCell}>
                <Text style={styles.totalValue}>{formatTotal(stats.dailyAverage, unit)}</Text>
                <Text style={styles.totalLabel}>Daily average</Text>
              </View>
            </View>

            {/* Usage by glass */}
            <SectionLabel style={{ marginTop: spacing.lg }}>Usage by glass</SectionLabel>
            <View style={styles.reportCard}>
              {stats.byGlass.map((g) => (
                <Bar
                  key={g.name}
                  label={g.name}
                  sub={`${g.count} entr${g.count === 1 ? 'y' : 'ies'}`}
                  value={g.totalMl}
                  max={maxGlass}
                  unit={unit}
                />
              ))}
            </View>

            {/* Usage by type */}
            <SectionLabel style={{ marginTop: spacing.lg }}>Usage by type</SectionLabel>
            <View style={styles.reportCard}>
              {stats.byType.map((t) => (
                <Bar
                  key={t.type}
                  label={t.type}
                  sub={`${t.count} entr${t.count === 1 ? 'y' : 'ies'}`}
                  value={t.totalMl}
                  max={maxType}
                  unit={unit}
                />
              ))}
            </View>
          </>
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
  highlightRow: { flexDirection: 'row', justifyContent: 'space-between' },
  highlight: {
    width: '48%',
    backgroundColor: colors.shelfPanel,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  highlightAlt: { backgroundColor: colors.sand },
  highlightLabel: { fontSize: font.tiny, color: colors.textMuted, fontWeight: '700' },
  highlightValue: {
    fontSize: font.heading,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: 4,
  },
  highlightSub: { fontSize: font.small, color: colors.textSecondary, marginTop: 2 },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.divider,
    paddingVertical: spacing.md,
  },
  totalCell: { flex: 1, alignItems: 'center' },
  totalValue: { fontSize: font.body, fontWeight: '800', color: colors.tealDark },
  totalLabel: { fontSize: font.tiny, color: colors.textMuted, marginTop: 2 },
  reportCard: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.lg,
  },
  barRow: { marginBottom: spacing.md },
  barHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  barLabel: { fontSize: font.small, fontWeight: '600', color: colors.textPrimary, flex: 1 },
  barValue: { fontSize: font.small, fontWeight: '700', color: colors.textSecondary },
  barTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.shelfPanel,
    overflow: 'hidden',
  },
  barFill: { height: 10, borderRadius: 5, backgroundColor: colors.teal },
  barSub: { fontSize: font.tiny, color: colors.textMuted, marginTop: 3 },
});
