// Hilfsskript: listet alle kuratierten Verse mit Text (zur manuellen Kontrolle)
import { KURATIERTE_VERSE } from '../src/data/curatedVerses';
import { formatRef, getRefText, parseKey } from '../src/lib/bible';
console.log('Anzahl:', KURATIERTE_VERSE.length);
for (const k of KURATIERTE_VERSE) {
  const r = parseKey(k.key);
  console.log(`${formatRef(r, true)} | ${(getRefText(r) ?? '!!! FEHLT').slice(0, 75)}`);
}
