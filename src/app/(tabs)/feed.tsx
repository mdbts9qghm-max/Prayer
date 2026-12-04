import Ionicons from '@expo/vector-icons/Ionicons';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, type LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useVerseActions } from '@/components/VerseActions';
import { VerseCard } from '@/components/VerseCard';
import { createFeed, type FeedGenerator, hashString } from '@/lib/recommend';
import { useAppState } from '@/store/AppState';
import { fonts, useTheme } from '@/theme';

const BATCH = 15;

function SideAction({ icon, label, onPress, color }: { icon: any; label: string; onPress: () => void; color?: string }) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={({ pressed }) => [styles.side, { opacity: pressed ? 0.6 : 1 }]}>
      <View style={[styles.sideIcon, { backgroundColor: colors.surface }]}>
        <Ionicons name={icon} size={26} color={color ?? colors.text} />
      </View>
      <Text style={{ fontFamily: fonts.sansMedium, fontSize: 11, color: colors.text }}>{label}</Text>
    </Pressable>
  );
}

const FeedCard = memo(function FeedCard({ verseKey, height, bottomInset }: { verseKey: string; height: number; bottomInset: number }) {
  const { colors, tones } = useTheme();
  const a = useVerseActions(verseKey);
  const bg = tones[hashString(verseKey) % tones.length];
  return (
    <View style={[styles.card, { height, backgroundColor: bg }]}>
      <View style={styles.cardContent}>
        <VerseCard verseKey={verseKey} variante="feed" showThemen />
      </View>
      <View style={[styles.sideBar, { bottom: bottomInset + 24 }]}>
        <SideAction icon={a.fav ? 'heart' : 'heart-outline'} label={a.fav ? 'Gemerkt' : 'Merken'} onPress={a.toggleFav} color={a.fav ? colors.heart : undefined} />
        <SideAction icon="share-social-outline" label="Teilen" onPress={a.share} />
        <SideAction icon="book-outline" label="Kontext" onPress={a.context} />
      </View>
    </View>
  );
});

export default function FeedScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { profil, favoritenKeys } = useAppState();
  const [height, setHeight] = useState(0);
  const [items, setItems] = useState<string[]>([]);
  const gen = useRef<FeedGenerator | null>(null);
  const itemsRef = useRef<string[]>([]);
  itemsRef.current = items;

  // Generator neu aufsetzen, wenn sich Profil oder Favoriten ändern – bisherige Karten bleiben,
  // neue Karten berücksichtigen die aktuellen Gewichte (Favoriten verstärken ähnliche Themen).
  useEffect(() => {
    gen.current = createFeed(profil, favoritenKeys, Date.now(), itemsRef.current);
    if (itemsRef.current.length === 0) setItems(gen.current.next(BATCH));
  }, [profil, favoritenKeys]);

  const loadMore = useCallback(() => {
    if (gen.current) setItems((prev) => [...prev, ...gen.current!.next(BATCH)]);
  }, []);

  const onLayout = (e: LayoutChangeEvent) => setHeight(Math.round(e.nativeEvent.layout.height));

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }} onLayout={onLayout}>
      {height > 0 ? (
        <FlatList
          data={items}
          keyExtractor={(k, i) => `${k}#${i}`}
          renderItem={({ item }) => <FeedCard verseKey={item} height={height} bottomInset={0} />}
          pagingEnabled
          snapToInterval={height}
          snapToAlignment="start"
          decelerationRate="fast"
          disableIntervalMomentum
          showsVerticalScrollIndicator={false}
          getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
          onEndReached={loadMore}
          onEndReachedThreshold={3}
          windowSize={5}
          initialNumToRender={2}
          maxToRenderPerBatch={3}
        />
      ) : null}
      <View pointerEvents="none" style={[styles.topLabel, { top: insets.top + 10 }]}>
        <Text style={{ fontFamily: fonts.sansBold, fontSize: 15, color: colors.text, opacity: 0.7 }}>Für dich</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: '100%', justifyContent: 'center' },
  cardContent: { paddingLeft: 28, paddingRight: 84 },
  sideBar: { position: 'absolute', right: 12, gap: 18, alignItems: 'center' },
  side: { alignItems: 'center', gap: 4 },
  sideIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  topLabel: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
});
