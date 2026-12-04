import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, type PressableProps, StyleSheet, Text, type TextProps, View, type ViewStyle } from 'react-native';

import { fonts, radius, space, useTheme } from '@/theme';

type Variant = 'title' | 'heading' | 'body' | 'label' | 'caption' | 'serif';

const variantStyles: Record<Variant, object> = {
  title: { fontFamily: fonts.serifBold, fontSize: 28, lineHeight: 34 },
  heading: { fontFamily: fonts.sansBold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 22 },
  label: { fontFamily: fonts.sansMedium, fontSize: 14, lineHeight: 18 },
  caption: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 17 },
  serif: { fontFamily: fonts.serif, fontSize: 18, lineHeight: 29 },
};

export function AppText({ variant = 'body', muted, style, ...rest }: TextProps & { variant?: Variant; muted?: boolean }) {
  const { colors } = useTheme();
  return <Text {...rest} style={[variantStyles[variant], { color: muted ? colors.textMuted : colors.text }, style]} />;
}

export function Chip({
  label,
  selected,
  onPress,
  icon,
  small,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: string;
  small?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        small && styles.chipSmall,
        {
          backgroundColor: selected ? colors.accent : colors.surface,
          borderColor: selected ? colors.accent : colors.border,
          opacity: pressed ? 0.75 : 1,
        },
      ]}>
      {icon ? <Text style={{ fontSize: small ? 14 : 18 }}>{icon}</Text> : null}
      <Text
        style={{
          fontFamily: fonts.sansMedium,
          fontSize: small ? 13 : 15,
          color: selected ? colors.onAccent : colors.text,
        }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function IconButton({
  name,
  onPress,
  label,
  color,
  size = 22,
  style,
  ...rest
}: {
  name: ComponentProps<typeof Ionicons>['name'];
  onPress?: () => void;
  label: string;
  color?: string;
  size?: number;
  style?: ViewStyle;
} & Omit<PressableProps, 'style' | 'onPress'>) {
  const { colors } = useTheme();
  return (
    <Pressable
      {...rest}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.6 : 1 }, style]}>
      <Ionicons name={name} size={size} color={color ?? colors.text} />
    </Pressable>
  );
}

/** Beschriftete Aktion (Icon + Text), z. B. unter dem Tagesvers */
export function ActionButton({
  icon,
  label,
  onPress,
  active,
  activeColor,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  active?: boolean;
  activeColor?: string;
}) {
  const { colors } = useTheme();
  const c = active ? (activeColor ?? colors.accent) : colors.text;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.action, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}>
      <Ionicons name={icon} size={20} color={c} />
      <Text style={{ fontFamily: fonts.sansMedium, fontSize: 13, color: colors.text }}>{label}</Text>
    </Pressable>
  );
}

export function PrimaryButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.primary,
        { backgroundColor: colors.accent, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 },
      ]}>
      <Text style={{ fontFamily: fonts.sansBold, fontSize: 16, color: colors.onAccent }}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const { colors } = useTheme();
  return <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  chipSmall: { paddingHorizontal: 11, paddingVertical: 6 },
  iconBtn: { padding: 6, alignItems: 'center', justifyContent: 'center' },
  action: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  primary: { alignItems: 'center', paddingVertical: 15, borderRadius: radius.md },
  card: { borderRadius: radius.lg, borderWidth: 1, padding: space.lg },
});
