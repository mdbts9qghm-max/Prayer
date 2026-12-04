import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppText } from '@/components/ui';
import { getBook } from '@/lib/bible';
import { fonts, radius, space, useTheme } from '@/theme';

export default function BuchScreen() {
  const { buch } = useLocalSearchParams<{ buch: string }>();
  const { colors } = useTheme();
  const book = getBook(buch);

  if (!book) {
    return (
      <View style={{ padding: space.xl }}>
        <AppText>Buch nicht gefunden.</AppText>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg }}>
      <Stack.Screen options={{ title: book.name }} />
      <AppText variant="caption" muted>
        {book.testament === 'AT' ? 'Altes Testament' : 'Neues Testament'} · {book.versZahlen.length} Kapitel
      </AppText>
      <View style={styles.grid}>
        {book.versZahlen.map((_, i) => (
          <Pressable
            key={i}
            onPress={() => router.push({ pathname: '/bibel/[buch]/[kapitel]', params: { buch: book.id, kapitel: String(i + 1) } })}
            accessibilityRole="button"
            accessibilityLabel={`${book.name} Kapitel ${i + 1}`}
            style={({ pressed }) => [
              styles.cell,
              { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.6 : 1 },
            ]}>
            <Text style={{ fontFamily: fonts.sansMedium, fontSize: 16, color: colors.text }}>{i + 1}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { width: 56, height: 56, borderRadius: radius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
