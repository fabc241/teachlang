import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text, useTestoGrande } from '@/ui/Testo';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { it } from '@/i18n/it';
import { useProgressi } from '@/progress/store';
import { Icona, type NomeIcona } from '@/ui/componenti';
import { Logo, Mascotte } from '@/ui/Mascotte';
import { colori, raggi, spazi, testo } from '@/ui/tema';

/** First launch: placement test, or start from scratch. */
export default function Benvenuto() {
  const insets = useSafeAreaInsets();
  const segnaBenvenuto = useProgressi((s) => s.segnaBenvenuto);
  const t = it.benvenuto;

  return (
    // Scrolls: with very large text (Accessibility) the choices would not fit on the screen.
    <ScrollView
      style={st.sfondo}
      contentContainerStyle={[st.pagina, { paddingTop: insets.top + spazi.xl, paddingBottom: Math.max(insets.bottom, spazi.xl) }]}
    >
      <Logo size={48} />
      <View style={st.presentazione}>
        <Mascotte umore="saluta" size={210} />
        <Text style={[testo.titolo, { textAlign: 'center' }]} accessibilityRole="header">
          {t.titolo}
        </Text>
        <Text style={[testo.corpo, { textAlign: 'center', color: colori.testoTenue }]}>{t.sottotitolo}</Text>
      </View>
      <View style={{ gap: spazi.m }}>
        <Text style={testo.sottotitolo}>{t.domanda}</Text>
        <Scelta icona="clipboard-outline" titolo={t.test} dettaglio={t.testDettaglio} onPress={() => router.replace('/ingresso')} principale />
        <Scelta
          icona="school-outline"
          titolo={t.zero}
          dettaglio={t.zeroDettaglio}
          onPress={() => {
            segnaBenvenuto();
            router.replace('/');
          }}
        />
      </View>
    </ScrollView>
  );
}

function Scelta({ icona, titolo, dettaglio, onPress, principale = false }: { icona: NomeIcona; titolo: string; dettaglio: string; onPress: () => void; principale?: boolean }) {
  const grande = useTestoGrande();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${titolo}. ${dettaglio}`}
      style={({ pressed }) => [st.scelta, grande && st.colonna, principale && st.principale, pressed && { opacity: 0.8 }]}
    >
      <Icona name={icona} size={30} color={principale ? colori.bianco : colori.penna} />
      <View style={{ flex: grande ? undefined : 1, gap: 2 }}>
        <Text style={[testo.corpo, { fontWeight: '700' }, principale && { color: colori.bianco }]}>{titolo}</Text>
        <Text style={[testo.piccolo, principale && { color: colori.bianco }]}>{dettaglio}</Text>
      </View>
      {!grande && <Icona name="chevron-forward" size={24} color={principale ? colori.bianco : colori.penna} />}
    </Pressable>
  );
}

const st = StyleSheet.create({
  sfondo: { flex: 1, backgroundColor: colori.carta },
  pagina: { flexGrow: 1, paddingHorizontal: spazi.xl, justifyContent: 'space-between', gap: spazi.l },
  presentazione: { alignItems: 'center', gap: spazi.s },
  scelta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.m,
    padding: spazi.l,
    minHeight: 88,
    borderRadius: raggi.grande,
    borderWidth: 2,
    borderColor: colori.linea,
    backgroundColor: colori.bianco,
  },
  colonna: { flexDirection: 'column', alignItems: 'flex-start' },
  principale: { backgroundColor: colori.accentoForte, borderColor: colori.accentoForte },
});
