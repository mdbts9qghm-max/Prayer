# Bibeltext: Quelle und Lizenz

**Übersetzung:** Lutherbibel 1912 (Revision der Lutherübersetzung, Deutsche Evangelische Kirchenkonferenz, 1912)

**Lizenz/Rechtsstatus:** Gemeinfrei (Public Domain). Der Text wurde 1912 veröffentlicht, und die Schutzfristen der Bearbeiter sind abgelaufen. Die Zefania-Datei selbst enthält keinen Rechtevermerk (`<rights>` ist leer). CrossWire/SWORD führt denselben Text als Modul „GerLut1912“ unter *Public Domain*.

**Bezugsquelle:**
- Zefania XML Bible Markup, Datei `SF_2009-01-20_GER_LUTH1912_(LUTHER 1912).xml`
- Heruntergeladen aus dem GitHub-Spiegel der Zefania-Dateien: https://github.com/kohelet-net-admin/zefania-xml-bibles
  (`Bibles/GER/Lutherbibel/Luther 1912/`); Original: https://sourceforge.net/projects/zefania-sharp/
- MD5 der heruntergeladenen Datei: `6ee8c469ade902cf318c0c6a7ff685b0`

**Verworfene Alternative:** *Schlachter 1951* ist **nicht** gemeinfrei. Die CrossWire-Metadaten nennen
„Copyright (c) 1951 Genfer Bibelgesellschaft; Free non-commercial distribution“. Deshalb wurde sie nicht verwendet.

## Konvertierung
- `scripts/import-bible.ts` erzeugt
  - `data/luther1912.json`: kanonisches Format `{ buch, buchKurz, testament, kapitel, vers, text }[]`
  - `src/data/bible.json`: kompaktes App-Format (Bücher-Metadaten plus `text[buch][kapitel][vers]`), das die App lädt
- Entfernt wurden nur 85 redaktionelle Worterklärungen der Zefania-Datei (`<NOTE type="x-studynote">`, z. B. „Tigris“ zu „Hiddekel“). Sie gehören nicht zum Luthertext.
- `scripts/verify-bible.ts` prüft: 66 Bücher, AT 39 / NT 27, 1189 Kapitel und die Stichproben Joh 3,16, Ps 23,1 und 1. Mose 1,1.
