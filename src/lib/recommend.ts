import { BOOK_DEFS } from '@/data/books';
import { KURATIERTE_VERSE } from '@/data/curatedVerses';
import { THEMEN, type KuratierterVers, type Thema } from '@/types';
import { type Profil, STIMMUNG_THEMEN, SUCHE_THEMEN } from './profile';

// ---------- deterministischer Zufall ----------

/** FNV-1a-Hash eines Strings → 32-Bit-Seed */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32 – kleiner, schneller Seed-Zufallsgenerator (0 ≤ x < 1) */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Gewichtung ----------

export type ThemenGewichte = Record<Thema, number>;

const testamentOf = new Map(BOOK_DEFS.map((b) => [b.id, b.testament]));
const EINSTEIGER_BUECHER = new Set(['ps', 'spr', 'mt', 'mk', 'lk', 'joh', 'roem', 'phil', '1joh', 'jes']);

/**
 * Themengewichte aus Onboarding-Antworten und Favoriten.
 * Basis 1 für jedes Thema; gewählte Themen +3, Stimmung +2, Suche +1,5,
 * jeder Favorit +0,5 je Thema (max. +3 je Thema).
 */
export function computeWeights(profil: Profil, favoritenKeys: string[] = []): ThemenGewichte {
  const w = Object.fromEntries(THEMEN.map((t) => [t, 1])) as ThemenGewichte;
  for (const t of profil.themen) w[t] += 3;
  if (profil.stimmung) for (const t of STIMMUNG_THEMEN[profil.stimmung]) w[t] += 2;
  for (const s of profil.suche) for (const t of SUCHE_THEMEN[s]) w[t] += 1.5;

  const favBonus = Object.fromEntries(THEMEN.map((t) => [t, 0])) as ThemenGewichte;
  const favSet = new Set(favoritenKeys);
  for (const v of KURATIERTE_VERSE) {
    if (!favSet.has(v.key)) continue;
    for (const t of v.themen) favBonus[t] = Math.min(3, favBonus[t] + 0.5);
  }
  for (const t of THEMEN) w[t] += favBonus[t];
  return w;
}

/** Score eines Verses: stärkstes Thema zählt voll, weitere Themen anteilig. */
export function verseScore(v: KuratierterVers, w: ThemenGewichte, profil: Profil): number {
  const ws = v.themen.map((t) => w[t]).sort((a, b) => b - a);
  let s = ws[0] + 0.3 * ws.slice(1).reduce((a, b) => a + b, 0);
  if (profil.kenntnis === 'einsteiger' && EINSTEIGER_BUECHER.has(v.key.split('.')[0])) s *= 1.3;
  return s;
}

export function candidatePool(profil: Profil): KuratierterVers[] {
  if (profil.testament === 'beide') return KURATIERTE_VERSE;
  return KURATIERTE_VERSE.filter((v) => testamentOf.get(v.key.split('.')[0]) === profil.testament);
}

/** Gewichtete Zufallsauswahl; `rand` liefert 0 ≤ x < 1. */
export function weightedPick<T>(items: T[], weight: (t: T) => number, rand: () => number): T {
  const ws = items.map(weight);
  const total = ws.reduce((a, b) => a + b, 0);
  let r = rand() * total;
  for (let i = 0; i < items.length; i++) {
    r -= ws[i];
    if (r < 0) return items[i];
  }
  return items[items.length - 1];
}

// ---------- Tagesvers ----------

export const KEINE_WIEDERHOLUNG_TAGE = 30;

export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(key: string, n: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d + n));
}

/** Verlauf: Datum (YYYY-MM-DD) → Versschlüssel */
export type TagesversVerlauf = Record<string, string>;

/**
 * Wählt den Tagesvers für ein Datum.
 * – Bereits festgelegte Tage bleiben stabil (Verlauf).
 * – Deterministisch: gleicher Tag + gleiches Profil + gleicher Verlauf ⇒ gleicher Vers.
 * – Kein Vers, der in den 30 Tagen davor schon dran war.
 */
export function pickDailyVerse(datum: string, profil: Profil, favoritenKeys: string[], verlauf: TagesversVerlauf): string {
  if (verlauf[datum]) return verlauf[datum];
  const recent = new Set<string>();
  for (let i = 1; i <= KEINE_WIEDERHOLUNG_TAGE; i++) {
    const k = verlauf[addDays(datum, -i)];
    if (k) recent.add(k);
  }
  const pool = candidatePool(profil);
  let kandidaten = pool.filter((v) => !recent.has(v.key));
  if (kandidaten.length === 0) kandidaten = pool;
  const w = computeWeights(profil, favoritenKeys);
  const rand = seededRandom(hashString(`tagesvers|${datum}|${profil.testament}`));
  return weightedPick(kandidaten, (v) => verseScore(v, w, profil), rand).key;
}

/** Legt die Tagesverse von `start` an für `tage` Tage fest (für Benachrichtigungen). */
export function planDailyVerses(
  start: string,
  tage: number,
  profil: Profil,
  favoritenKeys: string[],
  verlauf: TagesversVerlauf,
): TagesversVerlauf {
  const neu = { ...verlauf };
  for (let i = 0; i < tage; i++) {
    const d = addDays(start, i);
    neu[d] = pickDailyVerse(d, profil, favoritenKeys, neu);
  }
  return neu;
}

// ---------- Feed ----------

export interface FeedGenerator {
  next(n: number): string[];
}

/**
 * Endloser Feed: gewichtet nach Themen, ~20 % reiner Zufall für Abwechslung,
 * keine Wiederholung innerhalb der letzten 60 Karten.
 */
export function createFeed(profil: Profil, favoritenKeys: string[], seed = Date.now(), initialRecent: string[] = []): FeedGenerator {
  const rand = seededRandom(seed >>> 0);
  const pool = candidatePool(profil);
  const w = computeWeights(profil, favoritenKeys);
  const memory = Math.min(60, Math.floor(pool.length / 2));
  const recent: string[] = initialRecent.slice(-memory);
  return {
    next(n: number) {
      const out: string[] = [];
      for (let i = 0; i < n; i++) {
        const blocked = new Set(recent);
        const kandidaten = pool.filter((v) => !blocked.has(v.key));
        const pick =
          rand() < 0.2
            ? kandidaten[Math.floor(rand() * kandidaten.length)]
            : weightedPick(kandidaten, (v) => verseScore(v, w, profil) ** 2, rand);
        out.push(pick.key);
        recent.push(pick.key);
        if (recent.length > memory) recent.shift();
      }
      return out;
    },
  };
}

export function themenOf(key: string): Thema[] {
  return KURATIERTE_VERSE.find((v) => v.key === key)?.themen ?? [];
}
