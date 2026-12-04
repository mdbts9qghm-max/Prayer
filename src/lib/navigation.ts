import { router } from 'expo-router';

import type { StellenRef } from '@/types';

/**
 * Zentrale Verlinkung: öffnet im Bibel-Tab das Kapitel, scrollt zum Vers und hebt ihn hervor.
 * Route: /bibel/[buch]/[kapitel]?vers=X
 * Der Parameter `h` (Zeitstempel) sorgt dafür, dass die Hervorhebung auch beim erneuten
 * Öffnen derselben Stelle wieder ausgelöst wird.
 */
export function openVerse(ref: StellenRef) {
  router.navigate({
    pathname: '/bibel/[buch]/[kapitel]',
    params: {
      buch: ref.buchId,
      kapitel: String(ref.kapitel),
      ...(ref.vers ? { vers: String(ref.vers), h: String(Date.now()) } : {}),
      ...(ref.vers && ref.versBis ? { bis: String(ref.versBis) } : {}),
    },
  }, { withAnchor: true }); // Bücherübersicht liegt darunter → „Zurück“ funktioniert
}

export function verseHref(ref: StellenRef): string {
  const q = ref.vers ? `?vers=${ref.vers}${ref.versBis ? `&bis=${ref.versBis}` : ''}` : '';
  return `/bibel/${ref.buchId}/${ref.kapitel}${q}`;
}
