import { router, useLocalSearchParams } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TimePicker } from '@/components/TimePicker';
import { AppText, Chip, PrimaryButton } from '@/components/ui';
import { dropFutureDays, ensurePermission } from '@/lib/notifications';
import {
  KENNTNIS_OPTIONEN,
  type Profil,
  STIMMUNGEN,
  SUCHE_OPTIONEN,
  TESTAMENT_OPTIONEN,
} from '@/lib/profile';
import { useAppState } from '@/store/AppState';
import { fonts, radius, space, useTheme } from '@/theme';
import { THEMEN } from '@/types';

function OptionCard({ label, hint, selected, onPress }: { label: string; hint?: string; selected: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.option,
        {
          backgroundColor: selected ? colors.accentSoft : colors.surface,
          borderColor: selected ? colors.accent : colors.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}>
      <Text style={{ fontFamily: fonts.sansBold, fontSize: 16, color: colors.text }}>{label}</Text>
      {hint ? <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textMuted }}>{hint}</Text> : null}
    </Pressable>
  );
}

interface Schritt {
  frage: string;
  hinweis?: string;
  gueltig: (p: Profil) => boolean;
  inhalt: (p: Profil, set: (patch: Partial<Profil>) => void) => ReactNode;
}

const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

const SCHRITTE: Schritt[] = [
  {
    frage: 'Wie geht es dir gerade?',
    hinweis: 'Damit wir passende Verse für dich finden.',
    gueltig: (p) => !!p.stimmung,
    inhalt: (p, set) => (
      <View style={styles.chips}>
        {STIMMUNGEN.map((s) => (
          <Chip key={s.id} label={s.label} icon={s.emoji} selected={p.stimmung === s.id} onPress={() => set({ stimmung: s.id })} />
        ))}
      </View>
    ),
  },
  {
    frage: 'Welche Themen beschäftigen dich?',
    hinweis: 'Mehrfachauswahl möglich.',
    gueltig: (p) => p.themen.length > 0,
    inhalt: (p, set) => (
      <View style={styles.chips}>
        {THEMEN.map((t) => (
          <Chip key={t} label={t} selected={p.themen.includes(t)} onPress={() => set({ themen: toggle(p.themen, t) })} />
        ))}
      </View>
    ),
  },
  {
    frage: 'Was suchst du?',
    hinweis: 'Mehrfachauswahl möglich.',
    gueltig: (p) => p.suche.length > 0,
    inhalt: (p, set) => (
      <View style={styles.chips}>
        {SUCHE_OPTIONEN.map((s) => (
          <Chip key={s.id} label={s.label} selected={p.suche.includes(s.id)} onPress={() => set({ suche: toggle(p.suche, s.id) })} />
        ))}
      </View>
    ),
  },
  {
    frage: 'Wie gut kennst du die Bibel?',
    gueltig: () => true,
    inhalt: (p, set) => (
      <View style={{ gap: space.md }}>
        {KENNTNIS_OPTIONEN.map((k) => (
          <OptionCard key={k.id} label={k.label} hint={k.hint} selected={p.kenntnis === k.id} onPress={() => set({ kenntnis: k.id })} />
        ))}
      </View>
    ),
  },
  {
    frage: 'Altes Testament, Neues Testament oder beides?',
    gueltig: () => true,
    inhalt: (p, set) => (
      <View style={{ gap: space.md }}>
        {TESTAMENT_OPTIONEN.map((t) => (
          <OptionCard key={t.id} label={t.label} hint={t.hint} selected={p.testament === t.id} onPress={() => set({ testament: t.id })} />
        ))}
      </View>
    ),
  },
  {
    frage: 'Wann möchtest du deinen Tagesvers bekommen?',
    hinweis: 'Wir schicken dir jeden Tag zu dieser Uhrzeit eine Benachrichtigung.',
    gueltig: () => true,
    inhalt: (p, set) => <TimePicker value={p.uhrzeit} onChange={(uhrzeit) => set({ uhrzeit })} />,
  },
];

export default function Onboarding() {
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const istBearbeitung = edit === '1';
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const state = useAppState();
  const [profil, setProfilLocal] = useState<Profil>(state.profil);
  const [i, setI] = useState(0);
  const schritt = SCHRITTE[i];
  const letzter = i === SCHRITTE.length - 1;

  const set = (patch: Partial<Profil>) => setProfilLocal((p) => ({ ...p, ...patch }));

  const fertig = async () => {
    // Neue Antworten gelten ab morgen; der heutige Tagesvers bleibt
    state.setVerlauf(dropFutureDays(state.verlauf));
    state.completeOnboarding(profil);
    if (state.notificationsEnabled) await ensurePermission(true).catch(() => false);
    if (istBearbeitung && router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.md }}>
      <View style={styles.top}>
        {i > 0 ? (
          <Pressable onPress={() => setI(i - 1)} hitSlop={10} accessibilityRole="button">
            <Text style={{ fontFamily: fonts.sansMedium, color: colors.accent, fontSize: 15 }}>Zurück</Text>
          </Pressable>
        ) : istBearbeitung ? (
          <Pressable onPress={() => router.back()} hitSlop={10} accessibilityRole="button">
            <Text style={{ fontFamily: fonts.sansMedium, color: colors.accent, fontSize: 15 }}>Abbrechen</Text>
          </Pressable>
        ) : (
          <View />
        )}
        <Text style={{ fontFamily: fonts.sans, color: colors.textMuted, fontSize: 13 }}>
          {i + 1} von {SCHRITTE.length}
        </Text>
      </View>
      <View style={[styles.progress, { backgroundColor: colors.surfaceAlt }]}>
        <View style={{ width: `${((i + 1) / SCHRITTE.length) * 100}%`, height: '100%', backgroundColor: colors.accent, borderRadius: 3 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: space.xl, gap: space.xl }} keyboardShouldPersistTaps="handled">
        {i === 0 && !istBearbeitung ? (
          <AppText variant="label" style={{ color: colors.accent }}>
            Willkommen 👋
          </AppText>
        ) : null}
        <View style={{ gap: space.sm }}>
          <AppText variant="title">{schritt.frage}</AppText>
          {schritt.hinweis ? <AppText muted>{schritt.hinweis}</AppText> : null}
        </View>
        {schritt.inhalt(profil, set)}
      </ScrollView>

      <View style={{ paddingHorizontal: space.xl }}>
        <PrimaryButton
          label={letzter ? (istBearbeitung ? 'Speichern' : "Los geht's") : 'Weiter'}
          disabled={!schritt.gueltig(profil)}
          onPress={() => (letzter ? fertig() : setI(i + 1))}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space.xl, height: 28 },
  progress: { height: 6, borderRadius: 3, marginHorizontal: space.xl, marginTop: space.sm, overflow: 'hidden' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  option: { borderWidth: 1.5, borderRadius: radius.md, padding: space.lg, gap: 2 },
});
