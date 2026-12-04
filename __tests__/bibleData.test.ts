import { loadCanonical, verifyBible } from '../scripts/verify-bible';

describe('Bibeldatei Luther 1912', () => {
  it('besteht alle Prüfungen (66 Bücher, AT 39 / NT 27, Stichproben)', () => {
    const r = verifyBible(loadCanonical());
    expect(r.fehler).toEqual([]);
    expect(r.info.buecher).toBe(66);
  });
});
