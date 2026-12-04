import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Lora_400Regular, Lora_400Regular_Italic, Lora_600SemiBold } from '@expo-google-fonts/lora';
import * as Notifications from 'expo-notifications';
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ShareProvider } from '@/components/ShareProvider';
import { NotificationSync } from '@/components/NotificationSync';
import { AppStateProvider, useAppState } from '@/store/AppState';
import { fonts, useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

const useLastResponse = Platform.OS === 'web' ? () => null : Notifications.useLastNotificationResponse;

function RootStack() {
  const { loaded } = useAppState();
  const { dark, colors } = useTheme();
  const [fontsLoaded] = useFonts({
    Lora_400Regular,
    Lora_400Regular_Italic,
    Lora_600SemiBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });
  const ready = loaded && fontsLoaded;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  // Tippen auf die Benachrichtigung → Tagesvers-Tab
  const lastResponse = useLastResponse();
  useEffect(() => {
    if (ready && lastResponse?.notification.request.content.data?.verseKey) router.navigate('/');
  }, [ready, lastResponse]);

  if (!ready) return null;

  const navTheme = dark ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider
      value={{
        ...navTheme,
        colors: { ...navTheme.colors, background: colors.background, card: colors.tabBar, primary: colors.accent, text: colors.text, border: colors.border },
      }}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <NotificationSync />
      <Stack
        screenOptions={{
          headerTitleStyle: { fontFamily: fonts.sansBold },
          headerStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="einstellungen" options={{ title: 'Einstellungen', presentation: 'modal' }} />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppStateProvider>
        <ShareProvider>
          <RootStack />
        </ShareProvider>
      </AppStateProvider>
    </GestureHandlerRootView>
  );
}
