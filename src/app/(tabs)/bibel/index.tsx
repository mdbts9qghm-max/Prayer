import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { formatRef, getBooks } from '@/lib/bible';
import { useAppState } from '@/store/AppState';
import { fonts, radius, space, useTheme } from '@/theme';
import type { Testament } from '@/types';

export default function BibelIndex() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { lastRead, profil } = useAppState();
  const [testament, setTestament] = useState<Testament>(profil.testament === 'AT' ? 'AT' : 'NT');
  const [query, setQuery] = useState('');
  const books = getBooks(testament);

  const submit = () => {
    if (query.trim()) router.push({ pathname: '/bibel/suche', params: { q: query.trim() } });
  };

  const header = (
    <View style={{ gap: space.lg, paddingBottom: space.md }}>
      <AppText variant="title">Bibel</AppText>

      <View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={submit}
          placeholder="Stichwort oder Stelle, z. B. „Joh 3,16“"
          placeholderTextColor={colors.textMuted}
          returnKeyType="search"
          style={[styles.searchInput, { color: colors.text }]}
          accessibilityLabel="Bibel durchsuchen"
        />
        {query ? (
          <Pressable onPress={submit} accessibilityRole="button" accessibilityLabel="Suchen">
            <Ionicons name="arrow-forward-circle" size={24} color={colors.accent} />
          </Pressable>
        ) : null}
      </View>

      {lastRead ? (
        <Pressable
          onPress={() =>
            router.push({
              pathname: '/bibel/[buch]/[kapitel]',
              params: { buch: lastRead.buchId, kapitel: String(lastRead.kapitel), ...(lastRead.vers ? { vers: String(lastRead.vers) } : {}) },
            })
          }
          style={({ pressed }) => [styles.continue, { backgroundColor: colors.accentSoft, opacity: pressed ? 0.8 : 1 }]}
          accessibilityRole="button">
          <Ionicons name="bookmark" size={20} color={colors.accent} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted }}>Weiterlesen</Text>
            <Text style={{ fontFamily: fonts.sansBold, fontSize: 16, color: colors.text }}>
              {formatRef({ buchId: lastRead.buchId, kapitel: lastRead.kapitel, vers: lastRead.vers })}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.accent} />
        </Pressable>
      ) : null}

      <View style={[styles.segment, { backgroundColor: colors.surfaceAlt }]}>
        {(['AT', 'NT'] as Testament[]).map((t) => {
          const active = t === testament;
          return (
            <Pressable
              key={t}
              onPress={() => setTestament(t)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[styles.segmentItem, active && { backgroundColor: colors.surface }]}>
              <Text style={{ fontFamily: active ? fonts.sansBold : fonts.sansMedium, color: active ? colors.text : colors.textMuted }}>
                {t === 'AT' ? 'Altes Testament' : 'Neues Testament'}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <FlatList
      data={books}
      keyExtractor={(b) => b.id}
      ListHeaderComponent={header}
      contentContainerStyle={{ paddingTop: insets.top + space.lg, paddingHorizontal: space.lg, paddingBottom: space.xxl }}
      keyboardShouldPersistTaps="handled"
      renderItem={({ item }) => (
        <Pressable
          onPress={() => router.push({ pathname: '/bibel/[buch]', params: { buch: item.id } })}
          style={({ pressed }) => [styles.bookRow, { borderBottomColor: colors.border, opacity: pressed ? 0.6 : 1 }]}
          accessibilityRole="button">
          <Text style={{ fontFamily: fonts.serif, fontSize: 18, color: colors.text, flex: 1 }}>{item.name}</Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textMuted }}>
            {item.versZahlen.length} {item.versZahlen.length === 1 ? 'Kapitel' : 'Kapitel'}
          </Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: space.sm, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.md },
  searchInput: { flex: 1, fontFamily: fonts.sans, fontSize: 16, paddingVertical: 12 },
  continue: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.md },
  segment: { flexDirection: 'row', borderRadius: radius.md, padding: 4 },
  segmentItem: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: radius.sm },
  bookRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: 15, borderBottomWidth: StyleSheet.hairlineWidth },
});
