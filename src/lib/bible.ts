import { BOOK_DEFS } from '@/data/books';
import type { BuchMeta, StellenRef, Testament, Vers } from '@/types';

interface BibleData {
  uebersetzung: string;
  books: BuchMeta[];
  text: string[][][];
}

let data: BibleData | null = null;
let bookIndex: Map<string, number> | null = null;

/** Lädt die (große) Bibeldatei erst beim ersten Zugriff. */
function db(): BibleData {
  if (!data) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    data = require('@/data/bible.json') as BibleData;
    bookIndex = new Map(data.books.map((b, i) => [b.id, i]));
  }
  return data;
}

export const UEBERSETZUNG = 'Luther 1912';

export function getBooks(testament?: Testament): BuchMeta[] {
  const all = db().books;
  return testament ? all.filter((b) => b.testament === testament) : all;
}

export function getBook(id: string): BuchMeta | undefined {
  db();
  const i = bookIndex!.get(id);
  return i === undefined ? undefined : data!.books[i];
}

/** Buchname ohne die Bibeldatei zu laden (für schnelle Anzeige). */
export function bookName(id: string): string {
  return BOOK_DEFS.find((b) => b.id === id)?.name ?? id;
}

function toVers(bi: number, kapitel: number, vers: number): Vers {
  const b = data!.books[bi];
  return { buch: b.name, buchKurz: b.kurz, testament: b.testament, kapitel, vers, text: data!.text[bi][kapitel - 1][vers - 1] };
}

export function getChapter(buchId: string, kapitel: number): Vers[] {
  db();
  const bi = bookIndex!.get(buchId);
  if (bi === undefined) return [];
  const ch = data!.text[bi][kapitel - 1];
  if (!ch) return [];
  return ch.map((_, i) => toVers(bi, kapitel, i + 1));
}

export function getVerse(buchId: string, kapitel: number, vers: number): Vers | undefined {
  db();
  const bi = bookIndex!.get(buchId);
  if (bi === undefined) return undefined;
  const t = data!.text[bi][kapitel - 1]?.[vers - 1];
  return t === undefined ? undefined : toVers(bi, kapitel, vers);
}

/** Text einer Stelle; bei Versbereichen werden die Verse verbunden. */
export function getRefText(ref: StellenRef): string | undefined {
  if (!ref.vers) return undefined;
  const bis = ref.versBis ?? ref.vers;
  const parts: string[] = [];
  for (let v = ref.vers; v <= bis; v++) {
    const vers = getVerse(ref.buchId, ref.kapitel, v);
    if (!vers) return undefined;
    parts.push(vers.text);
  }
  return parts.join(' ');
}

export function refExists(ref: StellenRef): boolean {
  const b = getBook(ref.buchId);
  if (!b) return false;
  const n = b.versZahlen[ref.kapitel - 1];
  if (!n) return false;
  if (ref.vers === undefined) return true;
  const bis = ref.versBis ?? ref.vers;
  return ref.vers >= 1 && bis >= ref.vers && bis <= n;
}

// ---------- Schlüssel "joh.3.16" bzw. "roem.8.28-30" ----------

export function refKey(ref: StellenRef): string {
  let k = `${ref.buchId}.${ref.kapitel}`;
  if (ref.vers) k += `.${ref.vers}`;
  if (ref.vers && ref.versBis && ref.versBis !== ref.vers) k += `-${ref.versBis}`;
  return k;
}

export function parseKey(key: string): StellenRef {
  const [buchId, k, v] = key.split('.');
  const ref: StellenRef = { buchId, kapitel: Number(k) };
  if (v) {
    const [a, b] = v.split('-').map(Number);
    ref.vers = a;
    if (b) ref.versBis = b;
  }
  return ref;
}

/** „Psalm 23,1“, „Römer 8,28–30“, „1. Mose 1“ */
export function formatRef(ref: StellenRef, kurz = false): string {
  const def = BOOK_DEFS.find((b) => b.id === ref.buchId);
  const name = def ? (kurz ? def.kurz : def.name) : ref.buchId;
  let s = `${name} ${ref.kapitel}`;
  if (ref.vers) s += `,${ref.vers}`;
  if (ref.vers && ref.versBis && ref.versBis !== ref.vers) s += `–${ref.versBis}`;
  return s;
}

// ---------- Volltextsuche ----------

/** Vereinheitlicht Groß/Klein, Umlaute und ß, damit „dass“ auch „daß“ findet. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

let searchIndex: { bi: number; k: number; v: number; norm: string }[] | null = null;

function getSearchIndex() {
  if (!searchIndex) {
    const d = db();
    searchIndex = [];
    d.text.forEach((book, bi) =>
      book.forEach((ch, ki) => ch.forEach((t, vi) => searchIndex!.push({ bi, k: ki + 1, v: vi + 1, norm: ' ' + normalize(t) + ' ' }))),
    );
  }
  return searchIndex;
}

export interface SuchOptionen {
  testament?: Testament;
  limit?: number;
}

export interface SuchErgebnis {
  verse: (Vers & { buchId: string })[];
  gesamt: number;
}

/** Alle Wörter der Suchanfrage müssen im Vers vorkommen (Teilwort-Treffer erlaubt). */
export function searchText(query: string, opts: SuchOptionen = {}): SuchErgebnis {
  const words = normalize(query).split(' ').filter((w) => w.length > 0);
  if (words.length === 0) return { verse: [], gesamt: 0 };
  const limit = opts.limit ?? 200;
  const idx = getSearchIndex();
  const d = db();
  const verse: SuchErgebnis['verse'] = [];
  let gesamt = 0;
  for (const e of idx) {
    if (opts.testament && d.books[e.bi].testament !== opts.testament) continue;
    if (words.every((w) => e.norm.includes(w))) {
      gesamt++;
      if (verse.length < limit) verse.push({ ...toVers(e.bi, e.k, e.v), buchId: d.books[e.bi].id });
    }
  }
  return { verse, gesamt };
}
