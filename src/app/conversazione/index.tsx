import React, { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { controllaModelli } from '@/ai/statoRoleplay';
import { profInUso, profNonInUso } from '@/ai/statoProf';
import { ORDINE_LIVELLI, SCENARI, type Scenario } from '@/content';
import { it } from '@/i18n/it';
import { stelle } from '@/progress/logica';
import { useProgressi } from '@/progress/store';
import { ScaricaModelli, useModelliPronti } from '@/ui/ScaricaModelli';
import { Icona, Mano } from '@/ui/componenti';
import { colori, raggi, spazi, testo } from '@/ui/tema';

export default function ElencoConversazioni() {
  const insets = useSafeAreaInsets();
  const livello = useProgressi((s) => s.livello);
  const fatte = useProgressi((s) => s.conversazioni);
  const modelli = useModelliPronti();
  const pronti = modelli === 'pronti';

  // When downloading the character the app loads it into memory: leaving the page frees it after a while.
  useEffect(() => {
    profInUso();
    void controllaModelli();
    return () => profNonInUso();
  }, []);

  const vicini = (s: Scenario) => Math.abs(ORDINE_LIVELLI.indexOf(s.livello) - ORDINE_LIVELLI.indexOf(livello)) <= 0;
  const perTe = SCENARI.filter(vicini);
  const altri = SCENARI.filter((s) => !vicini(s));

  return (
    <View style={{ flex: 1, backgroundColor: colori.carta }}>
      <View style={[st.barra, { paddingTop: insets.top + spazi.s }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={it.prof.indietro} onPress={() => router.back()} hitSlop={12}>
          <Icona name="chevron-back" size={28} color={colori.penna} />
        </Pressable>
        <Text style={testo.sottotitolo} accessibilityRole="header">
          {it.conversazione.titolo}
        </Text>
      </View>
      <ScrollView contentContainerStyle={[st.contenuto, { paddingBottom: insets.bottom + spazi.xxl }]}>
        <Text style={testo.corpo}>{it.conversazione.intro}</Text>
        <View style={st.privacy}>
          <Icona name="lock-closed-outline" size={18} color={colori.verde} />
          <Text style={[testo.piccolo, { flex: 1, color: colori.verde }]}>{it.conversazione.privacy}</Text>
        </View>
        <Text style={[testo.piccolo, { fontStyle: 'italic' }]}>{it.conversazione.avvertenza}</Text>
        {modelli === 'mancano' && <ScaricaModelli />}

        <Elenco titolo={`${it.conversazione.consigliate} (${livello})`} scenari={perTe} fatte={fatte} attivo={pronti} />
        <Elenco titolo={it.conversazione.altre} scenari={altri} fatte={fatte} attivo={pronti} />
      </ScrollView>
    </View>
  );
}

function Elenco({ titolo, scenari, fatte, attivo }: { titolo: string; scenari: Scenario[]; fatte: ReturnType<typeof useProgressi.getState>['conversazioni']; attivo: boolean }) {
  if (scenari.length === 0) return null;
  return (
    <View style={{ gap: spazi.s }}>
      <Text style={testo.sottotitolo} accessibilityRole="header">
        {titolo}
      </Text>
      {scenari.map((s) => {
        const r = fatte[s.id];
        return (
          <Pressable
            key={s.id}
            accessibilityRole="button"
            accessibilityLabel={`${s.livello}, ${s.titolo}. ${s.descrizione} ${it.conversazione.obiettivi(s.obiettivi.length)}.${r ? ` ${it.conversazione.fatta(r.migliori, r.totale)}.` : ''}`}
            accessibilityState={{ disabled: !attivo }}
            disabled={!attivo}
            onPress={() => router.push(`/conversazione/${s.id}`)}
            style={({ pressed }) => [st.scenario, !attivo && { opacity: 0.5 }, pressed && { opacity: 0.7 }]}
          >
            <View style={st.icona}>
              <Icona name={s.icona as never} size={24} color={colori.penna} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[testo.piccolo, { fontWeight: '600' }]}>{s.livello}</Text>
              <Text style={[testo.corpo, { fontWeight: '700' }]}>{s.titolo}</Text>
              <Text style={testo.piccolo}>{s.descrizione}</Text>
              {r && <Text style={[testo.piccolo, { color: colori.verde, fontWeight: '600' }]}>{it.conversazione.fatta(r.migliori, r.totale)}</Text>}
            </View>
            {r ? (
              <Mano size={22} colore={colori.verde}>
                {'★'.repeat(stelle(Math.round((r.migliori / r.totale) * 100)))}
              </Mano>
            ) : (
              <Icona name="chevron-forward" size={18} color={colori.spento} />
            )}
          </Pressable>
        );
      })}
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
  privacy: { flexDirection: 'row', alignItems: 'center', gap: spazi.s },
  scenario: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.m,
    padding: spazi.m,
    borderRadius: raggi.medio,
    borderWidth: 1,
    borderColor: colori.linea,
    backgroundColor: colori.bianco,
  },
  icona: { width: 44, height: 44, borderRadius: 22, backgroundColor: colori.pennaChiara, alignItems: 'center', justifyContent: 'center' },
});
