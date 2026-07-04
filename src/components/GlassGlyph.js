// Simple glass silhouettes built from plain Views (no image assets, no SVG).
// Each type gets a distinct light-shape outline sitting on a small shelf line.

import React from 'react';
import { View, StyleSheet } from 'react-native';

import { colors } from '../theme/theme';

function Cup({ size, tint }) {
  const w = size * 0.62;
  const h = size * 0.5;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View
          style={{
            width: w,
            height: h,
            backgroundColor: tint,
            borderColor: colors.glassCardBorder,
            borderWidth: 1.5,
            borderBottomLeftRadius: w * 0.32,
            borderBottomRightRadius: w * 0.32,
            borderTopLeftRadius: 4,
            borderTopRightRadius: 4,
          }}
        />
        <View
          style={{
            width: w * 0.34,
            height: h * 0.55,
            borderColor: colors.glassCardBorder,
            borderWidth: 1.5,
            borderLeftWidth: 0,
            borderTopRightRadius: w * 0.3,
            borderBottomRightRadius: w * 0.3,
            marginLeft: -1,
          }}
        />
      </View>
    </View>
  );
}

function Glass({ size, tint }) {
  const w = size * 0.5;
  const h = size * 0.62;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: w,
          height: h,
          backgroundColor: tint,
          borderColor: colors.glassCardBorder,
          borderWidth: 1.5,
          borderTopLeftRadius: 5,
          borderTopRightRadius: 5,
          borderBottomLeftRadius: w * 0.18,
          borderBottomRightRadius: w * 0.18,
          transform: [{ perspective: 200 }],
        }}
      />
    </View>
  );
}

function Bottle({ size, tint }) {
  const bodyW = size * 0.44;
  const bodyH = size * 0.5;
  const neckW = size * 0.18;
  const neckH = size * 0.16;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: neckW,
          height: neckH * 0.5,
          backgroundColor: colors.glassCardBorder,
          borderTopLeftRadius: 3,
          borderTopRightRadius: 3,
        }}
      />
      <View
        style={{
          width: neckW,
          height: neckH,
          backgroundColor: tint,
          borderColor: colors.glassCardBorder,
          borderWidth: 1.5,
          borderBottomWidth: 0,
        }}
      />
      <View
        style={{
          width: bodyW,
          height: bodyH,
          backgroundColor: tint,
          borderColor: colors.glassCardBorder,
          borderWidth: 1.5,
          borderRadius: bodyW * 0.32,
          marginTop: -1,
        }}
      />
    </View>
  );
}

function Mug({ size, tint }) {
  const w = size * 0.5;
  const h = size * 0.5;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View
          style={{
            width: w,
            height: h,
            backgroundColor: tint,
            borderColor: colors.glassCardBorder,
            borderWidth: 1.5,
            borderRadius: 6,
          }}
        />
        <View
          style={{
            width: w * 0.4,
            height: h * 0.62,
            borderColor: colors.glassCardBorder,
            borderWidth: 2,
            borderLeftWidth: 0,
            borderTopRightRadius: w * 0.4,
            borderBottomRightRadius: w * 0.4,
            marginLeft: -1,
          }}
        />
      </View>
    </View>
  );
}

function Custom({ size, tint }) {
  const w = size * 0.52;
  const h = size * 0.56;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: w,
          height: h,
          backgroundColor: tint,
          borderColor: colors.glassCardBorder,
          borderWidth: 1.5,
          borderTopLeftRadius: w * 0.4,
          borderTopRightRadius: w * 0.4,
          borderBottomLeftRadius: w * 0.15,
          borderBottomRightRadius: w * 0.15,
        }}
      />
    </View>
  );
}

// Public component. `withShelf` draws a small shelf line under the glyph.
export default function GlassGlyph({ type, size = 44, tint = colors.glassCard, withShelf = false }) {
  const safeSize = Math.max(20, Number(size) || 44);
  let Glyph = Custom;
  if (type === 'Cup') Glyph = Cup;
  else if (type === 'Glass') Glyph = Glass;
  else if (type === 'Bottle') Glyph = Bottle;
  else if (type === 'Mug') Glyph = Mug;

  return (
    <View style={{ alignItems: 'center' }}>
      <Glyph size={safeSize} tint={tint} />
      {withShelf ? (
        <View
          style={[
            styles.shelf,
            { width: safeSize * 0.9 },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  shelf: {
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.shelfLine,
    marginTop: 2,
    opacity: 0.7,
  },
});
