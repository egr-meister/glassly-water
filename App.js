// Glassly Water - app root: navigation + global state provider.
// Offline manual water tracker. No backend, no permissions, no notifications.

import React from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AppProvider, useApp } from './src/context/AppContext';
import { colors } from './src/theme/theme';

import OnboardingScreen from './src/screens/OnboardingScreen';
import HomeScreen from './src/screens/HomeScreen';
import EditGlassScreen from './src/screens/EditGlassScreen';
import EditEntryScreen from './src/screens/EditEntryScreen';
import DayDetailScreen from './src/screens/DayDetailScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import StatisticsScreen from './src/screens/StatisticsScreen';
import ReminderSettingsScreen from './src/screens/ReminderSettingsScreen';
import UnitSettingsScreen from './src/screens/UnitSettingsScreen';
import GoalSettingsScreen from './src/screens/GoalSettingsScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Stack = createNativeStackNavigator();

// Extend the library DefaultTheme so theme.fonts.regular is always defined.
const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.teal,
    background: colors.background,
    card: colors.background,
    text: colors.textPrimary,
    border: colors.divider,
    notification: colors.teal,
  },
};

const screenOptions = {
  headerStyle: { backgroundColor: colors.background },
  headerShadowVisible: false,
  headerTintColor: colors.textPrimary,
  headerTitleStyle: { fontWeight: '700', color: colors.textPrimary },
  contentStyle: { backgroundColor: colors.background },
};

function RootNavigator() {
  const { ready, settings } = useApp();

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.teal} />
      </View>
    );
  }

  const showOnboarding = !settings?.onboardingCompleted;

  return (
    <Stack.Navigator
      initialRouteName={showOnboarding ? 'Onboarding' : 'Home'}
      screenOptions={screenOptions}
    >
      <Stack.Screen
        name="Onboarding"
        component={OnboardingScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="EditGlass"
        component={EditGlassScreen}
        options={{ title: 'Glass' }}
      />
      <Stack.Screen
        name="EditEntry"
        component={EditEntryScreen}
        options={{ title: 'Water Entry' }}
      />
      <Stack.Screen name="DayDetail" component={DayDetailScreen} options={{ title: 'Day' }} />
      <Stack.Screen name="History" component={HistoryScreen} options={{ title: 'History' }} />
      <Stack.Screen
        name="Statistics"
        component={StatisticsScreen}
        options={{ title: 'Glass Statistics' }}
      />
      <Stack.Screen
        name="ReminderSettings"
        component={ReminderSettingsScreen}
        options={{ title: 'Reminders' }}
      />
      <Stack.Screen
        name="UnitSettings"
        component={UnitSettingsScreen}
        options={{ title: 'Units' }}
      />
      <Stack.Screen
        name="GoalSettings"
        component={GoalSettingsScreen}
        options={{ title: 'Daily Goal' }}
      />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer theme={navTheme}>
          <StatusBar style="dark" />
          <RootNavigator />
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
