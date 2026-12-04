import { useColorScheme } from 'react-native';

export const palette = {
  light: {
    background: '#F7F3EC',
    surface: '#FFFFFF',
    surfaceAlt: '#EFE8DC',
    border: '#E3DACB',
    text: '#26221E',
    textMuted: '#776E64',
    accent: '#3E6B5C',
    accentSoft: '#DCE8E2',
    onAccent: '#FFFFFF',
    heart: '#C2474F',
    highlight: '#F3DD96',
    tabBar: '#FBF8F3',
  },
  dark: {
    background: '#14130F',
    surface: '#1E1C18',
    surfaceAlt: '#2A2722',
    border: '#35312A',
    text: '#EEE8DE',
    textMuted: '#A59C90',
    accent: '#8EC1AA',
    accentSoft: '#26362F',
    onAccent: '#10201A',
    heart: '#E9727A',
    highlight: '#6B5A22',
    tabBar: '#191814',
  },
};

export type Colors = typeof palette.light;

/** Sanfte Hintergrundtöne für Feed-Karten und Teilen-Bilder */
export const cardTones = {
  light: ['#E8EFEA', '#F1E9DD', '#E6ECF2', '#F2E6E6', '#ECE8F2', '#EEF0E2'],
  dark: ['#1F2A25', '#2A241C', '#1E242C', '#2B2021', '#25212D', '#262A1E'],
};

export const fonts = {
  serif: 'Lora_400Regular',
  serifItalic: 'Lora_400Regular_Italic',
  serifBold: 'Lora_600SemiBold',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansBold: 'Inter_600SemiBold',
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 8, md: 14, lg: 20, pill: 999 };

export function useTheme() {
  const scheme = useColorScheme();
  const dark = scheme === 'dark';
  return { dark, colors: dark ? palette.dark : palette.light, tones: dark ? cardTones.dark : cardTones.light };
}
