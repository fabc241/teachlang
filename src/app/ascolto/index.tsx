import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVoce } from '@/ai/statoVoce';
import { ASCOLTI, CORSI, type Livello } from '@/content';
import { it } from '@/i18n/it';
import { stelle } from '@/progress/logica';
import { useProgressi } from '@/progress/store';
import { ScaricaVoce, SceltaVelocita } from '@/ui/Ascolta';
import { Icona, Mano } from '@/ui/componenti';
import { colori, raggi, spazi, testo } from '@/ui/tema';

const titoloLivello = (l: Livello) => `${l} · ${CORSI.find((c) => c.livello === l)?.titolo ?? ''}`;
const numeroUnita = (id: string) => CORSI.flatMap((c) => c.unita).find((u) => u.id === id)?.numero ?? 0;

export default function ElencoAscolti() {
  const insets = useSafeAreaInsets();
  const fase = useVoce((s) => s.fase);
  const fatti = useProgressi((s) => s.ascolti);
  const pronta = fase === 'pronta';

  return (
    <View style={{ flex: 1, backgroundColor: colori.carta }}>
      <View style={[st.barra, { paddingTop: insets.top + spazi.s }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={it.prof.indietro} onPress={() => router.back()} hitSlop={12}>
          <Icona name="chevron-back" size={28} color={colori.penna} />
        </Pressable>
        <Text style={testo.sottotitolo} accessibilityRole="header">
          {it.ascolto.titolo}
        </Text>
      </View>
      <ScrollView contentContainerStyle={[st.contenuto, { paddingBottom: insets.bottom + spazi.xxl }]}>
        <Text style={testo.corpo}>{it.ascolto.intro}</Text>
        <ScaricaVoce />

        <View style={{ gap: spazi.s }}>
          {ASCOLTI.map((a, i) => {
            const risultato = fatti[a.id];
            return (
              <React.Fragment key={a.id}>
                {a.livello !== ASCOLTI[i - 1]?.livello && (
                  <Text style={[testo.sottotitolo, i > 0 && { marginTop: spazi.m }]} accessibilityRole="header">
                    {titoloLivello(a.livello)}
                  </Text>
                )}
                <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: !pronta }}
                disabled={!pronta}
                onPress={() => router.push(`/ascolto/${a.id}`)}
                style={({ pressed }) => [st.serie, !pronta && { opacity: 0.5 }, pressed && { opacity: 0.7 }]}
              >
                <View style={st.icona}>
                  <Icona name={risultato ? 'checkmark' : 'headset-outline'} size={22} color={risultato ? colori.verde : colori.penna} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[testo.piccolo, { fontWeight: '600' }]}>
                    {a.livello} · {it.ascolto.unita(numeroUnita(a.unitaId))}
                  </Text>
                  <Text style={[testo.corpo, { fontWeight: '700' }]}>{a.titolo}</Text>
                  <Text style={testo.piccolo}>{a.descrizione}</Text>
                  <Text style={[testo.piccolo, { marginTop: 2 }]}>{it.ascolto.esercizi(a.esercizi.length)}</Text>
                </View>
                {risultato ? (
                  <Mano size={22} colore={colori.verde}>
                    {'★'.repeat(stelle(risultato.migliorPunteggio))}
                  </Mano>
                ) : (
                  <Icona name="chevron-forward" size={18} color={colori.spento} />
                )}
                </Pressable>
              </React.Fragment>
            );
          })}
        </View>

        <View style={{ gap: spazi.s }}>
          <Text style={testo.sottotitolo}>{it.voce.velocita}</Text>
          <SceltaVelocita />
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
  serie: {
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
