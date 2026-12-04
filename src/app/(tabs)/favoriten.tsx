import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useVerseActions } from '@/components/VerseActions';
import { VerseCard } from '@/components/VerseCard';
import { AppText, Chip, IconButton, PrimaryButton } from '@/components/ui';
import { BOOK_DEFS } from '@/data/books';
import { themenOf } from '@/lib/recommend';
import { useAppState } from '@/store/AppState';
import { space, useTheme } from '@/theme';
import { THEMEN, type Thema } from '@/types';

function FavoritItem({ verseKey }: { verseKey: string }) {
  const { colors } = useTheme();
  const a = useVerseActions(verseKey);
  return (
    <VerseCard
      verseKey={verseKey}
      showThemen
      footer={
        <View style={styles.itemActions}>
          <IconButton name="heart" color={colors.heart} label="Aus Favoriten entfernen" onPress={a.toggleFav} />
          <IconButton name="share-outline" label="Teilen" onPress={a.share} />
          <IconButton name="book-outline" label="Im Kontext lesen" onPress={a.context} />
        </View>
      }
    />
  );
}

export default function FavoritenScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { favoriten } = useAppState();
  const [thema, setThema] = useState<Thema | null>(null);
  const [buch, setBuch] = useState<string | null>(null);

  // Nur Filter anbieten, die in den Favoriten tatsächlich vorkommen
  const verfuegbareThemen = useMemo(() => {
    const s = new Set(favoriten.flatMap((f) => themenOf(f.key)));
    return THEMEN.filter((t) => s.has(t));
  }, [favoriten]);
  const verfuegbareBuecher = useMemo(() => {
    const s = new Set(favoriten.map((f) => f.key.split('.')[0]));
    return BOOK_DEFS.filter((b) => s.has(b.id));
  }, [favoriten]);

  const gefiltert = favoriten.filter(
    (f) => (!thema || themenOf(f.key).includes(thema)) && (!buch || f.key.split('.')[0] === buch),
  );

  if (favoriten.length === 0) {
    return (
      <View style={[styles.empty, { paddingTop: insets.top + space.xxl }]}>
        <Ionicons name="heart-outline" size={56} color={colors.textMuted} />
        <AppText variant="heading">Noch keine Favoriten</AppText>
        <AppText muted style={{ textAlign: 'center' }}>
          Tippe beim Tagesvers, im Feed oder beim Bibellesen auf das Herz, um Verse hier zu sammeln.
        </AppText>
        <View style={{ alignSelf: 'stretch', marginTop: space.lg }}>
          <PrimaryButton label="Zum Feed" onPress={() => router.navigate('/feed')} />
        </View>
      </View>
    );
  }

  return (
    <FlatList
      data={gefiltert}
      keyExtractor={(f) => f.key}
      contentContainerStyle={{ paddingTop: insets.top + space.lg, paddingHorizontal: space.lg, paddingBottom: space.xxl, gap: space.md }}
      ListHeaderComponent={
        <View style={{ gap: space.md, marginBottom: space.sm }}>
          <AppText variant="title">Favoriten</AppText>
          <AppText variant="caption" muted>
            {favoriten.length === 1 ? '1 gespeicherter Vers' : `${favoriten.length} gespeicherte Verse`}
          </AppText>
          {verfuegbareThemen.length > 0 ? (
            <View style={{ gap: 6 }}>
              <AppText variant="label" muted>
                Thema
              </AppText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                <Chip small label="Alle" selected={!thema} onPress={() => setThema(null)} />
                {verfuegbareThemen.map((t) => (
                  <Chip key={t} small label={t} selected={thema === t} onPress={() => setThema(thema === t ? null : t)} />
                ))}
              </ScrollView>
            </View>
          ) : null}
          <View style={{ gap: 6 }}>
            <AppText variant="label" muted>
              Buch
            </AppText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Chip small label="Alle" selected={!buch} onPress={() => setBuch(null)} />
              {verfuegbareBuecher.map((b) => (
                <Chip key={b.id} small label={b.name} selected={buch === b.id} onPress={() => setBuch(buch === b.id ? null : b.id)} />
              ))}
            </ScrollView>
          </View>
        </View>
      }
      ListEmptyComponent={<AppText muted>Keine Favoriten für diesen Filter.</AppText>}
      renderItem={({ item }) => <FavoritItem verseKey={item.key} />}
    />
  );
}

const styles = StyleSheet.create({
  empty: { flex: 1, alignItems: 'center', paddingHorizontal: space.xl, gap: space.md },
  chips: { gap: 8, paddingRight: space.lg },
  itemActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: space.sm, marginTop: -4 },
});
