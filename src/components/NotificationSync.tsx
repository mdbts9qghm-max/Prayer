import { useEffect, useRef } from 'react';
import { AppState as RNAppState } from 'react-native';

import { scheduleDailyNotifications } from '@/lib/notifications';
import { useAppState } from '@/store/AppState';

/**
 * Hält die geplanten Tagesvers-Benachrichtigungen aktuell:
 * beim Start, bei Änderungen von Profil/Uhrzeit/Schalter und beim Zurückkehren in die App.
 */
export function NotificationSync() {
  const s = useAppState();
  const latest = useRef(s);
  latest.current = s;

  const sig = `${s.onboardingDone}|${s.notificationsEnabled}|${JSON.stringify(s.profil)}`;

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const cur = latest.current;
      if (!cur.onboardingDone) return;
      try {
        const neu = await scheduleDailyNotifications(cur.profil, cur.favoritenKeys, cur.verlauf, cur.notificationsEnabled);
        if (!cancelled && Object.keys(neu).length !== Object.keys(cur.verlauf).length) cur.setVerlauf(neu);
      } catch (e) {
        console.warn('Benachrichtigungen konnten nicht geplant werden', e);
      }
    };
    run();
    const sub = RNAppState.addEventListener('change', (st) => {
      if (st === 'active') run();
    });
    return () => {
      cancelled = true;
      sub.remove();
    };
  }, [sig]);

  return null;
}
