import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { VerseActions } from '@/components/VerseActions';
import { VerseCard } from '@/components/VerseCard';
import { AppText, IconButton } from '@/components/ui';
import { formatUhrzeit } from '@/lib/profile';
import { dateKey, hashString, pickDailyVerse } from '@/lib/recommend';
import { useAppState } from '@/store/AppState';
import { fonts, space, useTheme } from '@/theme';

function begruessung(d: Date) {
  const h = d.getHours();
  if (h < 11) return 'Guten Morgen';
  if (h < 17) return 'Guten Tag';
  return 'Guten Abend';
}

export default function TagesversScreen() {
  const { colors, tones } = useTheme();
  const insets = useSafeAreaInsets();
  const { profil, favoritenKeys, verlauf, setVerlauf, notificationsEnabled } = useAppState();
  const [now, setNow] = useState(() => new Date());

  // Beim Zurückkehren auf den Tab das Datum aktualisieren (Tageswechsel)
  useFocusEffect(useCallback(() => setNow(new Date()), []));

  const today = dateKey(now);
  const verseKey = useMemo(() => pickDailyVerse(today, profil, favoritenKeys, verlauf), [today, profil, favoritenKeys, verlauf]);

  // Tagesvers festschreiben → bleibt den ganzen Tag gleich und zählt für die 30-Tage-Regel
  useEffect(() => {
    if (verlauf[today] !== verseKey) setVerlauf({ ...verlauf, [today]: verseKey });
  }, [today, verseKey, verlauf, setVerlauf]);

  const datum = now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingTop: insets.top + space.lg, paddingHorizontal: space.lg, paddingBottom: space.xxl, gap: space.xl }}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <AppText variant="caption" muted style={{ textTransform: 'capitalize' }}>
            {datum}
          </AppText>
          <AppText variant="title">{begruessung(now)}</AppText>
        </View>
        <IconButton name="settings-outline" label="Einstellungen" onPress={() => router.push('/einstellungen')} />
      </View>

      <View style={{ gap: space.sm }}>
        <Text style={[styles.kicker, { color: colors.accent }]}>DEIN VERS FÜR HEUTE</Text>
        <VerseCard verseKey={verseKey} variante="hero" showThemen background={tones[hashString(verseKey) % tones.length]} />
      </View>

      <VerseActions verseKey={verseKey} />

      <View style={styles.hint}>
        <Ionicons name={notificationsEnabled ? 'notifications-outline' : 'notifications-off-outline'} size={16} color={colors.textMuted} />
        <AppText variant="caption" muted style={{ flex: 1 }}>
          {notificationsEnabled
            ? `Täglich um ${formatUhrzeit(profil.uhrzeit)} Uhr erinnern wir dich an deinen Tagesvers.`
            : 'Die tägliche Erinnerung ist ausgeschaltet.'}
        </AppText>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start' },
  kicker: { fontFamily: fonts.sansBold, fontSize: 12, letterSpacing: 1.4, textAlign: 'center' },
  hint: { flexDirection: 'row', alignItems: 'center', gap: space.sm, justifyContent: 'center' },
});
