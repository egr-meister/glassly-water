// A single glass on the shelf. Tap to log water; long-press / edit icon to edit.

import React from 'react';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';

import GlassGlyph from './GlassGlyph';
import { colors, radius, spacing, font, colorFromKey } from '../theme/theme';
import { formatAmount } from '../utils/units';

export default function GlassCard({ glass, unit, onTap, onEdit, compact }) {
  if (!glass) return null;
  const tint = colorFromKey(glass.colorKey);
  const name = glass.name ?? 'Saved glass';
  const type = glass.glassType ?? 'Custom';
  const volumeText = formatAmount(glass.volumeMl, unit);

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onTap}
        onLongPress={onEdit}
        style={styles.card}
      >
        {glass.favorite ? (
          <View style={styles.pin}>
            <Text style={styles.pinText}>★</Text>
          </View>
        ) : null}
        <View style={styles.glyphWrap}>
          <GlassGlyph type={type} tint={tint} size={compact ? 40 : 52} withShelf />
        </View>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.type}>{type}</Text>
          <View style={styles.volumeTag}>
            <Text style={styles.volumeText}>{volumeText}</Text>
          </View>
        </View>
        <View style={styles.tapHint}>
          <Text style={styles.tapHintText}>Tap to log</Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity onPress={onEdit} style={styles.editBtn} activeOpacity={0.7}>
        <Text style={styles.editText}>Edit</Text>
      </TouchableOpacity>
    </View>
  );
}

// Empty "add glass" shelf slot.
export function AddGlassSlot({ onPress, compact }) {
  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        style={[styles.card, styles.addCard]}
      >
        <Text style={styles.addPlus}>＋</Text>
        <Text style={styles.addLabel}>Create your own glass</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '48%',
    marginBottom: spacing.md,
  },
  wrapCompact: {
    width: '31.5%',
  },
  card: {
    backgroundColor: colors.glassCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassCardBorder,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
  },
  glyphWrap: {
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  name: {
    fontSize: font.body,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  type: {
    fontSize: font.tiny,
    color: colors.textSecondary,
    marginRight: 6,
  },
  volumeTag: {
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: colors.glassCardBorder,
  },
  volumeText: {
    fontSize: font.tiny,
    color: colors.tealDark,
    fontWeight: '700',
  },
  tapHint: {
    marginTop: spacing.sm,
    backgroundColor: colors.teal,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
  },
  tapHintText: {
    color: colors.white,
    fontSize: font.tiny,
    fontWeight: '700',
  },
  pin: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 2,
  },
  pinText: {
    color: colors.favorite,
    fontSize: 16,
  },
  editBtn: {
    alignSelf: 'center',
    marginTop: 6,
    paddingVertical: 4,
    paddingHorizontal: spacing.md,
  },
  editText: {
    color: colors.textMuted,
    fontSize: font.tiny,
    fontWeight: '600',
  },
  addCard: {
    backgroundColor: colors.shelfPanel,
    borderStyle: 'dashed',
    borderColor: colors.shelfLine,
    justifyContent: 'center',
    minHeight: 150,
  },
  addPlus: {
    fontSize: 30,
    color: colors.tealDark,
    marginBottom: 6,
  },
  addLabel: {
    fontSize: font.small,
    color: colors.textSecondary,
    fontWeight: '600',
    textAlign: 'center',
  },
});
