// Unit Settings screen. ml is always the internal source of truth.

import React from 'react';
import { ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../context/AppContext';
import { InlineNote } from '../components/ui';
import { colors, spacing, radius, font } from '../theme/theme';
import { formatAmount } from '../utils/units';

function Option({ label, sample, selected, onPress }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.option, selected && styles.optionSelected]}
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>{label}</Text>
        <Text style={styles.optionSample}>{sample}</Text>
      </View>
      <View style={[styles.radio, selected && styles.radioOn]}>
        {selected ? <View style={styles.radioDot} /> : null}
      </View>
    </TouchableOpacity>
  );
}

export default function UnitSettingsScreen() {
  const { unit, setUnit } = useApp();

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Option
          label="Milliliters (ml)"
          sample={`e.g. ${formatAmount(500, 'ml')}`}
          selected={unit === 'ml'}
          onPress={() => setUnit('ml')}
        />
        <Option
          label="Ounces (oz)"
          sample={`e.g. ${formatAmount(500, 'oz')}`}
          selected={unit === 'oz'}
          onPress={() => setUnit('oz')}
        />
        <InlineNote style={{ marginTop: spacing.lg }}>
          Values are stored internally in ml. Switching units only changes what you see. Your
          saved glasses and history are never altered.
        </InlineNote>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  optionSelected: { borderColor: colors.teal, backgroundColor: colors.shelfPanel },
  optionLabel: { fontSize: font.body, fontWeight: '700', color: colors.textPrimary },
  optionLabelSelected: { color: colors.tealDark },
  optionSample: { fontSize: font.small, color: colors.textMuted, marginTop: 2 },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.divider,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: colors.teal },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.teal },
});
