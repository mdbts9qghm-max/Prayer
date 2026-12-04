/**
 * Konvertiert die Zefania-XML „Luther 1912“ in
 *  1. data/luther1912.json      – kanonisches Format: { buch, buchKurz, testament, kapitel, vers, text }[]
 *  2. src/data/bible.json       – kompaktes App-Format: { books: BuchMeta[], text: string[][][] }
 *
 * Aufruf: npx tsx scripts/import-bible.ts <pfad/zur/luther1912.xml>
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { BOOK_DEFS } from '../src/data/books';
import type { BuchMeta, Vers } from '../src/types';

const src = process.argv[2];
if (!src) {
  console.error('Bitte Pfad zur Zefania-XML angeben.');
  process.exit(1);
}

const xml = readFileSync(src, 'utf8');

const decode = (s: string) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');

function cleanVerse(raw: string): string {
  return decode(
    raw
      // redaktionelle Worterklärungen (<DIV><NOTE>…</NOTE></DIV>) entfernen – nicht Teil des Bibeltextes
      .replace(/<DIV>\s*<NOTE[^>]*>[\s\S]*?<\/NOTE>\s*<\/DIV>/g, '')
      .replace(/<[^>]+>/g, ''),
  )
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

const canonical: Vers[] = [];
const books: BuchMeta[] = [];
const text: string[][][] = [];

const bookRe = /<BIBLEBOOK[^>]*bnumber="(\d+)"[^>]*>([\s\S]*?)<\/BIBLEBOOK>/g;
const chapRe = /<CHAPTER[^>]*cnumber="(\d+)"[^>]*>([\s\S]*?)<\/CHAPTER>/g;
const versRe = /<VERS[^>]*vnumber="(\d+)"[^>]*>([\s\S]*?)<\/VERS>/g;

for (const bm of xml.matchAll(bookRe)) {
  const nr = Number(bm[1]);
  const def = BOOK_DEFS[nr - 1];
  if (!def) throw new Error(`Unbekannte Buchnummer ${nr}`);
  const chapters: string[][] = [];
  for (const cm of bm[2].matchAll(chapRe)) {
    const cnr = Number(cm[1]);
    if (cnr !== chapters.length + 1) throw new Error(`${def.name}: Kapitel ${cnr} außer der Reihe`);
    const verses: string[] = [];
    for (const vm of cm[2].matchAll(versRe)) {
      const vnr = Number(vm[1]);
      if (vnr !== verses.length + 1) throw new Error(`${def.name} ${cnr}: Vers ${vnr} außer der Reihe`);
      const t = cleanVerse(vm[2]);
      verses.push(t);
      canonical.push({ buch: def.name, buchKurz: def.kurz, testament: def.testament, kapitel: cnr, vers: vnr, text: t });
    }
    chapters.push(verses);
  }
  books.push({ id: def.id, name: def.name, kurz: def.kurz, testament: def.testament, versZahlen: chapters.map((c) => c.length) });
  text.push(chapters);
}

const root = resolve(__dirname, '..');
const out1 = resolve(root, 'data/luther1912.json');
const out2 = resolve(root, 'src/data/bible.json');
mkdirSync(dirname(out1), { recursive: true });
writeFileSync(out1, JSON.stringify(canonical));
writeFileSync(out2, JSON.stringify({ uebersetzung: 'Luther 1912', books, text }));
console.log(`${books.length} Bücher, ${canonical.length} Verse → ${out1}, ${out2}`);
