import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppText, Chip } from '@/components/ui';
import { formatRef, normalize, searchText } from '@/lib/bible';
import { openVerse } from '@/lib/navigation';
import { parseReference } from '@/lib/reference';
import { fonts, radius, space, useTheme } from '@/theme';
import type { Testament } from '@/types';

/** Hebt die Suchwörter im Verstext hervor (umlaut-tolerant). */
function Highlighted({ text, words }: { text: string; words: string[] }) {
  const { colors } = useTheme();
  if (words.length === 0) return <>{text}</>;
  const parts = text.split(/(\s+)/);
  return (
    <>
      {parts.map((p, i) => {
        const n = normalize(p);
        const hit = n && words.some((w) => n.includes(w));
        return hit ? (
          <Text key={i} style={{ backgroundColor: colors.highlight, color: colors.text }}>
            {p}
          </Text>
        ) : (
          <Text key={i}>{p}</Text>
        );
      })}
    </>
  );
}

export default function SucheScreen() {
  const params = useLocalSearchParams<{ q?: string }>();
  const { colors } = useTheme();
  const [query, setQuery] = useState(params.q ?? '');
  const [submitted, setSubmitted] = useState(params.q ?? '');
  const [testament, setTestament] = useState<Testament | undefined>(undefined);

  const ref = useMemo(() => (submitted ? parseReference(submitted) : null), [submitted]);
  const result = useMemo(() => (submitted ? searchText(submitted, { testament, limit: 300 }) : { verse: [], gesamt: 0 }), [submitted, testament]);
  const words = useMemo(() => normalize(submitted).split(' ').filter(Boolean), [submitted]);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: space.lg, gap: space.md, paddingBottom: space.md }}>
        <View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => setSubmitted(query.trim())}
            autoFocus={!params.q}
            placeholder="Stichwort oder Stelle"
            placeholderTextColor={colors.textMuted}
            returnKeyType="search"
            style={[styles.input, { color: colors.text }]}
            accessibilityLabel="Suchbegriff"
          />
        </View>
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          <Chip small label="Alle" selected={!testament} onPress={() => setTestament(undefined)} />
          <Chip small label="AT" selected={testament === 'AT'} onPress={() => setTestament('AT')} />
          <Chip small label="NT" selected={testament === 'NT'} onPress={() => setTestament('NT')} />
        </View>
      </View>

      <FlatList
        data={result.verse}
        keyExtractor={(v) => `${v.buchId}.${v.kapitel}.${v.vers}`}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: space.xxl, gap: space.sm }}
        ListHeaderComponent={
          submitted ? (
            <View style={{ gap: space.md, marginBottom: space.sm }}>
              {ref ? (
                <Pressable
                  onPress={() => openVerse(ref)}
                  style={({ pressed }) => [styles.refHit, { backgroundColor: colors.accentSoft, opacity: pressed ? 0.8 : 1 }]}
                  accessibilityRole="link">
                  <Ionicons name="navigate" size={18} color={colors.accent} />
                  <Text style={{ fontFamily: fonts.sansBold, fontSize: 16, color: colors.text, flex: 1 }}>
                    Gehe zu {formatRef(ref)}
                  </Text>
                  <Ionicons name="chevron-forward" size={18} color={colors.accent} />
                </Pressable>
              ) : null}
              <AppText variant="caption" muted>
                {result.gesamt === 0
                  ? 'Keine Verse mit diesem Stichwort gefunden.'
                  : `${result.gesamt} Treffer${result.gesamt > result.verse.length ? ` – die ersten ${result.verse.length} werden angezeigt` : ''}`}
              </AppText>
            </View>
          ) : (
            <AppText variant="caption" muted>
              Suche nach Wörtern („Hirte“, „Friede Herz“) oder gib eine Stelle ein („Joh 3,16“, „1. Mose 1“, „Ps 23“).
            </AppText>
          )
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => openVerse({ buchId: item.buchId, kapitel: item.kapitel, vers: item.vers })}
            style={({ pressed }) => [styles.hit, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}>
            <Text style={{ fontFamily: fonts.sansBold, fontSize: 13, color: colors.accent }}>
              {formatRef({ buchId: item.buchId, kapitel: item.kapitel, vers: item.vers })}
            </Text>
            <Text style={{ fontFamily: fonts.serif, fontSize: 16, lineHeight: 25, color: colors.text }}>
              <Highlighted text={item.text} words={words} />
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: space.sm, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.md },
  input: { flex: 1, fontFamily: fonts.sans, fontSize: 16, paddingVertical: 12 },
  refHit: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.md },
  hit: { padding: space.md, borderRadius: radius.md, borderWidth: 1, gap: 4 },
});
