import type { Testament } from '@/types';

/**
 * Kanonische Bücherliste (Reihenfolge = Zefania-Buchnummer 1–66).
 * `id`   – stabile, URL-taugliche Kennung (wird in Routen und Favoriten gespeichert)
 * `name` – Anzeigename, z. B. „1. Mose“ oder „Psalm“
 * `kurz` – übliche deutsche Abkürzung, z. B. „1Mo“, „Ps“
 * `aliase` – weitere Schreibweisen für die Stellen-Eingabe (klein, ohne Punkte/Leerzeichen)
 */
export interface BookDef {
  id: string;
  name: string;
  kurz: string;
  testament: Testament;
  aliase: string[];
}

export const BOOK_DEFS: BookDef[] = [
  { id: '1mo', name: '1. Mose', kurz: '1Mo', testament: 'AT', aliase: ['1mose', 'genesis', 'gen', '1buchmose'] },
  { id: '2mo', name: '2. Mose', kurz: '2Mo', testament: 'AT', aliase: ['2mose', 'exodus', 'ex', '2buchmose'] },
  { id: '3mo', name: '3. Mose', kurz: '3Mo', testament: 'AT', aliase: ['3mose', 'levitikus', 'lev', '3buchmose'] },
  { id: '4mo', name: '4. Mose', kurz: '4Mo', testament: 'AT', aliase: ['4mose', 'numeri', 'num', '4buchmose'] },
  { id: '5mo', name: '5. Mose', kurz: '5Mo', testament: 'AT', aliase: ['5mose', 'deuteronomium', 'dtn', '5buchmose'] },
  { id: 'jos', name: 'Josua', kurz: 'Jos', testament: 'AT', aliase: ['josua'] },
  { id: 'ri', name: 'Richter', kurz: 'Ri', testament: 'AT', aliase: ['richter', 'ric'] },
  { id: 'rut', name: 'Rut', kurz: 'Rut', testament: 'AT', aliase: ['ruth', 'rt'] },
  { id: '1sam', name: '1. Samuel', kurz: '1Sam', testament: 'AT', aliase: ['1samuel', '1sa'] },
  { id: '2sam', name: '2. Samuel', kurz: '2Sam', testament: 'AT', aliase: ['2samuel', '2sa'] },
  { id: '1koe', name: '1. Könige', kurz: '1Kön', testament: 'AT', aliase: ['1könige', '1koenige', '1konige', '1kö', '1koe', '1kon', '1kön'] },
  { id: '2koe', name: '2. Könige', kurz: '2Kön', testament: 'AT', aliase: ['2könige', '2koenige', '2konige', '2kö', '2koe', '2kon', '2kön'] },
  { id: '1chr', name: '1. Chronik', kurz: '1Chr', testament: 'AT', aliase: ['1chronik', '1ch'] },
  { id: '2chr', name: '2. Chronik', kurz: '2Chr', testament: 'AT', aliase: ['2chronik', '2ch'] },
  { id: 'esr', name: 'Esra', kurz: 'Esr', testament: 'AT', aliase: ['esra'] },
  { id: 'neh', name: 'Nehemia', kurz: 'Neh', testament: 'AT', aliase: ['nehemia'] },
  { id: 'est', name: 'Ester', kurz: 'Est', testament: 'AT', aliase: ['ester', 'esther'] },
  { id: 'hi', name: 'Hiob', kurz: 'Hi', testament: 'AT', aliase: ['hiob', 'ijob', 'job'] },
  { id: 'ps', name: 'Psalm', kurz: 'Ps', testament: 'AT', aliase: ['psalm', 'psalmen', 'psa'] },
  { id: 'spr', name: 'Sprüche', kurz: 'Spr', testament: 'AT', aliase: ['sprüche', 'sprueche', 'spruche', 'sprichwörter'] },
  { id: 'pred', name: 'Prediger', kurz: 'Pred', testament: 'AT', aliase: ['prediger', 'kohelet', 'koh', 'pre'] },
  { id: 'hl', name: 'Hohelied', kurz: 'Hl', testament: 'AT', aliase: ['hohelied', 'hoheslied', 'hld'] },
  { id: 'jes', name: 'Jesaja', kurz: 'Jes', testament: 'AT', aliase: ['jesaja'] },
  { id: 'jer', name: 'Jeremia', kurz: 'Jer', testament: 'AT', aliase: ['jeremia'] },
  { id: 'klgl', name: 'Klagelieder', kurz: 'Klgl', testament: 'AT', aliase: ['klagelieder', 'kla', 'klg'] },
  { id: 'hes', name: 'Hesekiel', kurz: 'Hes', testament: 'AT', aliase: ['hesekiel', 'ezechiel', 'ez'] },
  { id: 'dan', name: 'Daniel', kurz: 'Dan', testament: 'AT', aliase: ['daniel', 'da'] },
  { id: 'hos', name: 'Hosea', kurz: 'Hos', testament: 'AT', aliase: ['hosea'] },
  { id: 'joel', name: 'Joel', kurz: 'Joel', testament: 'AT', aliase: ['joe'] },
  { id: 'am', name: 'Amos', kurz: 'Am', testament: 'AT', aliase: ['amos'] },
  { id: 'ob', name: 'Obadja', kurz: 'Ob', testament: 'AT', aliase: ['obadja', 'obd'] },
  { id: 'jona', name: 'Jona', kurz: 'Jona', testament: 'AT', aliase: ['jon'] },
  { id: 'mi', name: 'Micha', kurz: 'Mi', testament: 'AT', aliase: ['micha'] },
  { id: 'nah', name: 'Nahum', kurz: 'Nah', testament: 'AT', aliase: ['nahum'] },
  { id: 'hab', name: 'Habakuk', kurz: 'Hab', testament: 'AT', aliase: ['habakuk'] },
  { id: 'zef', name: 'Zephanja', kurz: 'Zeph', testament: 'AT', aliase: ['zephanja', 'zefanja', 'zeph'] },
  { id: 'hag', name: 'Haggai', kurz: 'Hag', testament: 'AT', aliase: ['haggai'] },
  { id: 'sach', name: 'Sacharja', kurz: 'Sach', testament: 'AT', aliase: ['sacharja'] },
  { id: 'mal', name: 'Maleachi', kurz: 'Mal', testament: 'AT', aliase: ['maleachi'] },
  { id: 'mt', name: 'Matthäus', kurz: 'Mt', testament: 'NT', aliase: ['matthäus', 'matthaeus', 'matthaus', 'mat', 'matth'] },
  { id: 'mk', name: 'Markus', kurz: 'Mk', testament: 'NT', aliase: ['markus', 'mar', 'mark'] },
  { id: 'lk', name: 'Lukas', kurz: 'Lk', testament: 'NT', aliase: ['lukas', 'luk'] },
  { id: 'joh', name: 'Johannes', kurz: 'Joh', testament: 'NT', aliase: ['johannes', 'jo'] },
  { id: 'apg', name: 'Apostelgeschichte', kurz: 'Apg', testament: 'NT', aliase: ['apostelgeschichte', 'apostel'] },
  { id: 'roem', name: 'Römer', kurz: 'Röm', testament: 'NT', aliase: ['römer', 'roemer', 'romer', 'röm', 'roem', 'rom'] },
  { id: '1kor', name: '1. Korinther', kurz: '1Kor', testament: 'NT', aliase: ['1korinther', '1ko'] },
  { id: '2kor', name: '2. Korinther', kurz: '2Kor', testament: 'NT', aliase: ['2korinther', '2ko'] },
  { id: 'gal', name: 'Galater', kurz: 'Gal', testament: 'NT', aliase: ['galater'] },
  { id: 'eph', name: 'Epheser', kurz: 'Eph', testament: 'NT', aliase: ['epheser'] },
  { id: 'phil', name: 'Philipper', kurz: 'Phil', testament: 'NT', aliase: ['philipper', 'php'] },
  { id: 'kol', name: 'Kolosser', kurz: 'Kol', testament: 'NT', aliase: ['kolosser'] },
  { id: '1thess', name: '1. Thessalonicher', kurz: '1Thess', testament: 'NT', aliase: ['1thessalonicher', '1thes', '1th'] },
  { id: '2thess', name: '2. Thessalonicher', kurz: '2Thess', testament: 'NT', aliase: ['2thessalonicher', '2thes', '2th'] },
  { id: '1tim', name: '1. Timotheus', kurz: '1Tim', testament: 'NT', aliase: ['1timotheus', '1ti'] },
  { id: '2tim', name: '2. Timotheus', kurz: '2Tim', testament: 'NT', aliase: ['2timotheus', '2ti'] },
  { id: 'tit', name: 'Titus', kurz: 'Tit', testament: 'NT', aliase: ['titus'] },
  { id: 'phlm', name: 'Philemon', kurz: 'Phlm', testament: 'NT', aliase: ['philemon', 'phim', 'phm'] },
  { id: 'hebr', name: 'Hebräer', kurz: 'Hebr', testament: 'NT', aliase: ['hebräer', 'hebraeer', 'hebraer', 'heb'] },
  { id: 'jak', name: 'Jakobus', kurz: 'Jak', testament: 'NT', aliase: ['jakobus'] },
  { id: '1petr', name: '1. Petrus', kurz: '1Petr', testament: 'NT', aliase: ['1petrus', '1pe', '1pet'] },
  { id: '2petr', name: '2. Petrus', kurz: '2Petr', testament: 'NT', aliase: ['2petrus', '2pe', '2pet'] },
  { id: '1joh', name: '1. Johannes', kurz: '1Joh', testament: 'NT', aliase: ['1johannes', '1jo'] },
  { id: '2joh', name: '2. Johannes', kurz: '2Joh', testament: 'NT', aliase: ['2johannes', '2jo'] },
  { id: '3joh', name: '3. Johannes', kurz: '3Joh', testament: 'NT', aliase: ['3johannes', '3jo'] },
  { id: 'jud', name: 'Judas', kurz: 'Jud', testament: 'NT', aliase: ['judas'] },
  { id: 'offb', name: 'Offenbarung', kurz: 'Offb', testament: 'NT', aliase: ['offenbarung', 'off', 'apk', 'apokalypse'] },
];
