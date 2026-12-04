import { BOOK_DEFS } from '@/data/books';
import type { StellenRef } from '@/types';
import { getBook } from './bible';

const clean = (s: string) =>
  s
    .toLowerCase()
    .replace(/[.\s]/g, '')
    .replace(/ae/g, 'ä')
    .replace(/oe/g, 'ö')
    .replace(/ue/g, 'ü');

let lookup: Map<string, string> | null = null;
function getLookup() {
  if (!lookup) {
    lookup = new Map();
    for (const b of BOOK_DEFS) {
      for (const n of [b.id, b.kurz, b.name, ...b.aliase]) lookup.set(clean(n), b.id);
    }
  }
  return lookup;
}

/** Findet die Buch-ID zu einer Eingabe wie „1. Mose“, „1Mo“, „Joh“, „Römer“, „Psa“. */
export function findBookId(input: string): string | undefined {
  const key = clean(input);
  if (!key) return undefined;
  const exact = getLookup().get(key);
  if (exact) return exact;
  // Präfix-Treffer auf Namen/Aliasse (z. B. „Offenb“, „Matth“) – erster in kanonischer Reihenfolge
  for (const b of BOOK_DEFS) {
    if ([b.name, ...b.aliase].some((n) => clean(n).startsWith(key))) return b.id;
  }
  return undefined;
}

const REF_RE =
  /^\s*((?:[1-3]\s*\.?\s*)?[a-zäöüß]+(?:\s+[a-zäöüß]+)?)\.?\s*(?:(\d{1,3})(?:\s*[,:]\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?)?)?\s*$/i;

/**
 * Parst Stellenangaben wie „Joh 3,16“, „1. Mose 1“, „Ps 23“, „Römer 8,28-30“, „Joh 3:16“.
 * Gibt `null` zurück, wenn die Eingabe keine gültige Stelle ist.
 * Nur ein Buchname („Psalm“) ergibt Kapitel 1 mit `nurBuch: true`.
 */
export function parseReference(input: string): (StellenRef & { nurBuch?: boolean }) | null {
  const m = REF_RE.exec(input.trim());
  if (!m) return null;
  const buchId = findBookId(m[1]);
  if (!buchId) return null;
  const book = getBook(buchId);
  if (!book) return null;

  if (!m[2]) return { buchId, kapitel: 1, nurBuch: true };
  const kapitel = Number(m[2]);
  if (kapitel < 1 || kapitel > book.versZahlen.length) return null;
  const ref: StellenRef = { buchId, kapitel };
  if (m[3]) {
    const vers = Number(m[3]);
    const max = book.versZahlen[kapitel - 1];
    if (vers < 1 || vers > max) return null;
    ref.vers = vers;
    if (m[4]) {
      const bis = Number(m[4]);
      if (bis > vers && bis <= max) ref.versBis = bis;
    }
  }
  return ref;
}
