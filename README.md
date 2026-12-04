# Tagesvers – Bibel-App

Eine ruhige, moderne Bibel-App für iOS und Android, gebaut mit **Expo (SDK 58), React Native und TypeScript**.
Alles läuft offline auf dem Gerät, es gibt keinen Server.

- **Tagesvers:** jeden Tag ein Vers passend zu deinen Themen, ohne Wiederholung innerhalb von 30 Tagen, mit täglicher Erinnerung
- **Feed:** Vollbild-Karten zum Wischen wie bei TikTok, gewichtet nach deinen Themen und Favoriten
- **Favoriten:** gespeicherte Verse, filterbar nach Thema und Buch
- **Bibel:** komplette Lutherbibel 1912 (AT und NT), Stichwortsuche, Stelleneingabe („Joh 3,16“, „1. Mose 1“, „Ps 23“), zuletzt gelesene Stelle
- **Verlinkung:** Jede Stellenangabe ist antippbar und öffnet das Kapitel; die App scrollt zum Vers und hebt ihn farbig hervor.
- Heller und dunkler Modus (folgt dem System), Serifenschrift *Lora* für den Bibeltext

---

## App auf dem Handy starten (Expo Go)

**Voraussetzungen am Computer:** [Node.js](https://nodejs.org) ab Version 20 (LTS) und Git.
**Am Handy:** die App **Expo Go** aus dem App Store bzw. Google Play Store, in der neuesten Version (unterstützt SDK 58).

1. Projekt holen und Abhängigkeiten installieren:
   ```bash
   git clone https://github.com/mdbts9qghm-max/Prayer.git
   cd Prayer
   git checkout claude/intelligent-brown-09zlpw
   npm install
   ```
2. Entwicklungsserver starten:
   ```bash
   npx expo start
   ```
   Im Terminal erscheint ein QR-Code.
3. Handy und Computer müssen im **selben WLAN** sein.
   - **iPhone:** QR-Code mit der normalen Kamera-App scannen und „In Expo Go öffnen“ antippen.
   - **Android:** Expo Go öffnen, „Scan QR code“ wählen und den Code scannen.
4. Beim ersten Start erscheinen die 6 Onboarding-Fragen. Erlaube am Ende die Benachrichtigungen, damit der Tagesvers jeden Tag zur gewählten Uhrzeit kommt.

**Klappt die Verbindung nicht** (Firmen- oder Gäste-WLAN, VPN), starte mit Tunnel:
```bash
npx expo start --tunnel
```

**Hinweise zu Expo Go**
- Lokale Benachrichtigungen funktionieren in Expo Go. Auf Android kann Expo Go einen Hinweis zeigen, dass *Remote*-Push nicht unterstützt wird; das betrifft diese App nicht.
- Die Erinnerungen werden jeweils für die nächsten **14 Tage** im Voraus geplant und bei jedem Öffnen der App erneuert.
- „Teilen“ erzeugt ein Bild des Verses (4:5) und öffnet das System-Teilen-Menü.

---

## Projektstruktur

```
src/
  app/                         Expo Router (dateibasierte Routen)
    _layout.tsx                Schriften, Theme, Provider, Root-Stack
    onboarding.tsx             6 Fragen (auch über Einstellungen erneut beantwortbar: ?edit=1)
    einstellungen.tsx          Erinnerung, Uhrzeit, Antworten, Zurücksetzen
    (tabs)/
      index.tsx                Tab 1: Tagesvers
      feed.tsx                 Tab 2: Feed (FlatList, pagingEnabled)
      favoriten.tsx            Tab 3: Favoriten mit Filtern
      bibel/                   Tab 4: Bibel (eigener Stack)
        index.tsx              AT/NT → Bücher, Suche, „Weiterlesen“
        suche.tsx              Stichwort- und Stellensuche
        [buch]/index.tsx       Kapitelauswahl
        [buch]/[kapitel].tsx   Verse; ?vers=X → scrollen und hervorheben
  components/                  VerseCard, VerseReference, VerseActions, ShareProvider, TimePicker, ui …
  lib/
    bible.ts                   Lese-API, Volltextsuche, formatRef („Psalm 23,1“)
    reference.ts               Stellen-Parser („Joh 3,16“, „1. Mose 1“, „Röm 8,28-30“ …)
    recommend.ts               Gewichtung, Tagesvers (deterministisch, 30-Tage-Regel), Feed
    notifications.ts           Planung der lokalen Benachrichtigungen
    navigation.ts              openVerse(): zentrale Verlinkung → /bibel/[buch]/[kapitel]?vers=X
    profile.ts                 Onboarding-Optionen, Zuordnung Stimmung/Suche → Themen
  data/
    bible.json                 Luther 1912, kompakt (wird von der App geladen)
    books.ts                   66 Bücher mit Namen, Abkürzungen, Aliassen
    curatedVerses.ts           496 kuratierte Verse mit Themen-Tags (nur Stellen, kein Text)
  store/AppState.tsx           Zustand + AsyncStorage
  theme/                       Farben (hell/dunkel), Schriften, Abstände
data/
  luther1912.json              kanonisches Format { buch, buchKurz, testament, kapitel, vers, text }[]
  SOURCE.md                    Quelle und Lizenz des Bibeltexts
scripts/                       Import, Prüfung, Kontrollliste der kuratierten Verse
__tests__/                     Jest-Tests
```

## Bibeltext

**Lutherbibel 1912** (gemeinfrei), Quelle: Zefania XML. Details zu Quelle, Lizenz und Konvertierung stehen in [`data/SOURCE.md`](data/SOURCE.md).
*Schlachter 1951* wurde bewusst nicht verwendet, weil sie urheberrechtlich geschützt ist (Genfer Bibelgesellschaft).

Die Verszählung folgt der deutschen Lutherbibel (z. B. Ps 46,2 „Gott ist unsre Zuversicht und Stärke“, Mal 3,20).

## Skripte

| Befehl | Zweck |
|---|---|
| `npm start` | Entwicklungsserver (Expo Go) |
| `npm test` | Jest-Tests (Bibeldaten, Parser, Tagesvers, Feed, Benachrichtigungen) |
| `npm run typecheck` | TypeScript-Prüfung |
| `npm run bible:import -- <zefania.xml>` | Bibel neu importieren |
| `npm run bible:verify` | Bibeldatei prüfen (66 Bücher, AT 39 / NT 27, Stichproben) |
| `npx tsx scripts/dump-curated.ts` | Alle kuratierten Verse mit Text auflisten (Kontrolle) |

## Datenschutz

Alle Daten (Antworten, Favoriten, Verlauf, Leseposition) liegen ausschließlich lokal in AsyncStorage auf dem Gerät.
