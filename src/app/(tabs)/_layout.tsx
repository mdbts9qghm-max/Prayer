import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect, Tabs } from 'expo-router';

import { useAppState } from '@/store/AppState';
import { fonts, useTheme } from '@/theme';

export default function TabLayout() {
  const { onboardingDone } = useAppState();
  const { colors } = useTheme();

  if (!onboardingDone) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.tabBar, borderTopColor: colors.border },
        tabBarLabelStyle: { fontFamily: fonts.sansMedium, fontSize: 11 },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Tagesvers',
          tabBarIcon: ({ color, focused, size }) => <Ionicons name={focused ? 'sunny' : 'sunny-outline'} color={color as string} size={size} />,
        }}
      />
      <Tabs.Screen
        name="feed"
        options={{
          title: 'Feed',
          tabBarIcon: ({ color, focused, size }) => <Ionicons name={focused ? 'layers' : 'layers-outline'} color={color as string} size={size} />,
        }}
      />
      <Tabs.Screen
        name="favoriten"
        options={{
          title: 'Favoriten',
          tabBarIcon: ({ color, focused, size }) => <Ionicons name={focused ? 'heart' : 'heart-outline'} color={color as string} size={size} />,
        }}
      />
      <Tabs.Screen
        name="bibel"
        options={{
          title: 'Bibel',
          tabBarIcon: ({ color, focused, size }) => <Ionicons name={focused ? 'book' : 'book-outline'} color={color as string} size={size} />,
        }}
      />
    </Tabs>
  );
}
