import { Stack } from 'expo-router';

import { fonts, useTheme } from '@/theme';

// Beim Direkteinsprung in ein Kapitel (z. B. über eine Stellenangabe) liegt die Bücherübersicht darunter.
export const unstable_settings = { initialRouteName: 'index' };

export default function BibelLayout() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerTitleStyle: { fontFamily: fonts.sansBold },
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.accent,
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: colors.background },
      }}>
      <Stack.Screen name="index" options={{ title: 'Bibel', headerShown: false }} />
      <Stack.Screen name="suche" options={{ title: 'Suche' }} />
      <Stack.Screen name="[buch]/index" options={{ title: '' }} />
      <Stack.Screen name="[buch]/[kapitel]" options={{ title: '' }} />
    </Stack>
  );
}
