import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Stack, useLocalSearchParams, useNavigation } from 'expo-router';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, Pressable, StyleSheet, Text, View, type ListViewToken } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useVerseActions } from '@/components/VerseActions';
import { AppText } from '@/components/ui';
import { formatRef, getBooks, getChapter, getBook } from '@/lib/bible';
import { useAppState } from '@/store/AppState';
import { fonts, radius, space, useTheme } from '@/theme';
import type { Vers } from '@/types';

const HIGHLIGHT_MS = 2600;

const VerseRow = memo(function VerseRow({
  v,
  highlightToken,
  selected,
  onPress,
}: {
  v: Vers;
  highlightToken: number;
  selected: boolean;
  onPress: (n: number) => void;
}) {
  const { colors } = useTheme();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!highlightToken) return;
    anim.setValue(1);
    Animated.sequence([
      Animated.delay(600),
      Animated.timing(anim, { toValue: 0, duration: HIGHLIGHT_MS, useNativeDriver: false }),
    ]).start();
  }, [highlightToken, anim]);

  return (
    <Pressable onPress={() => onPress(v.vers)} accessibilityLabel={`Vers ${v.vers}`} testID={`vers-${v.vers}`}>
      <View style={[styles.verse, selected && { backgroundColor: colors.accentSoft }]}>
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.highlight, opacity: anim, borderRadius: radius.sm }]}
        />
        <Text style={{ fontFamily: fonts.serif, fontSize: 19, lineHeight: 31, color: colors.text }}>
          <Text style={{ fontFamily: fonts.sansBold, fontSize: 12, color: colors.accent }}>{v.vers}  </Text>
          {v.text}
        </Text>
      </View>
    </Pressable>
  );
});

function SelectionBar({ verseKey, label, onClose }: { verseKey: string; label: string; onClose: () => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const a = useVerseActions(verseKey);
  return (
    <View style={[styles.selBar, { backgroundColor: colors.surface, borderColor: colors.border, marginBottom: Math.max(insets.bottom, 0) + space.sm }]}>
      <Text style={{ fontFamily: fonts.sansBold, color: colors.text, flex: 1 }}>{label}</Text>
      <Pressable onPress={a.toggleFav} hitSlop={8} accessibilityLabel="Favorit" style={styles.selBtn}>
        <Ionicons name={a.fav ? 'heart' : 'heart-outline'} size={22} color={a.fav ? colors.heart : colors.text} />
      </Pressable>
      <Pressable onPress={a.share} hitSlop={8} accessibilityLabel="Teilen" style={styles.selBtn}>
        <Ionicons name="share-outline" size={22} color={colors.text} />
      </Pressable>
      <Pressable onPress={onClose} hitSlop={8} accessibilityLabel="Auswahl schließen" style={styles.selBtn}>
        <Ionicons name="close" size={22} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

export default function KapitelScreen() {
  const params = useLocalSearchParams<{ buch: string; kapitel: string; vers?: string; bis?: string; h?: string }>();
  const { colors } = useTheme();
  const { setLastRead } = useAppState();
  const navigation = useNavigation();
  const buchId = params.buch;
  const kapitel = Number(params.kapitel);
  const zielVers = params.vers ? Number(params.vers) : undefined;
  const zielBis = params.bis ? Number(params.bis) : zielVers;
  const book = getBook(buchId);
  const verses = useMemo(() => getChapter(buchId, kapitel), [buchId, kapitel]);
  const listRef = useRef<FlatList<Vers>>(null);
  const [highlight, setHighlight] = useState<{ from: number; to: number; token: number } | null>(null);
  const [selected, setSelected] = useState<number | null>(null);

  // Zum Zielvers scrollen und hervorheben (auch bei erneutem Öffnen derselben Stelle über `h`)
  useEffect(() => {
    setSelected(null);
    if (!zielVers || verses.length === 0) return;
    const index = Math.min(zielVers, verses.length) - 1;
    const t = setTimeout(() => {
      listRef.current?.scrollToIndex({ index, viewPosition: 0.25, animated: true });
      setHighlight({ from: zielVers, to: zielBis ?? zielVers, token: Date.now() });
    }, 250);
    return () => clearTimeout(t);
  }, [buchId, kapitel, zielVers, zielBis, params.h, verses.length]);

  // Zuletzt gelesene Stelle merken
  const buchIdRef = useRef(buchId);
  const kapitelRef = useRef(kapitel);
  const setLastReadRef = useRef(setLastRead);
  buchIdRef.current = buchId;
  kapitelRef.current = kapitel;
  setLastReadRef.current = setLastRead;
  const lastSaved = useRef('');
  const onViewable = useRef(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    const first = viewableItems[0]?.item as Vers | undefined;
    if (!first) return;
    const sig = `${buchIdRef.current}.${kapitelRef.current}.${first.vers}`;
    if (sig === lastSaved.current) return;
    lastSaved.current = sig;
    setLastReadRef.current({ buchId: buchIdRef.current, kapitel: kapitelRef.current, vers: first.vers > 1 ? first.vers : undefined });
  }).current;

  const onPressVerse = useCallback((n: number) => setSelected((s) => (s === n ? null : n)), []);

  // Vorheriges / nächstes Kapitel (auch über Buchgrenzen)
  const nav = useMemo(() => {
    const all = getBooks();
    const bi = all.findIndex((b) => b.id === buchId);
    if (bi < 0) return { prev: null, next: null };
    const b = all[bi];
    const prev =
      kapitel > 1 ? { buchId, kapitel: kapitel - 1 } : bi > 0 ? { buchId: all[bi - 1].id, kapitel: all[bi - 1].versZahlen.length } : null;
    const next = kapitel < b.versZahlen.length ? { buchId, kapitel: kapitel + 1 } : bi < all.length - 1 ? { buchId: all[bi + 1].id, kapitel: 1 } : null;
    return { prev, next };
  }, [buchId, kapitel]);

  const goTo = (r: { buchId: string; kapitel: number }) =>
    router.replace({ pathname: '/bibel/[buch]/[kapitel]', params: { buch: r.buchId, kapitel: String(r.kapitel) } });

  if (!book || verses.length === 0) {
    return (
      <View style={{ padding: space.xl }}>
        <Stack.Screen options={{ title: 'Nicht gefunden' }} />
        <AppText>Diese Stelle gibt es nicht.</AppText>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen
        options={{
          title: `${book.name} ${kapitel}`,
          // Direkteinsprung (z. B. über eine Stellenangabe) ohne Verlauf → Weg zur Bücherübersicht anbieten
          headerLeft: (navigation.getState()?.index ?? 0) > 0
            ? undefined
            : () => (
                <Pressable onPress={() => router.replace('/bibel')} hitSlop={10} style={styles.booksBtn} accessibilityRole="button" accessibilityLabel="Zur Bücherübersicht">
                  <Ionicons name="chevron-back" size={22} color={colors.accent} />
                  <Text style={{ fontFamily: fonts.sansMedium, fontSize: 16, color: colors.accent }}>Bücher</Text>
                </Pressable>
              ),
        }}
      />
      <FlatList
        ref={listRef}
        data={verses}
        keyExtractor={(v) => String(v.vers)}
        contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: 120 }}
        initialNumToRender={zielVers ? Math.max(25, zielVers + 10) : 25}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        onScrollToIndexFailed={(info) => {
          listRef.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: false });
          setTimeout(() => listRef.current?.scrollToIndex({ index: info.index, viewPosition: 0.25, animated: true }), 120);
        }}
        ListHeaderComponent={
          <Text style={[styles.chapterTitle, { color: colors.text }]}>
            {book.name} <Text style={{ color: colors.accent }}>{kapitel}</Text>
          </Text>
        }
        renderItem={({ item }) => (
          <VerseRow
            v={item}
            selected={selected === item.vers}
            onPress={onPressVerse}
            highlightToken={highlight && item.vers >= highlight.from && item.vers <= highlight.to ? highlight.token : 0}
          />
        )}
        ListFooterComponent={
          <View style={styles.footer}>
            {nav.prev ? (
              <Pressable onPress={() => goTo(nav.prev!)} style={[styles.navBtn, { borderColor: colors.border }]} accessibilityRole="button">
                <Ionicons name="chevron-back" size={18} color={colors.accent} />
                <Text style={{ fontFamily: fonts.sansMedium, color: colors.text }}>{formatRef(nav.prev, true)}</Text>
              </Pressable>
            ) : (
              <View />
            )}
            {nav.next ? (
              <Pressable onPress={() => goTo(nav.next!)} style={[styles.navBtn, { borderColor: colors.border }]} accessibilityRole="button">
                <Text style={{ fontFamily: fonts.sansMedium, color: colors.text }}>{formatRef(nav.next, true)}</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.accent} />
              </Pressable>
            ) : null}
          </View>
        }
      />
      {selected ? (
        <View style={styles.selWrap} pointerEvents="box-none">
          <SelectionBar
            verseKey={`${buchId}.${kapitel}.${selected}`}
            label={formatRef({ buchId, kapitel, vers: selected })}
            onClose={() => setSelected(null)}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chapterTitle: { fontFamily: fonts.serifBold, fontSize: 30, marginTop: space.sm, marginBottom: space.lg },
  verse: { paddingVertical: 6, paddingHorizontal: 8, marginHorizontal: -8, borderRadius: radius.sm },
  footer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: space.xl, gap: space.md },
  navBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 10, paddingHorizontal: 14, borderWidth: 1, borderRadius: radius.pill },
  selWrap: { position: 'absolute', left: space.lg, right: space.lg, bottom: 0 },
  selBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: 10,
    paddingHorizontal: space.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  selBtn: { padding: 4 },
  booksBtn: { flexDirection: 'row', alignItems: 'center', marginRight: space.sm },
});
