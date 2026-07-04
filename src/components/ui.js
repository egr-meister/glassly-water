// Small shared UI primitives used across screens.

import React from 'react';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';

import { colors, radius, spacing, font } from '../theme/theme';

export function PrimaryButton({ label, onPress, disabled, style }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={disabled ? undefined : onPress}
      style={[styles.primary, disabled && styles.primaryDisabled, style]}
    >
      <Text style={styles.primaryText}>{label}</Text>
    </TouchableOpacity>
  );
}

export function SecondaryButton({ label, onPress, style }) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={[styles.secondary, style]}>
      <Text style={styles.secondaryText}>{label}</Text>
    </TouchableOpacity>
  );
}

export function DangerButton({ label, onPress, style }) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={[styles.danger, style]}>
      <Text style={styles.dangerText}>{label}</Text>
    </TouchableOpacity>
  );
}

export function TextLink({ label, onPress, style, color }) {
  return (
    <TouchableOpacity activeOpacity={0.7} onPress={onPress} style={style}>
      <Text style={[styles.link, color ? { color } : null]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function InlineNote({ children, tone = 'info', style }) {
  const toneStyle = tone === 'warn' ? styles.noteWarn : styles.noteInfo;
  const textStyle = tone === 'warn' ? styles.noteWarnText : styles.noteInfoText;
  return (
    <View style={[styles.note, toneStyle, style]}>
      <Text style={[styles.noteText, textStyle]}>{children}</Text>
    </View>
  );
}

export function Divider({ style }) {
  return <View style={[styles.divider, style]} />;
}

export function SectionLabel({ children, style }) {
  return <Text style={[styles.sectionLabel, style]}>{children}</Text>;
}

export function Chip({ label, selected, onPress }) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function ToggleRow({ label, value, onValueChange, description }) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onValueChange(!value)}
      style={styles.toggleRow}
    >
      <View style={{ flex: 1, paddingRight: spacing.md }}>
        <Text style={styles.toggleLabel}>{label}</Text>
        {description ? <Text style={styles.toggleDesc}>{description}</Text> : null}
      </View>
      <View style={[styles.switchTrack, value && styles.switchTrackOn]}>
        <View style={[styles.switchThumb, value && styles.switchThumbOn]} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  primary: {
    backgroundColor: colors.teal,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  primaryDisabled: {
    backgroundColor: colors.tealSoft,
  },
  primaryText: {
    color: colors.white,
    fontSize: font.body,
    fontWeight: '700',
  },
  secondary: {
    backgroundColor: colors.shelfPanel,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.divider,
  },
  secondaryText: {
    color: colors.textPrimary,
    fontSize: font.body,
    fontWeight: '600',
  },
  danger: {
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  dangerText: {
    color: colors.danger,
    fontSize: font.body,
    fontWeight: '700',
  },
  link: {
    color: colors.tealDark,
    fontSize: font.body,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  note: {
    borderRadius: radius.md,
    padding: spacing.md,
  },
  noteInfo: {
    backgroundColor: colors.shelfPanel,
    borderWidth: 1,
    borderColor: colors.tealSoft,
  },
  noteWarn: {
    backgroundColor: colors.sand,
    borderWidth: 1,
    borderColor: colors.shelfLine,
  },
  noteText: {
    fontSize: font.small,
    lineHeight: 19,
  },
  noteInfoText: {
    color: colors.tealDark,
  },
  noteWarnText: {
    color: colors.sandText,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.md,
  },
  sectionLabel: {
    fontSize: font.tiny,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.shelfPanel,
    borderWidth: 1,
    borderColor: colors.divider,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  chipSelected: {
    backgroundColor: colors.teal,
    borderColor: colors.teal,
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: font.small,
    fontWeight: '600',
  },
  chipTextSelected: {
    color: colors.white,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  toggleLabel: {
    fontSize: font.body,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  toggleDesc: {
    fontSize: font.small,
    color: colors.textMuted,
    marginTop: 2,
  },
  switchTrack: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.divider,
    padding: 3,
    justifyContent: 'center',
  },
  switchTrackOn: {
    backgroundColor: colors.teal,
  },
  switchThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.white,
  },
  switchThumbOn: {
    alignSelf: 'flex-end',
  },
});
