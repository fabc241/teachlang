import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useModelloIA } from '@/ai/statoIA';
import { CORSI, TRACCE, type Livello } from '@/content';
import { it } from '@/i18n/it';
import { useProgressi } from '@/progress/store';
import { ScaricaProf } from '@/ui/Prof';
import { Icona, Mano } from '@/ui/componenti';
import { colori, raggi, spazi, testo } from '@/ui/tema';

const titoloLivello = (l: Livello) => `${l} · ${CORSI.find((c) => c.livello === l)?.titolo ?? ''}`;
const numeroUnita = (id: string) => CORSI.flatMap((c) => c.unita).find((u) => u.id === id)?.numero ?? 0;

export default function ElencoTracce() {
  const insets = useSafeAreaInsets();
  const { disponibile } = useModelloIA();
  const fatte = useProgressi((s) => s.scritture);

  const voce = (id: string, titolo: string, sopra: string, sotto: string) => {
    const risultato = fatte[id];
    return (
      <Pressable
        key={id}
        accessibilityRole="button"
        accessibilityState={{ disabled: !disponibile }}
        disabled={!disponibile}
        onPress={() => router.push(`/scrittura/${id}`)}
        style={({ pressed }) => [st.traccia, !disponibile && { opacity: 0.5 }, pressed && { opacity: 0.7 }]}
      >
        <View style={st.icona}>
          <Icona name={risultato ? 'checkmark' : 'create-outline'} size={22} color={risultato ? colori.verde : colori.penna} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[testo.piccolo, { fontWeight: '600' }]}>{sopra}</Text>
          <Text style={[testo.corpo, { fontWeight: '700' }]}>{titolo}</Text>
          <Text style={testo.piccolo}>{sotto}</Text>
        </View>
        {risultato ? (
          <Mano size={24} colore={colori.verde} style={{ minWidth: 28, textAlign: 'center' }}>
            {risultato.migliorVoto}
          </Mano>
        ) : (
          <Icona name="chevron-forward" size={18} color={colori.spento} />
        )}
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colori.carta }}>
      <View style={[st.barra, { paddingTop: insets.top + spazi.s }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={it.prof.indietro} onPress={() => router.back()} hitSlop={12}>
          <Icona name="chevron-back" size={28} color={colori.penna} />
        </Pressable>
        <Text style={testo.sottotitolo} accessibilityRole="header">
          {it.scrittura.titolo}
        </Text>
      </View>
      <ScrollView contentContainerStyle={[st.contenuto, { paddingBottom: insets.bottom + spazi.xxl }]}>
        <Text style={testo.corpo}>{it.scrittura.intro}</Text>
        {!disponibile && (
          <View style={{ gap: spazi.m }}>
            <Text style={[testo.piccolo, { fontWeight: '600' }]}>{it.scrittura.serveProf}</Text>
            <ScaricaProf />
          </View>
        )}
        <View style={{ gap: spazi.s }}>
          {voce('libero', it.scrittura.libero, it.scrittura.titolo, it.scrittura.liberoDettaglio)}
          {TRACCE.map((t, i) => (
            <React.Fragment key={t.id}>
              {t.livello !== TRACCE[i - 1]?.livello && (
                <Text style={[testo.sottotitolo, { marginTop: spazi.m }]} accessibilityRole="header">
                  {titoloLivello(t.livello)}
                </Text>
              )}
              {voce(t.id, t.titolo, `${t.livello} · ${it.scrittura.unita(numeroUnita(t.unitaId))}`, t.consegna)}
            </React.Fragment>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  barra: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.s,
    paddingHorizontal: spazi.l,
    paddingBottom: spazi.s,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colori.linea,
  },
  contenuto: { padding: spazi.xl, gap: spazi.xl },
  traccia: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.m,
    padding: spazi.m,
    borderRadius: raggi.medio,
    borderWidth: 1,
    borderColor: colori.linea,
    backgroundColor: colori.bianco,
  },
  icona: { width: 40, height: 40, borderRadius: 20, backgroundColor: colori.pennaChiara, alignItems: 'center', justifyContent: 'center' },
});
