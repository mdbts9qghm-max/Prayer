const scheduled: any[] = [];
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ granted: true, canAskAgain: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => { scheduled.length = 0; }),
  setNotificationChannelAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(async (req: any) => { scheduled.push(req); return String(scheduled.length); }),
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
}));

import { formatRef, parseKey } from '@/lib/bible';
import { dropFutureDays, PLAN_TAGE, scheduleDailyNotifications } from '@/lib/notifications';
import { DEFAULT_PROFIL } from '@/lib/profile';
import { addDays, dateKey } from '@/lib/recommend';

describe('Tagesvers-Benachrichtigungen', () => {
  beforeEach(() => jest.useFakeTimers().setSystemTime(new Date(2026, 11, 4, 6, 0, 0)));
  afterEach(() => jest.useRealTimers());

  const profil = { ...DEFAULT_PROFIL, themen: ['Mut' as const], uhrzeit: { h: 7, m: 30 } };

  it('plant 14 Tage zur gewählten Uhrzeit, Inhalt = Tagesvers im Verlauf', async () => {
    const verlauf = await scheduleDailyNotifications(profil, [], {}, true);
    expect(scheduled).toHaveLength(PLAN_TAGE);
    const heute = dateKey(new Date());
    scheduled.forEach((req, i) => {
      const tag = addDays(heute, i);
      const d: Date = req.trigger.date;
      expect([d.getHours(), d.getMinutes()]).toEqual([7, 30]);
      expect(dateKey(d)).toBe(tag);
      expect(req.content.data.verseKey).toBe(verlauf[tag]);
      expect(req.content.title).toBe(`Dein Tagesvers · ${formatRef(parseKey(verlauf[tag]))}`);
    });
  });

  it('überspringt heute, wenn die Uhrzeit schon vorbei ist', async () => {
    jest.setSystemTime(new Date(2026, 11, 4, 9, 0, 0));
    await scheduleDailyNotifications(profil, [], {}, true);
    expect(scheduled).toHaveLength(PLAN_TAGE - 1);
  });

  it('plant nichts, wenn ausgeschaltet', async () => {
    await scheduleDailyNotifications(profil, [], {}, false);
    expect(scheduled).toHaveLength(0);
  });

  it('bereits festgelegte Tage bleiben erhalten; dropFutureDays behält heute', async () => {
    const heute = dateKey(new Date());
    const v = await scheduleDailyNotifications(profil, [], { [heute]: 'joh.3.16' }, true);
    expect(v[heute]).toBe('joh.3.16');
    expect(scheduled[0].content.data.verseKey).toBe('joh.3.16');
    const gekuerzt = dropFutureDays(v);
    expect(Object.keys(gekuerzt)).toEqual([heute]);
  });
});
