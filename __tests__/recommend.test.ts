import { KURATIERTE_VERSE } from '@/data/curatedVerses';
import { getRefText, parseKey, refExists } from '@/lib/bible';
import { DEFAULT_PROFIL, type Profil } from '@/lib/profile';
import {
  addDays,
  computeWeights,
  createFeed,
  KEINE_WIEDERHOLUNG_TAGE,
  pickDailyVerse,
  planDailyVerses,
  themenOf,
} from '@/lib/recommend';
import { THEMEN } from '@/types';

describe('Kuratierte Verse', () => {
  it('300–500 Einträge, keine Duplikate', () => {
    expect(KURATIERTE_VERSE.length).toBeGreaterThanOrEqual(300);
    expect(KURATIERTE_VERSE.length).toBeLessThanOrEqual(500);
    expect(new Set(KURATIERTE_VERSE.map((v) => v.key)).size).toBe(KURATIERTE_VERSE.length);
  });

  it('jede Stelle existiert in der Bibeldatei und hat Text', () => {
    const fehlend = KURATIERTE_VERSE.filter((v) => !refExists(parseKey(v.key)) || !getRefText(parseKey(v.key)));
    expect(fehlend.map((v) => v.key)).toEqual([]);
  });

  it('nur gültige Themen, jedes Thema mind. 15×', () => {
    for (const v of KURATIERTE_VERSE) for (const t of v.themen) expect(THEMEN).toContain(t);
    for (const t of THEMEN) expect(KURATIERTE_VERSE.filter((v) => v.themen.includes(t)).length).toBeGreaterThanOrEqual(15);
  });
});

const profil: Profil = { ...DEFAULT_PROFIL, themen: ['Trost', 'Hoffnung'], stimmung: 'traurig', suche: ['Ermutigung'] };

describe('Gewichtung', () => {
  it('gewählte Themen und Stimmung erhöhen das Gewicht', () => {
    const w = computeWeights(profil);
    expect(w.Trost).toBeGreaterThan(w.Arbeit);
    expect(w.Hoffnung).toBeGreaterThan(w.Familie);
  });
  it('Favoriten erhöhen ähnliche Themen (gedeckelt)', () => {
    const base = computeWeights(DEFAULT_PROFIL);
    const famFavs = KURATIERTE_VERSE.filter((v) => v.themen.includes('Familie')).map((v) => v.key);
    const w = computeWeights(DEFAULT_PROFIL, famFavs);
    expect(w.Familie).toBe(base.Familie + 3);
  });
});

describe('Tagesvers', () => {
  it('ist deterministisch pro Datum', () => {
    expect(pickDailyVerse('2026-12-04', profil, [], {})).toBe(pickDailyVerse('2026-12-04', profil, [], {}));
  });
  it('bleibt stabil, wenn schon im Verlauf', () => {
    expect(pickDailyVerse('2026-12-04', profil, [], { '2026-12-04': 'joh.3.16' })).toBe('joh.3.16');
  });
  it('keine Wiederholung innerhalb von 30 Tagen (über 1 Jahr geprüft)', () => {
    const verlauf = planDailyVerses('2026-01-01', 365, profil, [], {});
    const tage = Object.keys(verlauf).sort();
    for (let i = 0; i < tage.length; i++) {
      for (let j = 1; j <= KEINE_WIEDERHOLUNG_TAGE && i + j < tage.length; j++) {
        expect(verlauf[tage[i + j]]).not.toBe(verlauf[tage[i]]);
      }
    }
  });
  it('passt zu den Themen (Mehrheit der Tage trifft ein gewähltes Thema)', () => {
    const verlauf = planDailyVerses('2026-01-01', 120, profil, [], {});
    const treffer = Object.values(verlauf).filter((k) => themenOf(k).some((t) => ['Trost', 'Hoffnung', 'Mut', 'Kraft'].includes(t)));
    expect(treffer.length / 120).toBeGreaterThan(0.5);
  });
  it('respektiert die Testament-Wahl', () => {
    const nt = planDailyVerses('2026-01-01', 60, { ...profil, testament: 'NT' }, [], {});
    const atBuecher = ['1mo', 'ps', 'jes', 'spr', 'jer'];
    expect(Object.values(nt).some((k) => atBuecher.includes(k.split('.')[0]))).toBe(false);
  });
  it('addDays rechnet über Monats- und Jahresgrenzen', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});

describe('Feed', () => {
  it('liefert endlos neue Karten ohne kurzfristige Wiederholung', () => {
    const feed = createFeed(profil, [], 42);
    const a = feed.next(60);
    expect(new Set(a).size).toBe(60);
    const b = feed.next(500);
    expect(b).toHaveLength(500);
  });
  it('ist themengewichtet', () => {
    const keys = createFeed(profil, [], 7).next(300);
    const trost = keys.filter((k) => themenOf(k).includes('Trost')).length;
    const arbeit = keys.filter((k) => themenOf(k).includes('Arbeit')).length;
    expect(trost).toBeGreaterThan(arbeit * 2);
  });
});
