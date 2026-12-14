import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SOGLIA_TEST_UNITA, UNITA, eserciziTestUnita, prossimoPasso, testAperto, unitaPerId } from '@/content';
import { primoColpo, type Sessione } from '@/engine/sessione';
import { it } from '@/i18n/it';
import { giornoLocale, serieDaMostrare } from '@/progress/logica';
import { useProgressi } from '@/progress/store';
import { Icona, Mano, Pulsante } from '@/ui/componenti';
import { SessioneEsercizi } from '@/ui/esercizi/SessioneEsercizi';
import { conferma } from '@/ui/Pagina';
import { Risultato } from '@/ui/Risultato';
import { colori, spazi, testo } from '@/ui/tema';

type Fase = { nome: 'intro' } | { nome: 'domande' } | { nome: 'fine'; xp: number; superato: boolean; giuste: number; livelloPrima: string };

/** End-of-unit test: 10 exercises from the lessons, only once; with 70% the next unit unlocks. */
export default function TestUnita() {
  const { unita: id } = useLocalSearchParams<{ unita: string }>();
  const unita = unitaPerId(id);
  const insets = useSafeAreaInsets();
  const [esercizi, setEsercizi] = useState(() => (unita ? eserciziTestUnita(unita) : []));
  const [fase, setFase] = useState<Fase>({ nome: 'intro' });
  const completaTestUnita = useProgressi((s) => s.completaTestUnita);
  const serie = useProgressi((s) => s.serie);
  const livello = useProgressi((s) => s.livello);
  // Checked once on opening (as in the Course list): passing the test must not kick you out.
  const [aperto] = useState(() => !!unita && testAperto(unita.id, useProgressi.getState()));

  if (!unita || !aperto) return <Redirect href="/corso" />;
  const t = it.test;

  if (fase.nome === 'intro') {
    return (
      <View style={[st.pagina, { paddingTop: insets.top + spazi.xxl, paddingBottom: Math.max(insets.bottom, spazi.l) }]}>
        <ScrollView contentContainerStyle={st.intro}>
          <Text style={[testo.piccolo, { fontWeight: '600', color: colori.penna }]}>{it.corso.unitaDi(unita.corso.livello, unita.numero)}</Text>
          <Text style={testo.titolo}>{unita.titolo}</Text>
          <Mano size={36}>{t.titolo(unita.numero)}</Mano>
          <Text style={testo.corpo}>{t.intro(esercizi.length)}</Text>
          <View style={st.soglia}>
            <Icona name="flag" size={20} color={colori.verde} />
            <Text style={[testo.corpo, { flex: 1 }]}>{t.soglia}</Text>
          </View>
        </ScrollView>
        <View style={{ gap: spazi.s, paddingHorizontal: spazi.xl }}>
          <Pulsante titolo={t.inizia} onPress={() => setFase({ nome: 'domande' })} />
          <Pulsante titolo={it.corso.annulla} variante="testo" onPress={() => router.back()} />
        </View>
      </View>
    );
  }

  if (fase.nome === 'domande') {
    return (
      <View style={{ flex: 1, backgroundColor: colori.carta }}>
        <SessioneEsercizi
          esercizi={esercizi}
          unaVolta
          onEsci={() => conferma(t.esci, t.esciDettaglio, it.lezione.esciConferma, t.resta, () => router.back(), true)}
          onFine={(s: Sessione) => {
            const giuste = primoColpo(s);
            const livelloPrima = useProgressi.getState().livello;
            const { xp, superato } = completaTestUnita(unita.id, giuste, s.totale);
            setFase({ nome: 'fine', xp, superato, giuste, livelloPrima });
          }}
        />
      </View>
    );
  }

  const totale = esercizi.length;
  const minimo = Math.ceil((totale * SOGLIA_TEST_UNITA) / 100);
  const dopo = UNITA[unita.posizione + 1];
  const passo = prossimoPasso(useProgressi.getState());
  const righe = fase.superato
    ? [t.giuste(fase.giuste, totale), dopo ? t.apreUnita(`${it.corso.unitaDi(dopo.corso.livello, dopo.numero)}, ${dopo.titolo}`) : null, livello !== fase.livelloPrima ? t.livelloNuovo(livello) : null]
    : [t.giuste(fase.giuste, totale), t.serve(minimo, totale)];

  return (
    <Risultato
      titolo={fase.superato ? t.superato : t.nonSuperato}
      riga={righe.filter(Boolean).join('\n')}
      xp={fase.xp}
      serie={serieDaMostrare(serie, giornoLocale())}
      azioni={
        fase.superato
          ? [
              ...(passo?.tipo === 'lezione' ? [{ titolo: t.prossima, onPress: () => router.replace(`/lezione/${passo.lezione.id}`) }] : []),
              { titolo: t.torna, onPress: () => router.back(), variante: passo?.tipo === 'lezione' ? ('testo' as const) : ('pieno' as const) },
            ]
          : [
              {
                titolo: t.riprova,
                onPress: () => {
                  setEsercizi(eserciziTestUnita(unita));
                  setFase({ nome: 'domande' });
                },
              },
              { titolo: t.torna, onPress: () => router.back(), variante: 'testo' as const },
            ]
      }
    />
  );
}

const st = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: colori.carta },
  // The text starts to the right of the notebook's red margin line.
  intro: { paddingLeft: spazi.xl, paddingRight: spazi.xl, gap: spazi.m, paddingBottom: spazi.xl },
  soglia: { flexDirection: 'row', gap: spazi.s, alignItems: 'flex-start', marginTop: spazi.s },
});
