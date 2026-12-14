import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { LIVELLI_CON_CORSO, ORDINE_LIVELLI, type Livello } from '@/content';
import { DOMANDE_INGRESSO, type DomandaIngresso } from '@/content/ingresso';
import { DOMANDE_TEST_INGRESSO, livelloStimato, prossimaDomanda, type RispostaIngresso } from '@/engine/ingresso';
import { it } from '@/i18n/it';
import { useProgressi } from '@/progress/store';
import { Barra, Icona, Mano, Pulsante } from '@/ui/componenti';
import { conferma } from '@/ui/Pagina';
import { colori, raggi, spazi, testo } from '@/ui/tema';

type Fase = { nome: 'intro' } | { nome: 'domande'; domanda: DomandaIngresso } | { nome: 'risultato'; livello: Livello };

/** Placement test: 15 questions that adapt to the answers, then the estimated level. */
export default function Ingresso() {
  const insets = useSafeAreaInsets();
  const [risposte, setRisposte] = useState<RispostaIngresso[]>([]);
  const [fase, setFase] = useState<Fase>({ nome: 'intro' });
  const applica = useProgressi((s) => s.applicaIngresso);
  const segnaBenvenuto = useProgressi((s) => s.segnaBenvenuto);
  const t = it.ingresso;

  const esci = () => {
    segnaBenvenuto();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const rispondi = (d: DomandaIngresso, indice: number | null) => {
    void Haptics.selectionAsync();
    const nuove = [...risposte, { id: d.id, livello: d.livello, giusta: indice === d.corretta }];
    setRisposte(nuove);
    const prossima = prossimaDomanda(nuove, DOMANDE_INGRESSO);
    setFase(prossima ? { nome: 'domande', domanda: prossima } : { nome: 'risultato', livello: livelloStimato(nuove) });
  };

  const pagina = (contenuto: React.ReactNode, fondo: React.ReactNode, intestazione?: React.ReactNode) => (
    <View style={[st.pagina, { paddingTop: insets.top + spazi.s, paddingBottom: Math.max(insets.bottom, spazi.l) }]}>
      {intestazione}
      <ScrollView contentContainerStyle={st.contenuto}>{contenuto}</ScrollView>
      <View style={st.fondo}>{fondo}</View>
    </View>
  );

  if (fase.nome === 'intro') {
    return pagina(
      <>
        <Mano size={44}>{t.titolo}</Mano>
        <Text style={testo.corpo}>{t.intro}</Text>
        <View style={st.consiglio}>
          <Icona name="bulb-outline" size={20} color={colori.penna} />
          <Text style={[testo.corpo, { flex: 1 }]}>{t.consiglio}</Text>
        </View>
      </>,
      <>
        <Pulsante titolo={t.inizia} onPress={() => setFase({ nome: 'domande', domanda: prossimaDomanda([], DOMANDE_INGRESSO)! })} />
        <Pulsante titolo={it.corso.annulla} variante="testo" onPress={esci} />
      </>,
      <View style={{ height: spazi.xxl }} />,
    );
  }

  if (fase.nome === 'domande') {
    const d = fase.domanda;
    const n = risposte.length + 1;
    const frase = d.domanda.includes('___');
    return pagina(
      <>
        <Text style={[testo.piccolo, { fontWeight: '600' }]}>{t.consegna}</Text>
        <Text accessibilityLanguage="en-US" style={frase ? testo.inglese : [testo.corpo, { fontWeight: '700', fontSize: 20 }]}>{d.domanda.replace('___', '_____')}</Text>
        <View style={{ gap: spazi.s, marginTop: spazi.m }}>
          {d.opzioni.map((o, i) => (
            <Pressable
              key={o}
              onPress={() => rispondi(d, i)}
              accessibilityRole="button"
              style={({ pressed }) => [st.opzione, pressed && { backgroundColor: colori.pennaChiara, borderColor: colori.penna }]}
            >
              <Text style={[testo.corpo, { fontWeight: '600' }]}>{o}</Text>
            </Pressable>
          ))}
        </View>
      </>,
      <Pulsante titolo={t.nonLoSo} variante="testo" onPress={() => rispondi(d, null)} />,
      <View style={st.barraAlta}>
        <Pressable
          onPress={() => conferma(t.esci, t.esciDettaglio, it.lezione.esciConferma, t.resta, esci, true)}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Esci dal test"
        >
          <Icona name="close" size={28} color={colori.testoTenue} />
        </Pressable>
        <Barra valore={risposte.length / DOMANDE_TEST_INGRESSO} colore={colori.verde} altezza={12} style={{ flex: 1 }} />
        <Text style={testo.piccolo}>
          {n}/{DOMANDE_TEST_INGRESSO}
        </Text>
      </View>,
    );
  }

  const { livello } = fase;
  const giuste = risposte.filter((r) => r.giusta).length;
  const ultimo = LIVELLI_CON_CORSO[LIVELLI_CON_CORSO.length - 1];
  const oltre = ORDINE_LIVELLI.indexOf(livello) > ORDINE_LIVELLI.indexOf(ultimo);
  // The wrong topics up to the level just above the estimated one: the things to review.
  const limite = ORDINE_LIVELLI.indexOf(livello) + 1;
  const daRipassare = [
    ...new Set(
      risposte
        .filter((r) => !r.giusta && ORDINE_LIVELLI.indexOf(r.livello) <= limite)
        .map((r) => DOMANDE_INGRESSO.find((d) => d.id === r.id)!.argomento),
    ),
  ].slice(0, 4);

  const vai = () => {
    applica(livello);
    router.replace('/corso');
  };

  return pagina(
    <>
      <Text style={[testo.piccolo, { fontWeight: '600', textAlign: 'center' }]}>{t.risultato}</Text>
      <View style={{ alignItems: 'center', transform: [{ rotate: '-3deg' }] }}>
        <Mano colore={colori.rosso} size={84}>
          {livello}
        </Mano>
        <Mano colore={colori.rosso} size={32}>
          {t.nomi[livello]}
        </Mano>
      </View>
      <Text style={[testo.piccolo, { textAlign: 'center' }]}>{t.giuste(giuste, risposte.length)}</Text>
      <Text style={testo.corpo}>{t.descrizioni[livello]}</Text>
      {oltre && <Text style={testo.corpo}>{t.oltreIlCorso(livello, ultimo)}</Text>}
      {daRipassare.length > 0 && (
        <View style={st.ripasso}>
          <Text style={[testo.corpo, { fontWeight: '700' }]}>{t.daRipassare}</Text>
          {daRipassare.map((a) => (
            <Text key={a} style={testo.corpo}>
              • {a}
            </Text>
          ))}
        </View>
      )}
    </>,
    <Pulsante titolo={livello === 'A1' || oltre ? t.vaiAlCorso : t.iniziaDa(livello)} onPress={vai} />,
    <View style={{ height: spazi.xxl }} />,
  );
}

const st = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: colori.carta },
  // The text starts to the right of the notebook's red margin line.
  contenuto: { paddingLeft: spazi.xl, paddingRight: spazi.xl, gap: spazi.m, paddingBottom: spazi.xl, flexGrow: 1 },
  fondo: { paddingHorizontal: spazi.xl, gap: spazi.s },
  barraAlta: { flexDirection: 'row', alignItems: 'center', gap: spazi.l, paddingHorizontal: spazi.l, paddingBottom: spazi.l },
  consiglio: { flexDirection: 'row', gap: spazi.s, alignItems: 'flex-start', marginTop: spazi.s },
  opzione: {
    borderWidth: 2,
    borderColor: colori.linea,
    borderRadius: raggi.medio,
    paddingVertical: 14,
    paddingHorizontal: spazi.l,
    backgroundColor: colori.bianco,
  },
  ripasso: { gap: spazi.xs, marginTop: spazi.s, padding: spazi.l, backgroundColor: colori.pennaChiara, borderRadius: raggi.medio },
});
