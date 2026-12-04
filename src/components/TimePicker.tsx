import { StyleSheet, Text, View } from 'react-native';

import { formatUhrzeit } from '@/lib/profile';
import { fonts, radius, space, useTheme } from '@/theme';

import { Chip, IconButton } from './ui';

type Uhrzeit = { h: number; m: number };

const PRESETS: Uhrzeit[] = [
  { h: 6, m: 0 },
  { h: 7, m: 0 },
  { h: 7, m: 30 },
  { h: 8, m: 0 },
  { h: 12, m: 0 },
  { h: 18, m: 0 },
  { h: 21, m: 0 },
];

/** Einfache Uhrzeitauswahl ohne zusätzliche native Abhängigkeit (läuft in Expo Go). */
export function TimePicker({ value, onChange }: { value: Uhrzeit; onChange: (u: Uhrzeit) => void }) {
  const { colors } = useTheme();
  const shift = (minutes: number) => {
    const total = (((value.h * 60 + value.m + minutes) % 1440) + 1440) % 1440;
    onChange({ h: Math.floor(total / 60), m: total % 60 });
  };
  return (
    <View style={{ gap: space.lg }}>
      <View style={[styles.display, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.col}>
          <IconButton name="chevron-up" label="Stunde später" onPress={() => shift(60)} size={26} />
          <IconButton name="chevron-down" label="Stunde früher" onPress={() => shift(-60)} size={26} />
        </View>
        <Text style={[styles.time, { color: colors.text }]} accessibilityLabel={`Uhrzeit ${formatUhrzeit(value)}`}>
          {formatUhrzeit(value)}
        </Text>
        <View style={styles.col}>
          <IconButton name="chevron-up" label="5 Minuten später" onPress={() => shift(5)} size={26} />
          <IconButton name="chevron-down" label="5 Minuten früher" onPress={() => shift(-5)} size={26} />
        </View>
      </View>
      <View style={styles.presets}>
        {PRESETS.map((p) => (
          <Chip
            key={formatUhrzeit(p)}
            small
            label={formatUhrzeit(p)}
            selected={p.h === value.h && p.m === value.m}
            onPress={() => onChange(p)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  display: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  col: { gap: space.sm },
  time: { fontFamily: fonts.serifBold, fontSize: 52, letterSpacing: 2 },
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
});
