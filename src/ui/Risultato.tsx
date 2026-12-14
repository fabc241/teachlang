import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { it } from '@/i18n/it';
import { Icona, Mano, Pulsante } from './componenti';
import { Mascotte } from './Mascotte';
import { MedaglieNuove } from './Medaglie';
import { colori, raggi, spazi, testo } from './tema';

/** End screen of a lesson, review or game: the teacher's hand-written "mark", and the new medals. */
export function Risultato({
  titolo,
  stelle,
  riga,
  xp,
  serie,
  azioni,
}: {
  titolo: string;
  stelle?: 1 | 2 | 3;
  riga: string;
  xp: number;
  serie: number;
  azioni: { titolo: string; onPress: () => void; variante?: 'pieno' | 'contorno' | 'testo' }[];
}) {
  const insets = useSafeAreaInsets();
  const [timbro] = useState(() => new Animated.Value(0));
  // With "Reduce Motion" on in the iOS settings the "mark" appears straight away, without the bouncing stamp.
  useEffect(() => {
    let attivo = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((ridotto) => {
      if (!attivo) return;
      if (ridotto) timbro.setValue(1);
      else Animated.spring(timbro, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }).start();
    });
    return () => {
      attivo = false;
    };
  }, [timbro]);

  return (
    // Scrolls: with very large text (Accessibility) the buttons at the bottom would not fit on the screen.
    <ScrollView style={st.pagina} contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + spazi.xxl, paddingBottom: insets.bottom + spazi.l }}>
      <View style={st.centro}>
        <Animated.View
          style={{
            alignItems: 'center',
            opacity: timbro,
            transform: [{ scale: timbro.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
          }}
        >
          <Mascotte umore={!stelle || stelle >= 2 ? 'festa' : 'felice'} size={180} />
          <Mano colore={colori.penna} size={52} style={{ textAlign: 'center', marginTop: spazi.s }}>
            {titolo}
          </Mano>
          {stelle && (
            <View style={st.stelle} accessibilityLabel={`${stelle} stelle su 3`}>
              {[1, 2, 3].map((n) => (
                <Icona key={n} name={n <= stelle ? 'star' : 'star-outline'} size={44} color={n <= stelle ? colori.accentoForte : colori.spento} />
              ))}
            </View>
          )}
        </Animated.View>

        <Text style={[testo.corpo, { textAlign: 'center', marginTop: spazi.xl }]}>{riga}</Text>

        <View style={st.dati}>
          <View style={[st.chip, { backgroundColor: colori.verdeChiaro }]}>
            <Text style={[testo.corpo, { fontWeight: '700', color: colori.verde }]}>{it.fine.xp(xp)}</Text>
          </View>
          <View style={[st.chip, { backgroundColor: colori.accentoChiaro }]}>
            <Icona name="flame" size={24} color={colori.accentoForte} />
            <Text style={[testo.corpo, { fontWeight: '700' }]}>{it.fine.serie(serie)}</Text>
          </View>
        </View>
        <MedaglieNuove />
      </View>
      <View style={{ gap: spazi.s, paddingHorizontal: spazi.xl }}>
        {azioni.map((a) => (
          <Pulsante key={a.titolo} titolo={a.titolo} onPress={a.onPress} variante={a.variante ?? 'pieno'} />
        ))}
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: colori.carta },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spazi.xl },
  stelle: { flexDirection: 'row', gap: spazi.s, marginTop: spazi.m },
  dati: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spazi.m, marginTop: spazi.xl },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: raggi.medio },
});
