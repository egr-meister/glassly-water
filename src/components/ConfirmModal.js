// Simple confirmation modal used for all destructive actions.

import React from 'react';
import { Modal, Text, View, StyleSheet } from 'react-native';

import { colors, radius, spacing, font } from '../theme/theme';
import { PrimaryButton, DangerButton, SecondaryButton } from './ui';

export default function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = true,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.box}>
          <Text style={styles.title}>{title}</Text>
          {message ? <Text style={styles.message}>{message}</Text> : null}
          <View style={styles.actions}>
            {destructive ? (
              <DangerButton label={confirmLabel} onPress={onConfirm} style={styles.btn} />
            ) : (
              <PrimaryButton label={confirmLabel} onPress={onConfirm} style={styles.btn} />
            )}
            <SecondaryButton label={cancelLabel} onPress={onCancel} style={styles.btn} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  box: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.xl,
  },
  title: {
    fontSize: font.heading,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  message: {
    fontSize: font.body,
    color: colors.textSecondary,
    lineHeight: 21,
    marginBottom: spacing.lg,
  },
  actions: {
    marginTop: spacing.sm,
  },
  btn: {
    marginTop: spacing.sm,
  },
});
