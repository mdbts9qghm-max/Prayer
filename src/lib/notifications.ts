import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { formatRef, getRefText, parseKey } from './bible';
import type { Profil } from './profile';
import { addDays, dateKey, planDailyVerses, type TagesversVerlauf } from './recommend';

/** Wie viele Tage im Voraus geplant wird (iOS erlaubt max. 64 geplante Mitteilungen). */
export const PLAN_TAGE = 14;
const CHANNEL = 'tagesvers';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function ensurePermission(ask = true): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!ask || !current.canAskAgain) return false;
  const res = await Notifications.requestPermissionsAsync();
  return res.granted;
}

/**
 * Plant die Tagesvers-Benachrichtigungen der nächsten 14 Tage neu.
 * Jede Mitteilung enthält bereits den Vers des jeweiligen Tages; die Auswahl wird in den
 * Verlauf geschrieben, damit Benachrichtigung und Tagesvers-Tab garantiert übereinstimmen.
 * Gibt den (ggf. ergänzten) Verlauf zurück.
 */
export async function scheduleDailyNotifications(
  profil: Profil,
  favoritenKeys: string[],
  verlauf: TagesversVerlauf,
  enabled: boolean,
): Promise<TagesversVerlauf> {
  const heute = dateKey(new Date());
  const neu = planDailyVerses(heute, PLAN_TAGE, profil, favoritenKeys, verlauf);
  if (Platform.OS === 'web') return neu;

  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!enabled || !(await ensurePermission(false))) return neu;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Tagesvers',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const jetzt = Date.now();
  for (let i = 0; i < PLAN_TAGE; i++) {
    const tag = addDays(heute, i);
    const [y, m, d] = tag.split('-').map(Number);
    const when = new Date(y, m - 1, d, profil.uhrzeit.h, profil.uhrzeit.m, 0);
    if (when.getTime() <= jetzt + 30_000) continue;
    const key = neu[tag];
    const ref = parseKey(key);
    const text = getRefText(ref) ?? '';
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Dein Tagesvers · ${formatRef(ref)}`,
        body: text.length > 180 ? text.slice(0, 177) + '…' : text,
        data: { verseKey: key, datum: tag },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: CHANNEL },
    });
  }
  return neu;
}

/** Entfernt geplante Tage ab morgen (z. B. nach Profiländerung), heute bleibt stabil. */
export function dropFutureDays(verlauf: TagesversVerlauf): TagesversVerlauf {
  const heute = dateKey(new Date());
  return Object.fromEntries(Object.entries(verlauf).filter(([d]) => d <= heute));
}
