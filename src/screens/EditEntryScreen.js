// Add / Edit Water Entry screen. Editing does not require the original glass
// to still exist - amount and snapshots are stored on the entry itself.

import React, { useState } from 'react';
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../context/AppContext';
import ConfirmModal from '../components/ConfirmModal';
import { PrimaryButton, DangerButton, InlineNote } from '../components/ui';
import { colors, spacing, radius, font, colorFromKey } from '../theme/theme';
import GlassGlyph from '../components/GlassGlyph';
import { unitLabel, mlToInputValue, inputValueToMl } from '../utils/units';
import { isValidDateKey, isValidTime, todayKey, nowTime } from '../utils/date';

export default function EditEntryScreen({ navigation, route }) {
  const { entries, glasses, unit, addEntry, updateEntry, deleteEntry } = useApp();

  const entryId = route?.params?.entryId ?? null;
  const presetDate = route?.params?.dateKey ?? null;
  const existing = entryId
    ? (Array.isArray(entries) ? entries : []).find((e) => e?.id === entryId)
    : null;
  const isEdit = Boolean(existing);

  const [date, setDate] = useState(existing?.date ?? presetDate ?? todayKey());
  const [time, setTime] = useState(existing?.time ?? nowTime());
  const [amountText, setAmountText] = useState(
    existing ? mlToInputValue(existing.amountMl, unit) : ''
  );
  const [glassId, setGlassId] = useState(existing?.glassId ?? '');
  const [nameSnapshot, setNameSnapshot] = useState(
    existing?.glassNameSnapshot ?? 'Custom glass'
  );
  const [typeSnapshot, setTypeSnapshot] = useState(
    existing?.glassTypeSnapshot ?? 'Custom'
  );
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const safeGlasses = Array.isArray(glasses) ? glasses : [];

  function selectGlass(g) {
    setGlassId(g.id);
    setNameSnapshot(g.name ?? 'Saved glass');
    setTypeSnapshot(g.glassType ?? 'Custom');
    setAmountText(mlToInputValue(g.volumeMl, unit));
    setError('');
  }

  function validate() {
    if (!isValidDateKey(date)) {
      setError('Date must look like YYYY-MM-DD.');
      return false;
    }
    if (!isValidTime(time)) {
      setError('Time must look like HH:mm (24-hour).');
      return false;
    }
    const ml = inputValueToMl(amountText, unit);
    if (!Number.isFinite(ml) || ml <= 0) {
      setError('Amount must be greater than 0.');
      return false;
    }
    setError('');
    return true;
  }

  function onSave() {
    if (!validate()) return;
    const ml = inputValueToMl(amountText, unit);
    const payload = {
      date,
      time,
      glassId,
      glassNameSnapshot: nameSnapshot || 'Custom glass',
      glassTypeSnapshot: typeSnapshot || 'Custom',
      amountMl: ml,
    };
    if (isEdit) {
      updateEntry(existing.id, payload);
    } else {
      addEntry(payload);
    }
    navigation.goBack();
  }

  function onDelete() {
    setConfirmDelete(false);
    if (existing) deleteEntry(existing.id);
    navigation.goBack();
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Pick a saved glass (optional)</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.glassRow}
        >
          {safeGlasses.length === 0 ? (
            <Text style={styles.noGlasses}>No saved glasses. Enter an amount below.</Text>
          ) : (
            safeGlasses.map((g) => (
              <TouchableOpacity
                key={g.id}
                activeOpacity={0.85}
                onPress={() => selectGlass(g)}
                style={[styles.glassPick, glassId === g.id && styles.glassPickSelected]}
              >
                <GlassGlyph type={g.glassType} tint={colorFromKey(g.colorKey)} size={28} />
                <Text style={styles.glassPickName} numberOfLines={1}>
                  {g.name}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>

        <Text style={styles.label}>Amount ({unitLabel(unit)})</Text>
        <TextInput
          style={styles.input}
          value={amountText}
          onChangeText={setAmountText}
          placeholder={unit === 'oz' ? 'e.g. 8.5' : 'e.g. 250'}
          placeholderTextColor={colors.textMuted}
          keyboardType="decimal-pad"
          maxLength={7}
        />

        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: spacing.sm }}>
            <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              value={date}
              onChangeText={setDate}
              placeholder="2026-07-03"
              placeholderTextColor={colors.textMuted}
              maxLength={10}
              autoCapitalize="none"
            />
          </View>
          <View style={{ width: 110 }}>
            <Text style={styles.label}>Time (HH:mm)</Text>
            <TextInput
              style={styles.input}
              value={time}
              onChangeText={setTime}
              placeholder="09:30"
              placeholderTextColor={colors.textMuted}
              maxLength={5}
            />
          </View>
        </View>

        <InlineNote style={{ marginTop: spacing.md }}>
          This entry keeps its own saved glass name and amount. Editing a glass later will not
          change past entries.
        </InlineNote>

        {error ? (
          <InlineNote tone="warn" style={{ marginTop: spacing.sm }}>
            {error}
          </InlineNote>
        ) : null}

        <PrimaryButton label="Save Entry" onPress={onSave} style={{ marginTop: spacing.lg }} />
        {isEdit ? (
          <DangerButton
            label="Delete Entry"
            onPress={() => setConfirmDelete(true)}
            style={{ marginTop: spacing.md }}
          />
        ) : null}
      </ScrollView>

      <ConfirmModal
        visible={confirmDelete}
        title="Delete this entry?"
        message="This removes the water entry from your log."
        confirmLabel="Delete Entry"
        onConfirm={onDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  label: {
    fontSize: font.small,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  glassRow: { paddingVertical: 2 },
  glassPick: {
    width: 84,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.divider,
    padding: spacing.sm,
    marginRight: spacing.sm,
    alignItems: 'center',
  },
  glassPickSelected: {
    borderColor: colors.teal,
    backgroundColor: colors.shelfPanel,
  },
  glassPickName: {
    fontSize: font.tiny,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: 4,
  },
  noGlasses: { fontSize: font.small, color: colors.textMuted, paddingVertical: spacing.md },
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
  row: { flexDirection: 'row' },
});
