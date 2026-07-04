// Thin "water strip" progress indicator shown under the header.

import React from 'react';
import { View, StyleSheet } from 'react-native';

import { colors, radius } from '../theme/theme';

export default function ProgressStrip({ progress, height = 8 }) {
  const ratio = Math.max(0, Math.min(1, Number(progress) || 0));
  const pct = `${Math.round(ratio * 100)}%`;
  return (
    <View style={[styles.track, { height, borderRadius: height / 2 }]}>
      <View
        style={[
          styles.fill,
          { width: pct, height, borderRadius: height / 2 },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    backgroundColor: colors.tealSoft,
    overflow: 'hidden',
  },
  fill: {
    backgroundColor: colors.teal,
  },
});
