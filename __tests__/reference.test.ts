import { formatRef, getChapter, getRefText, getVerse, parseKey, refKey, searchText } from '@/lib/bible';
import { findBookId, parseReference } from '@/lib/reference';

describe('Stellen-Parser', () => {
  const cases: [string, object | null][] = [
    ['Joh 3,16', { buchId: 'joh', kapitel: 3, vers: 16 }],
    ['Joh 3:16', { buchId: 'joh', kapitel: 3, vers: 16 }],
    ['johannes 3, 16', { buchId: 'joh', kapitel: 3, vers: 16 }],
    ['1. Mose 1', { buchId: '1mo', kapitel: 1 }],
    ['1.Mose 1,1', { buchId: '1mo', kapitel: 1, vers: 1 }],
    ['1Mo 1,1', { buchId: '1mo', kapitel: 1, vers: 1 }],
    ['1 Mo 1', { buchId: '1mo', kapitel: 1 }],
    ['Ps 23', { buchId: 'ps', kapitel: 23 }],
    ['Psalm 23,1', { buchId: 'ps', kapitel: 23, vers: 1 }],
    ['Römer 8,28-30', { buchId: 'roem', kapitel: 8, vers: 28, versBis: 30 }],
    ['Roemer 8,28–30', { buchId: 'roem', kapitel: 8, vers: 28, versBis: 30 }],
    ['1. Kor 13,4', { buchId: '1kor', kapitel: 13, vers: 4 }],
    ['1 Joh 4,8', { buchId: '1joh', kapitel: 4, vers: 8 }],
    ['Offb 21,4', { buchId: 'offb', kapitel: 21, vers: 4 }],
    ['1. Könige 19', { buchId: '1koe', kapitel: 19 }],
    ['Hohelied 8,7', { buchId: 'hl', kapitel: 8, vers: 7 }],
    ['Matth 5,9', { buchId: 'mt', kapitel: 5, vers: 9 }],
    ['Ps 151', null],
    ['Joh 3,99', null],
    ['Liebe', null],
    ['', null],
  ];
  it.each(cases)('%s', (input, expected) => {
    const r = parseReference(input);
    if (expected === null) expect(r).toBeNull();
    else expect(r).toMatchObject(expected);
  });

  it('nur Buchname → Kapitel 1', () => {
    expect(parseReference('Psalm')).toMatchObject({ buchId: 'ps', kapitel: 1, nurBuch: true });
  });

  it('findBookId mit Umlaut-Varianten', () => {
    expect(findBookId('Hebraeer')).toBe('hebr');
    expect(findBookId('Sprüche')).toBe('spr');
    expect(findBookId('Joel')).toBe('joel');
    expect(findBookId('Offenb')).toBe('offb');
  });
});

describe('Bibel-API', () => {
  it('formatiert Stellen', () => {
    expect(formatRef({ buchId: 'ps', kapitel: 23, vers: 1 })).toBe('Psalm 23,1');
    expect(formatRef({ buchId: 'roem', kapitel: 8, vers: 28, versBis: 30 })).toBe('Römer 8,28–30');
    expect(formatRef({ buchId: '1mo', kapitel: 1 })).toBe('1. Mose 1');
  });

  it('Schlüssel hin und zurück', () => {
    const r = { buchId: 'roem', kapitel: 8, vers: 28, versBis: 30 };
    expect(refKey(r)).toBe('roem.8.28-30');
    expect(parseKey('roem.8.28-30')).toEqual(r);
    expect(parseKey('joh.3.16')).toEqual({ buchId: 'joh', kapitel: 3, vers: 16 });
  });

  it('liefert Verse im einheitlichen Format', () => {
    expect(getVerse('joh', 3, 16)).toMatchObject({ buch: 'Johannes', buchKurz: 'Joh', testament: 'NT', kapitel: 3, vers: 16 });
    expect(getChapter('ps', 23)).toHaveLength(6);
    expect(getRefText({ buchId: 'roem', kapitel: 8, vers: 38, versBis: 39 })).toContain('Liebe Gottes');
  });

  it('Stichwortsuche findet „daß“ auch mit „dass“ und kombiniert Wörter', () => {
    const r = searchText('Welt geliebt dass');
    expect(r.verse.some((v) => v.buchId === 'joh' && v.kapitel === 3 && v.vers === 16)).toBe(true);
    expect(searchText('Hirte', { testament: 'NT' }).verse.every((v) => v.testament === 'NT')).toBe(true);
    expect(searchText('   ').gesamt).toBe(0);
  });
});
