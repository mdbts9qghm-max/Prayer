import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, type TextStyle } from 'react-native';

import { formatRef } from '@/lib/bible';
import { openVerse } from '@/lib/navigation';
import { fonts, useTheme } from '@/theme';
import type { StellenRef } from '@/types';

/**
 * Stellenangabe, z. B. „Psalm 23,1“. Antippen öffnet die Stelle im Bibel-Tab
 * (Kapitel, Scroll zum Vers, kurze Hervorhebung).
 */
export function VerseReference({
  stelle,
  size = 15,
  color,
  style,
  showIcon = true,
}: {
  stelle: StellenRef;
  size?: number;
  color?: string;
  style?: TextStyle;
  showIcon?: boolean;
}) {
  const { colors } = useTheme();
  const c = color ?? colors.accent;
  const label = formatRef(stelle);
  return (
    <Pressable
      onPress={() => openVerse(stelle)}
      hitSlop={10}
      accessibilityRole="link"
      accessibilityLabel={`${label} im Kontext lesen`}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 4, opacity: pressed ? 0.6 : 1 })}>
      <Text style={[{ fontFamily: fonts.sansBold, fontSize: size, color: c, letterSpacing: 0.3 }, style]}>{label}</Text>
      {showIcon ? <Ionicons name="chevron-forward" size={size - 1} color={c} /> : null}
    </Pressable>
  );
}
