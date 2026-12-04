import * as Haptics from 'expo-haptics';
import { Platform, StyleSheet, View } from 'react-native';

import { parseKey } from '@/lib/bible';
import { openVerse } from '@/lib/navigation';
import { useAppState } from '@/store/AppState';
import { useTheme } from '@/theme';

import { useShareVerse } from './ShareProvider';
import { ActionButton } from './ui';

export function useVerseActions(verseKey: string) {
  const { isFavorit, toggleFavorit } = useAppState();
  const share = useShareVerse();
  const fav = isFavorit(verseKey);
  return {
    fav,
    toggleFav: () => {
      if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      toggleFavorit(verseKey);
    },
    share: () => share(verseKey),
    context: () => openVerse(parseKey(verseKey)),
  };
}

/** Favorit · Teilen · Im Kontext lesen */
export function VerseActions({ verseKey }: { verseKey: string }) {
  const { colors } = useTheme();
  const a = useVerseActions(verseKey);
  return (
    <View style={styles.row}>
      <ActionButton
        icon={a.fav ? 'heart' : 'heart-outline'}
        label={a.fav ? 'Gespeichert' : 'Favorit'}
        onPress={a.toggleFav}
        active={a.fav}
        activeColor={colors.heart}
      />
      <ActionButton icon="share-outline" label="Teilen" onPress={a.share} />
      <ActionButton icon="book-outline" label="Im Kontext" onPress={a.context} />
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: 10 } });
