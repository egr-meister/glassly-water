// Add / Edit Glass screen. Handles create + edit, validation, delete-confirm.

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
import GlassGlyph from '../components/GlassGlyph';
import ConfirmModal from '../components/ConfirmModal';
import { PrimaryButton, DangerButton, Chip, ToggleRow, InlineNote } from '../components/ui';
import { colors, spacing, radius, font, colorFromKey, glassColorKeys } from '../theme/theme';
import { GLASS_TYPES, MAX_GLASS_ML } from '../storage/models';
import { unitLabel, mlToInputValue, inputValueToMl } from '../utils/units';

export default function EditGlassScreen({ navigation, route }) {
  const { getGlassById, addGlass, updateGlass, deleteGlass, unit } = useApp();

  const glassId = route?.params?.glassId ?? null;
  const existing = glassId ? getGlassById(glassId) : null;
  const isEdit = Boolean(existing);

  const [name, setName] = useState(existing?.name ?? '');
  const [volumeText, setVolumeText] = useState(
    existing ? mlToInputValue(existing.volumeMl, unit) : ''
  );
  const [glassType, setGlassType] = useState(existing?.glassType ?? 'Glass');
  const [colorKey, setColorKey] = useState(existing?.colorKey ?? 'sky');
  const [favorite, setFavorite] = useState(Boolean(existing?.favorite));
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const previewMl = inputValueToMl(volumeText, unit);

  function validate() {
    if (!name.trim()) {
      setError('Please enter a glass name.');
      return false;
    }
    const ml = inputValueToMl(volumeText, unit);
    if (!Number.isFinite(ml) || ml <= 0) {
      setError('Volume must be greater than 0.');
      return false;
    }
    if (ml > MAX_GLASS_ML) {
      setError(`Volume must not exceed ${MAX_GLASS_ML} ml.`);
      return false;
    }
    setError('');
    return true;
  }

  function onSave() {
    if (!validate()) return;
    const ml = inputValueToMl(volumeText, unit);
    if (isEdit) {
      updateGlass(existing.id, {
        name: name.trim(),
        volumeMl: ml,
        glassType,
        colorKey,
        favorite,
      });
    } else {
      addGlass({ name: name.trim(), volumeMl: ml, glassType, colorKey, favorite });
    }
    navigation.goBack();
  }

  function onDelete() {
    setConfirmDelete(false);
    if (existing) deleteGlass(existing.id);
    navigation.goBack();
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.previewWrap}>
          <GlassGlyph type={glassType} tint={colorFromKey(colorKey)} size={64} withShelf />
          <Text style={styles.previewText}>
            {name.trim() || 'New glass'} ·{' '}
            {previewMl > 0 ? `${Math.round(previewMl)} ml` : '—'}
          </Text>
        </View>

        <Text style={styles.label}>Glass name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="e.g. Office Bottle"
          placeholderTextColor={colors.textMuted}
          maxLength={40}
        />

        <Text style={styles.label}>Volume ({unitLabel(unit)})</Text>
        <TextInput
          style={styles.input}
          value={volumeText}
          onChangeText={setVolumeText}
          placeholder={unit === 'oz' ? 'e.g. 16.9' : 'e.g. 500'}
          placeholderTextColor={colors.textMuted}
          keyboardType="decimal-pad"
          maxLength={7}
        />
        {unit === 'oz' ? (
          <Text style={styles.hint}>
            Entered in oz and stored internally as ml
            {previewMl > 0 ? ` (≈ ${Math.round(previewMl)} ml)` : ''}.
          </Text>
        ) : null}

        <Text style={styles.label}>Glass type</Text>
        <View style={styles.chipRow}>
          {GLASS_TYPES.map((t) => (
            <Chip key={t} label={t} selected={glassType === t} onPress={() => setGlassType(t)} />
          ))}
        </View>

        <Text style={styles.label}>Color</Text>
        <View style={styles.colorRow}>
          {glassColorKeys.map((key) => (
            <TouchableOpacity
              key={key}
              onPress={() => setColorKey(key)}
              activeOpacity={0.8}
              style={[
                styles.colorDot,
                { backgroundColor: colorFromKey(key) },
                colorKey === key && styles.colorDotSelected,
              ]}
            />
          ))}
        </View>

        <View style={styles.toggleWrap}>
          <ToggleRow
            label="Mark as favorite"
            description="Favorites appear at the front of your shelf."
            value={favorite}
            onValueChange={setFavorite}
          />
        </View>

        {error ? <InlineNote tone="warn">{error}</InlineNote> : null}

        <PrimaryButton label="Save Glass" onPress={onSave} style={{ marginTop: spacing.lg }} />
        {isEdit ? (
          <DangerButton
            label="Delete Glass"
            onPress={() => setConfirmDelete(true)}
            style={{ marginTop: spacing.md }}
          />
        ) : null}
      </ScrollView>

      <ConfirmModal
        visible={confirmDelete}
        title="Delete this glass?"
        message="This removes the glass from your shelf. Past water history keeps its own saved amounts."
        confirmLabel="Delete Glass"
        onConfirm={onDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  previewWrap: {
    alignItems: 'center',
    backgroundColor: colors.shelfPanel,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    marginBottom: spacing.lg,
  },
  previewText: {
    marginTop: spacing.sm,
    fontSize: font.body,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  label: {
    fontSize: font.small,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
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
  chipRow: { flexDirection: 'row', flexWrap: 'wrap' },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap' },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorDotSelected: {
    borderColor: colors.tealDark,
  },
  toggleWrap: {
    marginTop: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.divider,
    paddingHorizontal: spacing.md,
  },
});
