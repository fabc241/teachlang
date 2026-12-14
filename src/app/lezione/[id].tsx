import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { lezionePerId, prossimoPasso, schedaPerId } from '@/content';
import { primoColpo, type Sessione } from '@/engine/sessione';
import { it } from '@/i18n/it';
import { giornoLocale, serieDaMostrare, stelle } from '@/progress/logica';
import { useProgressi } from '@/progress/store';
import { Icona, Pulsante } from '@/ui/componenti';
import { SessioneEsercizi } from '@/ui/esercizi/SessioneEsercizi';
import { conferma } from '@/ui/Pagina';
import { Risultato } from '@/ui/Risultato';
import { SchedaView } from '@/ui/SchedaView';
import { colori, spazi } from '@/ui/tema';

type Fase = { nome: 'scheda' } | { nome: 'esercizi' } | { nome: 'fine'; xp: number; sessione: Sessione };

export default function LezioneScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lezione = lezionePerId(id);
  const insets = useSafeAreaInsets();
  const [fase, setFase] = useState<Fase>({ nome: 'scheda' });
  const completaLezione = useProgressi((s) => s.completaLezione);
  const serie = useProgressi((s) => s.serie);

  if (!lezione) return <Redirect href="/corso" />;
  const scheda = schedaPerId(lezione.schedaId)!;

  if (fase.nome === 'scheda') {
    return (
      <View style={{ flex: 1, backgroundColor: colori.carta }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 44 }}>
          <SchedaView scheda={scheda} intestazione={`${it.corso.unitaDi(lezione.corso.livello, lezione.unita.numero)}, lezione ${lezione.unita.lezioni.findIndex((l) => l.id === lezione.id) + 1}`} />
        </ScrollView>
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          style={[st.chiudi, { top: insets.top + spazi.s }]}
          accessibilityRole="button"
          accessibilityLabel="Chiudi"
        >
          <Icona name="close" size={28} color={colori.testoTenue} />
        </Pressable>
        <View style={[st.fondo, { paddingBottom: Math.max(insets.bottom, spazi.l) }]}>
          <Pulsante titolo={it.lezione.iniziaEsercizi} onPress={() => setFase({ nome: 'esercizi' })} />
        </View>
      </View>
    );
  }

  if (fase.nome === 'esercizi') {
    return (
      <View style={{ flex: 1, backgroundColor: colori.carta }}>
        <SessioneEsercizi
          esercizi={lezione.esercizi}
          onEsci={() => conferma(it.lezione.esci, it.lezione.esciDettaglio, it.lezione.esciConferma, it.lezione.resta, () => router.back(), true)}
          onFine={(s) => {
            const xp = completaLezione({ lezioneId: lezione.id, primoColpo: primoColpo(s), totale: s.totale, errori: s.errori });
            setFase({ nome: 'fine', xp, sessione: s });
          }}
        />
      </View>
    );
  }

  const { sessione, xp } = fase;
  const punteggio = Math.round((primoColpo(sessione) / sessione.totale) * 100);
  const n = stelle(punteggio);
  // After the lesson: the next one in the unit, or the test if the unit's lessons are finished.
  const passo = prossimoPasso(useProgressi.getState());
  const avanti =
    passo?.tipo === 'lezione'
      ? { titolo: it.fine.prossima, onPress: () => router.replace(`/lezione/${passo.lezione.id}`) }
      : passo?.tipo === 'test'
        ? { titolo: it.oggi.iniziaTest, onPress: () => router.replace(`/test/${passo.unita.id}`) }
        : null;
  return (
    <Risultato
      titolo={it.fine.titolo(n)}
      stelle={n}
      riga={it.fine.primoColpo(primoColpo(sessione), sessione.totale)}
      xp={xp}
      serie={serieDaMostrare(serie, giornoLocale())}
      azioni={[...(avanti ? [avanti] : []), { titolo: it.fine.torna, onPress: () => router.back(), variante: avanti ? ('testo' as const) : ('pieno' as const) }]}
    />
  );
}

const st = StyleSheet.create({
  chiudi: { position: 'absolute', left: spazi.m, padding: 6, borderRadius: 22, backgroundColor: colori.carta },
  fondo: {
    paddingHorizontal: spazi.xl,
    paddingTop: spazi.m,
    backgroundColor: colori.carta,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colori.linea,
  },
});
