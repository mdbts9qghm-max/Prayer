import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { getRefText, parseKey, UEBERSETZUNG } from '@/lib/bible';
import { themenOf } from '@/lib/recommend';
import { fonts, radius, space, useTheme } from '@/theme';

import { VerseReference } from './VerseReference';

type Variante = 'hero' | 'compact' | 'feed';

/**
 * Zeigt einen Vers (Text aus der Bibeldatei) mit seiner antippbaren Stellenangabe.
 * `verseKey` z. B. "ps.23.1" oder "roem.8.38-39".
 */
export function VerseCard({
  verseKey,
  variante = 'compact',
  showThemen = false,
  footer,
  style,
  background,
}: {
  verseKey: string;
  variante?: Variante;
  showThemen?: boolean;
  footer?: ReactNode;
  style?: ViewStyle;
  background?: string;
}) {
  const { colors } = useTheme();
  const ref = parseKey(verseKey);
  const text = getRefText(ref) ?? '';
  const themen = showThemen ? themenOf(verseKey) : [];
  const t = typo[variante];
  const long = text.length > 260;

  return (
    <View
      style={[
        variante === 'compact' && [styles.compact, { backgroundColor: colors.surface, borderColor: colors.border }],
        variante === 'hero' && [styles.hero, { backgroundColor: background ?? colors.surface, borderColor: colors.border }],
        style,
      ]}>
      {variante !== 'compact' ? <Text style={[styles.quote, { color: colors.accent }]}>“</Text> : null}
      <Text
        style={{
          fontFamily: fonts.serif,
          color: colors.text,
          fontSize: long ? t.size * 0.82 : t.size,
          lineHeight: (long ? t.size * 0.82 : t.size) * t.lh,
          textAlign: variante === 'compact' ? 'left' : 'center',
        }}
        numberOfLines={variante === 'compact' ? 5 : undefined}>
        {text}
      </Text>
      <View style={[styles.refRow, variante !== 'compact' && { justifyContent: 'center' }]}>
        <VerseReference stelle={ref} size={variante === 'compact' ? 14 : 16} />
        {variante !== 'compact' ? (
          <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted }}>· {UEBERSETZUNG}</Text>
        ) : null}
      </View>
      {themen.length > 0 ? (
        <View style={[styles.themen, variante !== 'compact' && { justifyContent: 'center' }]}>
          {themen.map((th) => (
            <View key={th} style={[styles.tag, { backgroundColor: colors.accentSoft }]}>
              <Text style={{ fontFamily: fonts.sansMedium, fontSize: 12, color: colors.accent }}>{th}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {footer}
    </View>
  );
}

const typo: Record<Variante, { size: number; lh: number }> = {
  hero: { size: 25, lh: 1.5 },
  feed: { size: 27, lh: 1.5 },
  compact: { size: 17, lh: 1.55 },
};

const styles = StyleSheet.create({
  compact: { borderRadius: radius.md, borderWidth: 1, padding: space.lg, gap: space.sm },
  hero: { borderRadius: radius.lg, borderWidth: 1, paddingHorizontal: space.xl, paddingVertical: space.xxl, gap: space.lg },
  quote: { fontFamily: fonts.serifBold, fontSize: 56, lineHeight: 56, textAlign: 'center', marginBottom: -space.lg },
  refRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  themen: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: radius.pill },
});
