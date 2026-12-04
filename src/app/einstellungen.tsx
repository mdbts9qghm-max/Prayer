import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { TimePicker } from '@/components/TimePicker';
import { AppText, Card } from '@/components/ui';
import { UEBERSETZUNG } from '@/lib/bible';
import { ensurePermission } from '@/lib/notifications';
import { formatUhrzeit, KENNTNIS_OPTIONEN, STIMMUNGEN, TESTAMENT_OPTIONEN } from '@/lib/profile';
import { useAppState } from '@/store/AppState';
import { fonts, space, useTheme } from '@/theme';

function Row({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <Text style={{ fontFamily: fonts.sans, color: colors.textMuted, fontSize: 14 }}>{label}</Text>
      <Text style={{ fontFamily: fonts.sansMedium, color: colors.text, fontSize: 14, flexShrink: 1, textAlign: 'right' }}>{value}</Text>
    </View>
  );
}

export default function Einstellungen() {
  const { colors } = useTheme();
  const s = useAppState();
  const [zeitOffen, setZeitOffen] = useState(false);
  const p = s.profil;

  const toggleNotifications = async (on: boolean) => {
    if (on && Platform.OS !== 'web') {
      const ok = await ensurePermission(true);
      if (!ok) {
        Alert.alert('Benachrichtigungen', 'Bitte erlaube Benachrichtigungen in den Systemeinstellungen deines Geräts.');
        return;
      }
    }
    s.setNotificationsEnabled(on);
  };

  const reset = () => {
    const doReset = () => {
      s.resetAll();
      router.replace('/onboarding');
    };
    if (Platform.OS === 'web') doReset();
    else
      Alert.alert('Alles zurücksetzen?', 'Favoriten, Antworten und Verlauf werden gelöscht.', [
        { text: 'Abbrechen', style: 'cancel' },
        { text: 'Zurücksetzen', style: 'destructive', onPress: doReset },
      ]);
  };

  return (
    <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: space.xxl }}>
      <Card style={{ gap: space.md }}>
        <AppText variant="heading">Tägliche Erinnerung</AppText>
        <View style={styles.row}>
          <AppText>Benachrichtigung</AppText>
          <Switch
            value={s.notificationsEnabled}
            onValueChange={toggleNotifications}
            trackColor={{ true: colors.accent, false: colors.border }}
            accessibilityLabel="Tägliche Benachrichtigung"
          />
        </View>
        <Pressable onPress={() => setZeitOffen((o) => !o)} style={styles.row} accessibilityRole="button">
          <AppText>Uhrzeit</AppText>
          <Text style={{ fontFamily: fonts.sansBold, color: colors.accent, fontSize: 16 }}>{formatUhrzeit(p.uhrzeit)} Uhr</Text>
        </Pressable>
        {zeitOffen ? <TimePicker value={p.uhrzeit} onChange={(uhrzeit) => s.setProfil({ ...p, uhrzeit })} /> : null}
      </Card>

      <Card style={{ gap: space.sm }}>
        <AppText variant="heading">Deine Antworten</AppText>
        <Row label="Stimmung" value={STIMMUNGEN.find((x) => x.id === p.stimmung)?.label ?? '–'} />
        <Row label="Themen" value={p.themen.join(', ') || '–'} />
        <Row label="Ich suche" value={p.suche.join(', ') || '–'} />
        <Row label="Bibelkenntnis" value={KENNTNIS_OPTIONEN.find((x) => x.id === p.kenntnis)?.label ?? '–'} />
        <Row label="Testament" value={TESTAMENT_OPTIONEN.find((x) => x.id === p.testament)?.label ?? '–'} />
        <Pressable
          onPress={() => router.push({ pathname: '/onboarding', params: { edit: '1' } })}
          style={({ pressed }) => [styles.link, { opacity: pressed ? 0.6 : 1 }]}
          accessibilityRole="button">
          <Text style={{ fontFamily: fonts.sansBold, color: colors.accent, fontSize: 15 }}>Fragen erneut beantworten</Text>
        </Pressable>
      </Card>

      <Card style={{ gap: space.sm }}>
        <AppText variant="heading">Über die App</AppText>
        <AppText variant="caption" muted>
          Bibeltext: {UEBERSETZUNG} (gemeinfrei), Quelle: Zefania XML. Alle Daten bleiben auf deinem Gerät, es gibt keinen Server.
        </AppText>
        <Pressable onPress={reset} style={styles.link} accessibilityRole="button">
          <Text style={{ fontFamily: fonts.sansMedium, color: colors.heart, fontSize: 15 }}>Alles zurücksetzen</Text>
        </Pressable>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.lg, minHeight: 36 },
  link: { paddingTop: space.sm },
});
