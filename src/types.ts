export type Testament = 'AT' | 'NT';

/** Einheitliches Versformat (wie in data/luther1912.json gespeichert). */
export interface Vers {
  buch: string;
  buchKurz: string;
  testament: Testament;
  kapitel: number;
  vers: number;
  text: string;
}

export interface BuchMeta {
  id: string;
  name: string;
  kurz: string;
  testament: Testament;
  /** Anzahl Verse je Kapitel (Index 0 = Kapitel 1) */
  versZahlen: number[];
}

/** Stellenangabe – vers optional (ganzes Kapitel), versBis optional (Bereich). */
export interface StellenRef {
  buchId: string;
  kapitel: number;
  vers?: number;
  versBis?: number;
}

export const THEMEN = [
  'Trost',
  'Mut',
  'Angst',
  'Dankbarkeit',
  'Vergebung',
  'Familie',
  'Arbeit',
  'Weisheit',
  'Hoffnung',
  'Liebe',
  'Gebet',
  'Frieden',
  'Glaube',
  'Orientierung',
  'Lobpreis',
  'Kraft',
  'Geduld',
] as const;
export type Thema = (typeof THEMEN)[number];

export interface KuratierterVers {
  /** Stellenschlüssel, z. B. "joh.3.16" */
  key: string;
  themen: Thema[];
}
