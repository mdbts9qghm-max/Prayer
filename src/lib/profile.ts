import type { Thema } from '@/types';

export type Stimmung = 'dankbar' | 'gestresst' | 'traurig' | 'aengstlich' | 'hoffnungsvoll' | 'einsam' | 'erschoepft' | 'ausgeglichen';
export type Suche = 'Ermutigung' | 'Weisheit' | 'Orientierung' | 'Gebet' | 'Lobpreis';
export type Kenntnis = 'einsteiger' | 'etwas' | 'gut';
export type TestamentWahl = 'AT' | 'NT' | 'beide';

export interface Profil {
  stimmung: Stimmung | null;
  themen: Thema[];
  suche: Suche[];
  kenntnis: Kenntnis;
  testament: TestamentWahl;
  uhrzeit: { h: number; m: number };
}

export const DEFAULT_PROFIL: Profil = {
  stimmung: null,
  themen: [],
  suche: [],
  kenntnis: 'etwas',
  testament: 'beide',
  uhrzeit: { h: 7, m: 30 },
};

export const STIMMUNGEN: { id: Stimmung; label: string; emoji: string }[] = [
  { id: 'dankbar', label: 'Dankbar', emoji: '🙏' },
  { id: 'hoffnungsvoll', label: 'Hoffnungsvoll', emoji: '🌅' },
  { id: 'ausgeglichen', label: 'Ausgeglichen', emoji: '🍃' },
  { id: 'gestresst', label: 'Gestresst', emoji: '😮‍💨' },
  { id: 'traurig', label: 'Traurig', emoji: '🌧️' },
  { id: 'aengstlich', label: 'Ängstlich', emoji: '😟' },
  { id: 'einsam', label: 'Einsam', emoji: '🫂' },
  { id: 'erschoepft', label: 'Erschöpft', emoji: '🔋' },
];

export const SUCHE_OPTIONEN: { id: Suche; label: string }[] = [
  { id: 'Ermutigung', label: 'Ermutigung' },
  { id: 'Weisheit', label: 'Weisheit' },
  { id: 'Orientierung', label: 'Orientierung' },
  { id: 'Gebet', label: 'Gebet' },
  { id: 'Lobpreis', label: 'Lobpreis' },
];

export const KENNTNIS_OPTIONEN: { id: Kenntnis; label: string; hint: string }[] = [
  { id: 'einsteiger', label: 'Einsteiger', hint: 'Ich fange gerade an' },
  { id: 'etwas', label: 'Etwas', hint: 'Ich kenne einige Geschichten' },
  { id: 'gut', label: 'Gut', hint: 'Ich lese regelmäßig' },
];

export const TESTAMENT_OPTIONEN: { id: TestamentWahl; label: string; hint: string }[] = [
  { id: 'beide', label: 'Beides', hint: 'Altes und Neues Testament' },
  { id: 'AT', label: 'Altes Testament', hint: 'Psalmen, Propheten, Weisheit …' },
  { id: 'NT', label: 'Neues Testament', hint: 'Evangelien und Briefe' },
];

/** Welche Themen passen zu welcher Stimmung? */
export const STIMMUNG_THEMEN: Record<Stimmung, Thema[]> = {
  dankbar: ['Dankbarkeit', 'Lobpreis'],
  hoffnungsvoll: ['Hoffnung', 'Glaube'],
  ausgeglichen: ['Frieden', 'Weisheit'],
  gestresst: ['Frieden', 'Kraft', 'Geduld'],
  traurig: ['Trost', 'Hoffnung'],
  aengstlich: ['Angst', 'Mut', 'Frieden'],
  einsam: ['Liebe', 'Trost'],
  erschoepft: ['Kraft', 'Trost'],
};

export const SUCHE_THEMEN: Record<Suche, Thema[]> = {
  Ermutigung: ['Mut', 'Kraft', 'Hoffnung'],
  Weisheit: ['Weisheit'],
  Orientierung: ['Orientierung', 'Weisheit'],
  Gebet: ['Gebet'],
  Lobpreis: ['Lobpreis', 'Dankbarkeit'],
};

export function formatUhrzeit(u: { h: number; m: number }): string {
  return `${String(u.h).padStart(2, '0')}:${String(u.m).padStart(2, '0')}`;
}
