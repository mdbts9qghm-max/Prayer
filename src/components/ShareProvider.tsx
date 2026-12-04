import * as Sharing from 'expo-sharing';
import { createContext, type ReactNode, useCallback, useContext, useRef, useState } from 'react';
import { type HostInstance, Platform, Share, StyleSheet, Text, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { formatRef, getRefText, parseKey, UEBERSETZUNG } from '@/lib/bible';
import { hashString } from '@/lib/recommend';
import { cardTones, fonts, palette } from '@/theme';

type ShareFn = (verseKey: string) => Promise<void>;
const Ctx = createContext<ShareFn>(async () => {});

const W = 360;
const H = 450; // 4:5 – passt gut für Messenger & Social Media

/** Gestaltetes Bild eines Verses (wird unsichtbar gerendert und fotografiert). */
export function ShareableVerseImage({ verseKey }: { verseKey: string }) {
  const ref = parseKey(verseKey);
  const text = getRefText(ref) ?? '';
  const bg = cardTones.light[hashString(verseKey) % cardTones.light.length];
  const size = text.length > 220 ? 17 : text.length > 120 ? 20 : 23;
  return (
    <View style={[styles.img, { backgroundColor: bg }]}>
      <Text style={styles.quote}>“</Text>
      <Text style={[styles.text, { fontSize: size, lineHeight: size * 1.5 }]}>{text}</Text>
      <Text style={styles.ref}>{formatRef(ref)}</Text>
      <Text style={styles.footer}>{UEBERSETZUNG}</Text>
    </View>
  );
}

export function ShareProvider({ children }: { children: ReactNode }) {
  const [key, setKey] = useState<string | null>(null);
  const viewRef = useRef<HostInstance>(null);

  const share = useCallback<ShareFn>(async (verseKey) => {
    const ref = parseKey(verseKey);
    const plain = `„${getRefText(ref)}“\n— ${formatRef(ref)} (${UEBERSETZUNG})`;
    setKey(verseKey);
    try {
      // zwei Frames warten, bis das Bild gerendert ist
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      if (Platform.OS === 'web' || !(await Sharing.isAvailableAsync())) throw new Error('kein Bild-Teilen');
      const uri = await captureRef(viewRef, { format: 'png', quality: 1, result: 'tmpfile', width: W * 3, height: H * 3 });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: formatRef(ref), UTI: 'public.png' });
    } catch {
      // Fallback: als Text teilen
      try {
        await Share.share({ message: plain });
      } catch {
        /* abgebrochen */
      }
    } finally {
      setKey(null);
    }
  }, []);

  return (
    <Ctx.Provider value={share}>
      {children}
      {key ? (
        <View style={styles.offscreen} pointerEvents="none">
          <View ref={viewRef} collapsable={false}>
            <ShareableVerseImage verseKey={key} />
          </View>
        </View>
      ) : null}
    </Ctx.Provider>
  );
}

export const useShareVerse = () => useContext(Ctx);

const styles = StyleSheet.create({
  offscreen: { position: 'absolute', left: -W * 4, top: 0 },
  img: { width: W, height: H, padding: 32, justifyContent: 'center', gap: 16 },
  quote: { fontFamily: fonts.serifBold, fontSize: 64, lineHeight: 64, color: palette.light.accent, marginBottom: -24 },
  text: { fontFamily: fonts.serif, color: palette.light.text },
  ref: { fontFamily: fonts.sansBold, fontSize: 15, color: palette.light.accent, letterSpacing: 0.4 },
  footer: { position: 'absolute', bottom: 22, left: 32, fontFamily: fonts.sans, fontSize: 11, color: palette.light.textMuted },
});
