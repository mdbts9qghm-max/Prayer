/**
 * Prüft die kanonische Bibeldatei data/luther1912.json.
 * Aufruf: npx tsx scripts/verify-bible.ts   (wird auch von Jest genutzt)
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Vers } from '../src/types';

export interface PruefErgebnis {
  ok: boolean;
  fehler: string[];
  info: Record<string, unknown>;
}

const STICHPROBEN: { buch: string; kapitel: number; vers: number; enthaelt: string }[] = [
  { buch: 'Johannes', kapitel: 3, vers: 16, enthaelt: 'Also hat Gott die Welt geliebt' },
  { buch: 'Psalm', kapitel: 23, vers: 1, enthaelt: 'Der HERR ist mein Hirte' },
  { buch: '1. Mose', kapitel: 1, vers: 1, enthaelt: 'Am Anfang schuf Gott Himmel und Erde' },
];

export function verifyBible(verse: Vers[]): PruefErgebnis {
  const fehler: string[] = [];
  const buecher = new Map<string, Vers['testament']>();
  for (const v of verse) {
    if (!buecher.has(v.buch)) buecher.set(v.buch, v.testament);
    if (!v.text || v.text.length < 2) fehler.push(`Leerer Vers: ${v.buch} ${v.kapitel},${v.vers}`);
  }
  const at = [...buecher.values()].filter((t) => t === 'AT').length;
  const nt = [...buecher.values()].filter((t) => t === 'NT').length;
  if (buecher.size !== 66) fehler.push(`Erwartet 66 Bücher, gefunden ${buecher.size}`);
  if (at !== 39) fehler.push(`Erwartet 39 AT-Bücher, gefunden ${at}`);
  if (nt !== 27) fehler.push(`Erwartet 27 NT-Bücher, gefunden ${nt}`);

  const kapitel = new Set(verse.map((v) => `${v.buch}|${v.kapitel}`)).size;
  if (kapitel !== 1189) fehler.push(`Erwartet 1189 Kapitel, gefunden ${kapitel}`);

  const proben: Record<string, string> = {};
  for (const p of STICHPROBEN) {
    const v = verse.find((x) => x.buch === p.buch && x.kapitel === p.kapitel && x.vers === p.vers);
    const label = `${p.buch} ${p.kapitel},${p.vers}`;
    if (!v) fehler.push(`Stichprobe fehlt: ${label}`);
    else if (!v.text.includes(p.enthaelt)) fehler.push(`Stichprobe falsch: ${label} → „${v.text}“`);
    else proben[label] = v.text;
  }
  return { ok: fehler.length === 0, fehler, info: { buecher: buecher.size, at, nt, kapitel, verse: verse.length, proben } };
}

export function loadCanonical(): Vers[] {
  return JSON.parse(readFileSync(resolve(__dirname, '../data/luther1912.json'), 'utf8'));
}

if (require.main === module) {
  const r = verifyBible(loadCanonical());
  console.log(JSON.stringify(r.info, null, 2));
  if (!r.ok) {
    console.error('FEHLER:\n' + r.fehler.join('\n'));
    process.exit(1);
  }
  console.log('✔ Bibeldatei geprüft – alles in Ordnung.');
}
