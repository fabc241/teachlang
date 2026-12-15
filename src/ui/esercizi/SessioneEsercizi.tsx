import React, { useEffect, useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text } from '@/ui/Testo';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { consegna, type Esercizio } from '@/content';
import { accettataDalloStudente, type Esito } from '@/engine/check';
import { avanzamento, finita, nuovaSessione, riprovaSubito, rispondi, rispondiUnaVolta, type Sessione } from '@/engine/sessione';
import { rispostaPronta, valuta, type Risposta } from '@/engine/valuta';
import { it } from '@/i18n/it';
import { Barra, Icona, Mano, Pulsante, Riga } from '../componenti';
import { colori, spazi, testo } from '../tema';
import { useVoce } from '@/ai/statoVoce';
import { conMicrofono, rispostaInInglese } from '@/engine/audio';
import { PulsanteAscolta } from '../Ascolta';
import { EsitoParlato, LeggiView, RispondiView } from './Parlato';
import { AscoltaView, CompletaView, DettatoView, RiordinaView, SceltaView, TraduciView } from './TipiEsercizio';
import { useIndietroAndroid } from '../indietroAndroid';

/**
 * Runs a set of exercises: instructions, answer, check, correction.
 * Wrong exercises go back to the end until they are all right; with `unaVolta` (the tests)
 * each exercise is done only once.
 */
export function SessioneEsercizi({
  esercizi,
  onEsci,
  onFine,
  unaVolta = false,
  puoDireGiusta,
  onDettaGiusta,
}: {
  esercizi: Esercizio[];
  onEsci: () => void;
  onFine: (s: Sessione) => void;
  unaVolta?: boolean;
  /**
   * Exercises whose solution was written by the Prof (AI translations): if the answer turns out wrong,
   * the student can say it was right. Never used in the course exercises.
   */
  puoDireGiusta?: (e: Esercizio) => boolean;
  onDettaGiusta?: (e: Esercizio, risposta: Risposta | null) => void;
}) {
  useIndietroAndroid(onEsci);
  const insets = useSafeAreaInsets();
  const altezzaSchermo = useWindowDimensions().height;
  const [sessione, setSessione] = useState(() => nuovaSessione(esercizi.length));
  const [risposta, setRisposta] = useState<Risposta | null>(null);
  const [esito, setEsito] = useState<Esito | null>(null);
  const [tentativo, setTentativo] = useState(0);
  const [comparsa] = useState(() => new Animated.Value(0));
  // With the voice downloaded, after checking the right sentence can be listened to.
  const voce = useVoce((s) => s.fase);
  useEffect(() => {
    void useVoce.getState().controlla();
  }, []);

  const indice = sessione.coda[0];
  const esercizio = esercizi[indice];

  useEffect(() => {
    Animated.timing(comparsa, { toValue: esito ? 1 : 0, duration: esito ? 220 : 0, useNativeDriver: true }).start();
  }, [esito, comparsa]);

  if (esercizio === undefined) return null;

  const verifica = (r: Risposta | null = risposta) => {
    if (esito || !r || !rispostaPronta(r)) return;
    const e = valuta(esercizio, r);
    setEsito(e);
    void Haptics.notificationAsync(e.corretto ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
  };

  const continua = () => {
    if (!esito) return;
    const prossima = (unaVolta ? rispondiUnaVolta : rispondi)(sessione, esito.corretto);
    if (finita(prossima)) {
      onFine(prossima);
      return;
    }
    setSessione(prossima);
    setRisposta(null);
    setEsito(null);
    setTentativo((t) => t + 1);
  };

  /** "My answer was right": it counts as right first time (it has not been recorded yet). */
  const diciGiusta = () => {
    if (!esito || esito.corretto) return;
    setEsito(accettataDalloStudente(esito));
    onDettaGiusta?.(esercizio, risposta);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };
  const mostraDiciGiusta = !!esito && !esito.corretto && !esito.parlato && !!puoDireGiusta?.(esercizio);

  /** Speaking: the student has finished speaking, checking happens straight away. */
  const invia = (r: Risposta) => {
    setRisposta(r);
    verifica(r);
  };

  /** Wrong speaking: retry straight away (it counts as an error, but does not go to the end of the queue). */
  const riprova = () => {
    setSessione(riprovaSubito(sessione));
    setRisposta(null);
    setEsito(null);
    setTentativo((t) => t + 1);
  };

  const props = { bloccato: !!esito, onRisposta: setRisposta, onInvio: () => verifica(), esito };
  const propsParlato = { bloccato: !!esito, invia, esito };
  const vista = (() => {
    switch (esercizio.tipo) {
      case 'scelta':
        return <SceltaView esercizio={esercizio} {...props} />;
      case 'completa':
        return <CompletaView esercizio={esercizio} {...props} />;
      case 'traduci':
        return <TraduciView esercizio={esercizio} {...props} />;
      case 'riordina':
        return <RiordinaView esercizio={esercizio} {...props} />;
      case 'dettato':
        return <DettatoView esercizio={esercizio} {...props} />;
      case 'ascolta':
        return <AscoltaView esercizio={esercizio} {...props} />;
      case 'leggi':
        return <LeggiView esercizio={esercizio} {...propsParlato} />;
      case 'rispondi':
        return <RispondiView esercizio={esercizio} {...propsParlato} />;
    }
  })();

  const giaSbagliato = sessione.sbagliati.includes(indice);
  const parlato = conMicrofono(esercizio);
  const lodi = it.lezione.giusto;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[st.barraAlta, { paddingTop: insets.top + spazi.s }]}>
        <Pressable onPress={onEsci} hitSlop={12} accessibilityRole="button" accessibilityLabel="Esci dalla lezione">
          <Icona name="close" size={28} color={colori.testoTenue} />
        </Pressable>
        <Barra valore={avanzamento(sessione)} colore={colori.verde} altezza={12} style={{ flex: 1 }} />
      </View>

      <ScrollView contentContainerStyle={st.corpo} keyboardShouldPersistTaps="handled">
        <View style={st.consegna}>
          {giaSbagliato && <Icona name="refresh" size={16} color={colori.rosso} />}
          <Text style={[testo.piccolo, { fontWeight: '600' }, giaSbagliato && { color: colori.rosso }]}>{consegna(esercizio)}</Text>
        </View>
        <View key={`${indice}-${tentativo}`}>{vista}</View>
      </ScrollView>

      {parlato && !esito ? (
        <View style={{ height: Math.max(insets.bottom, spazi.l) }} />
      ) : (
      <View style={[st.fondo, { paddingBottom: Math.max(insets.bottom, spazi.l) }, esito && (esito.corretto ? st.fondoGiusto : st.fondoSbagliato)]}>
        {/* With very large text the explanation can be long: it scrolls, and Continue always stays visible. */}
        <ScrollView style={{ maxHeight: altezzaSchermo * 0.45, flexGrow: 0 }} bounces={false}>
        {esito && esito.parlato && (
          <Animated.View
            style={{ opacity: comparsa, transform: [{ translateY: comparsa.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}
            accessibilityLiveRegion="polite"
          >
            <EsitoParlato esito={esito} rispondi={esercizio.tipo === 'rispondi'} lode={indice + tentativo} />
            {esercizio.spiegazione && <Text style={[testo.corpo, { marginTop: spazi.s }]}>{esercizio.spiegazione}</Text>}
          </Animated.View>
        )}
        {esito && !esito.parlato && (
          <Animated.View
            style={{ gap: spazi.xs, opacity: comparsa, transform: [{ translateY: comparsa.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}
            accessibilityLiveRegion="polite"
          >
            {esito.tua ? (
              <>
                <Mano colore={colori.verde} size={34}>
                  {it.eserciziIA.contataGiusta}
                </Mano>
                <Text style={[testo.corpo, { color: colori.verde }]}>
                  {it.eserciziIA.ilProfAveva} <Text style={{ fontWeight: '700' }}>{esito.atteso}</Text>
                </Text>
              </>
            ) : esito.corretto ? (
              <>
                <Mano colore={colori.verde} size={34}>
                  {lodi[(indice + tentativo) % lodi.length]}
                </Mano>
                {esito.quasi && (
                  <Text style={[testo.corpo, { color: colori.verde }]}>
                    {it.lezione.quasi} <Text style={{ fontWeight: '700' }}>{esito.atteso}</Text>
                  </Text>
                )}
                {!esito.quasi && rispostaInInglese(esercizio) && voce === 'pronta' && (
                  <Riga style={st.rigaAscolta}>
                    <Text style={[testo.corpo, { color: colori.verde, fontWeight: '600', flex: 1 }]}>{esito.atteso}</Text>
                    <PulsanteAscolta testo={esito.atteso} colore={colori.verde} />
                  </Riga>
                )}
              </>
            ) : (
              <>
                <Mano colore={colori.rosso} size={34}>
                  {it.lezione.sbagliato}
                </Mano>
                <Text style={[testo.corpo, { color: colori.rosso }]}>{it.lezione.rispostaGiusta}</Text>
                <Riga style={st.rigaAscolta}>
                  <Text style={[testo.corpo, { color: colori.rosso, fontWeight: '700', fontSize: 19, flex: 1 }]}>{esito.atteso}</Text>
                  {rispostaInInglese(esercizio) && <PulsanteAscolta testo={esito.atteso} soloSePronta colore={colori.rosso} />}
                </Riga>
                {mostraDiciGiusta && <Text style={testo.piccolo}>{it.eserciziIA.altriModi}</Text>}
              </>
            )}
            {esercizio.spiegazione && <Text style={[testo.corpo, { marginTop: spazi.xs }]}>{esercizio.spiegazione}</Text>}
            {!esito.corretto && !unaVolta && <Text style={[testo.piccolo, { marginTop: spazi.xs }]}>{it.lezione.riproveraiDopo}</Text>}
          </Animated.View>
        )}
        </ScrollView>
        {esito && parlato && !esito.corretto ? (
          <Riga style={[st.rigaPulsanti, { marginTop: spazi.m }]}>
            <Pulsante titolo={it.parlato.riprova} icona="mic" variante="contorno" onPress={riprova} style={{ flex: 1 }} />
            <Pulsante titolo={it.lezione.continua} variante="rosso" onPress={continua} style={{ flex: 1 }} />
          </Riga>
        ) : mostraDiciGiusta ? (
          <View style={{ gap: spazi.s, marginTop: spazi.m }}>
            <Pulsante titolo={it.lezione.continua} variante="rosso" onPress={continua} />
            <Pulsante titolo={it.eserciziIA.eraGiusta} icona="checkmark" variante="contorno" onPress={diciGiusta} />
          </View>
        ) : esito ? (
          <Pulsante titolo={it.lezione.continua} variante={esito.corretto ? 'verde' : 'rosso'} onPress={continua} style={{ marginTop: spazi.m }} />
        ) : (
          <Pulsante titolo={it.lezione.verifica} onPress={() => verifica()} disabilitato={!rispostaPronta(risposta)} />
        )}
      </View>
      )}
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  barraAlta: { flexDirection: 'row', alignItems: 'center', gap: spazi.l, paddingHorizontal: spazi.l, paddingBottom: spazi.m },
  corpo: { padding: spazi.xl, gap: spazi.l, flexGrow: 1 },
  consegna: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rigaAscolta: { flexDirection: 'row', alignItems: 'center', gap: spazi.s },
  rigaPulsanti: { flexDirection: 'row', gap: spazi.m },
  fondo: {
    paddingHorizontal: spazi.xl,
    paddingTop: spazi.l,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colori.linea,
    backgroundColor: colori.carta,
  },
  fondoGiusto: { backgroundColor: colori.verdeChiaro, borderTopColor: colori.verde },
  fondoSbagliato: { backgroundColor: colori.rossoChiaro, borderTopColor: colori.rosso },
});
