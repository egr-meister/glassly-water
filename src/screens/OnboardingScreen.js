// Welcome / Onboarding. Shown only on first launch (or via Settings).

import React from 'react';
import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../context/AppContext';
import GlassGlyph from '../components/GlassGlyph';
import { PrimaryButton, SecondaryButton, InlineNote } from '../components/ui';
import { colors, spacing, radius, font } from '../theme/theme';

export default function OnboardingScreen({ navigation }) {
  const { resetStarterGlasses, completeOnboarding, glasses } = useApp();

  function useStarterGlasses() {
    resetStarterGlasses();
    completeOnboarding();
    navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
  }

  function createFirstGlass() {
    completeOnboarding();
    navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
    navigation.navigate('EditGlass', {});
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.shelfDisplay}>
          <GlassGlyph type="Cup" tint="#EBDCBB" size={48} />
          <GlassGlyph type="Glass" tint="#C7E2F2" size={58} />
          <GlassGlyph type="Bottle" tint="#9FD3CB" size={52} />
        </View>
        <View style={styles.shelfLine} />

        <Text style={styles.title}>Glassly Water</Text>
        <Text style={styles.subtitle}>Track water with your own glasses.</Text>

        <View style={styles.points}>
          <Text style={styles.point}>
            Create the cups, mugs, and bottles you actually use.
          </Text>
          <Text style={styles.point}>
            Tap a saved glass to log water in one touch.
          </Text>
          <Text style={styles.point}>
            No sensors. No Health Connect. No account. Works offline.
          </Text>
        </View>

        <InlineNote tone="warn" style={{ marginBottom: spacing.lg }}>
          Glassly Water is a manual water tracker. It does not detect drinking automatically and
          does not connect to Health Connect, Google Fit, sensors, or wearable devices.
        </InlineNote>

        <PrimaryButton label="Use Starter Glasses" onPress={useStarterGlasses} />
        <SecondaryButton
          label="Create First Glass"
          onPress={createFirstGlass}
          style={{ marginTop: spacing.md }}
        />
        <Text style={styles.footNote}>
          Everything is stored only on this device. Water intake is entered manually.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  shelfDisplay: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: spacing.lg,
    marginTop: spacing.lg,
  },
  shelfLine: {
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.shelfLine,
    width: '70%',
    alignSelf: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
    opacity: 0.8,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: font.heading,
    color: colors.tealDark,
    textAlign: 'center',
    marginTop: spacing.sm,
    fontWeight: '600',
  },
  points: {
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  point: {
    fontSize: font.body,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.md,
    backgroundColor: colors.shelfPanel,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  footNote: {
    fontSize: font.small,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.lg,
    lineHeight: 18,
  },
});
