import 'react-native-reanimated';
import 'react-native-gesture-handler';
// Musix Mobile — App Entry Point
// Initializes: Navigation, Auth, Settings, Player Overlay
import React, { useEffect, useState } from 'react';
import { View, StyleSheet, StatusBar, LogBox } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './app/navigation/RootNavigator';
import MiniPlayer from './app/components/MiniPlayer';
import { useAuthStore } from './app/store/authStore';
import { useSettingsStore } from './app/store/settingsStore';
import { usePlayerStore } from './app/store/playerStore';
import { colors } from './app/theme/colors';

// Suppress known non-critical warnings in dev
LogBox.ignoreLogs([
  'Reanimated',
  'Non-serializable values',
  'VirtualizedLists should never be nested',
]);

const navigationTheme = {
  dark: true,
  colors: {
    primary: colors.accent.primary,
    background: colors.dark[900],
    card: colors.dark[900],
    text: colors.text.primary,
    border: 'transparent',
    notification: colors.accent.primary,
  },
};

export default function App() {
  const [ready, setReady] = useState(false);
  const initAuth = useAuthStore((s) => s.initAuth);
  const hydrateSettings = useSettingsStore((s) => s.hydrate);
  const currentSong = usePlayerStore((s) => s.currentSong);

  useEffect(() => {
    const init = async () => {
      await Promise.all([
        initAuth(),
        hydrateSettings(),
      ]);
      setReady(true);
    };
    init();
  }, []);

  if (!ready) {
    return (
      <View style={styles.splashContainer}>
        <StatusBar barStyle="light-content" backgroundColor={colors.dark[900]} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor={colors.dark[900]} translucent />
        <NavigationContainer theme={navigationTheme}>
          <View style={styles.root}>
            <RootNavigator />
            {/* MiniPlayer floats above tabs, below full player modal */}
            {currentSong && <MiniPlayer />}
          </View>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.dark[900],
  },
  splashContainer: {
    flex: 1,
    backgroundColor: colors.dark[900],
    alignItems: 'center',
    justifyContent: 'center',
  },
});
