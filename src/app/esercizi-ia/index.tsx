import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TIPI_IA, type TipoIA } from '@/ai/eserciziIA';
import { useModelloIA } from '@/ai/statoIA';
import { CORSI } from '@/content';
import { it } from '@/i18n/it';
import { useProgressi } from '@/progress/store';
import { ScaricaProf } from '@/ui/Prof';
import { Icona, Pulsante } from '@/ui/componenti';
import { colori, raggi, spazi, testo } from '@/ui/tema';

const UNITA = CORSI.flatMap((c) => c.unita.map((u) => ({ ...u, livello: c.livello })));

export default function SceltaEserciziIA() {
  const insets = useSafeAreaInsets();
  const { disponibile } = useModelloIA();
  const lezioni = useProgressi((s) => s.lezioni);
  // The last unit in which the student did at least one lesson is suggested.
  const [unitaId, setUnitaId] = useState(
    () => [...UNITA].reverse().find((u) => u.lezioni.some((l) => lezioni[l.id]))?.id ?? UNITA[0]?.id,
  );
  const [tipo, setTipo] = useState<TipoIA>('misti');

  return (
    <View style={{ flex: 1, backgroundColor: colori.carta }}>
      <View style={[st.barra, { paddingTop: insets.top + spazi.s }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={it.prof.indietro} onPress={() => router.back()} hitSlop={12}>
          <Icona name="chevron-back" size={28} color={colori.penna} />
        </Pressable>
        <Text style={testo.sottotitolo} accessibilityRole="header">
          {it.eserciziIA.titolo}
        </Text>
      </View>
      <ScrollView contentContainerStyle={[st.contenuto, { paddingBottom: insets.bottom + spazi.xxl }]}>
        <Text style={testo.corpo}>{it.eserciziIA.intro}</Text>
        {!disponibile && (
          <View style={{ gap: spazi.m }}>
            <Text style={[testo.piccolo, { fontWeight: '600' }]}>{it.eserciziIA.serveProf}</Text>
            <ScaricaProf />
          </View>
        )}

        <View style={{ gap: spazi.s }}>
          <Text style={[testo.piccolo, { fontWeight: '700' }]}>{it.eserciziIA.unita}</Text>
          {UNITA.map((u) => {
            const scelta = u.id === unitaId;
            return (
              <Pressable
                key={u.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: scelta }}
                onPress={() => setUnitaId(u.id)}
                style={[st.opzione, scelta && st.scelta]}
              >
                <Icona name={scelta ? 'radio-button-on' : 'radio-button-off'} size={22} color={scelta ? colori.penna : colori.spento} />
                <View style={{ flex: 1 }}>
                  <Text style={[testo.piccolo, { fontWeight: '600' }]}>
                    {u.livello} · {it.corso.unita(u.numero)}
                  </Text>
                  <Text style={[testo.corpo, { fontWeight: '700' }]}>{u.titolo}</Text>
                  <Text style={testo.piccolo}>{u.descrizione}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={{ gap: spazi.s }}>
          <Text style={[testo.piccolo, { fontWeight: '700' }]}>{it.eserciziIA.tipo}</Text>
          <View style={st.tipi}>
            {TIPI_IA.map((t) => {
              const scelto = t === tipo;
              return (
                <Pressable
                  key={t}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: scelto }}
                  onPress={() => setTipo(t)}
                  style={[st.tipo, scelto && st.scelta]}
                >
                  <Text style={[testo.piccolo, { fontWeight: '600', color: scelto ? colori.penna : colori.testo }]}>{it.eserciziIA.tipi[t]}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pulsante
          titolo={it.eserciziIA.crea}
          icona="sparkles"
          disabilitato={!disponibile || !unitaId}
          onPress={() => router.push({ pathname: '/esercizi-ia/sessione', params: { unita: unitaId, tipo } })}
        />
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
  opzione: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.m,
    padding: spazi.m,
    borderRadius: raggi.medio,
    borderWidth: 1,
    borderColor: colori.linea,
    backgroundColor: colori.bianco,
  },
  scelta: { borderColor: colori.penna, backgroundColor: colori.pennaChiara },
  tipi: { flexDirection: 'row', flexWrap: 'wrap', gap: spazi.s },
  tipo: {
    paddingHorizontal: spazi.m,
    paddingVertical: spazi.s,
    borderRadius: raggi.grande,
    borderWidth: 1,
    borderColor: colori.linea,
    backgroundColor: colori.bianco,
  },
});
