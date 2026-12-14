// The speaking exercises: "Read aloud" and "Answer aloud".
// The student taps the microphone and speaks; the recording stops by itself when they stop.
// Whisper transcribes (on the phone), the score colours each word: green right, orange almost,
// red to repeat. Checking starts by itself, without the "Check" button.

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { apriImpostazioni, MICROFONO_SIMULATO, useMicrofono } from '@/ai/microfono';
import { nienteSentito, type Punteggio, type Sentito, type StatoParola } from '@/ai/scoring';
import { useParlato } from '@/ai/statoParlato';
import { useVoce } from '@/ai/statoVoce';
import type { Esito } from '@/engine/check';
import type { LeggiAdAltaVoce, RispondiAVoce } from '@/content';
import { pezziEsercizio, voceDi } from '@/engine/audio';
import type { Risposta } from '@/engine/valuta';
import { it } from '@/i18n/it';
import { PulsanteAscolta } from '../Ascolta';
import { Icona, Mano, Pulsante } from '../componenti';
import { colori, raggi, spazi, testo } from '../tema';

type Props<E> = {
  esercizio: E;
  bloccato: boolean;
  /** Delivers what the student said: checking starts straight away. */
  invia: (r: Risposta) => void;
  esito?: Esito | null;
};

const COLORE: Record<StatoParola, string> = {
  giusta: colori.verde,
  quasi: colori.arancione,
  sbagliata: colori.rosso,
  mancante: colori.rosso,
};

/** The sentence with each word coloured according to how it was said. */
export function FraseColorata({ punteggio, size = 24 }: { punteggio: Punteggio; size?: number }) {
  return (
    <Text accessibilityLanguage="en-US" style={[testo.inglese, { fontSize: size, lineHeight: size * 1.35 }]} accessibilityLabel={descrizione(punteggio)}>
      {punteggio.parole.map((p, i) => (
        <Text key={i}>
          {i > 0 && ' '}
          <Text
            style={[
              { color: p.segno ? colori.testo : COLORE[p.stato], fontWeight: '700' },
              (p.stato === 'sbagliata' || p.stato === 'mancante') && !p.segno && st.daRipetere,
              p.stato === 'quasi' && !p.segno && st.quasi,
            ]}
          >
            {p.testo}
          </Text>
        </Text>
      ))}
    </Text>
  );
}

/** For VoiceOver: "How, giusta. old, da ripetere…" ("How, right. old, to repeat…"). */
function descrizione(p: Punteggio) {
  return p.parole
    .filter((x) => !x.segno)
    .map((x) => `${x.testo}, ${x.stato === 'giusta' ? it.parlato.legenda.giusta : x.stato === 'quasi' ? it.parlato.legenda.quasi : it.parlato.legenda.sbagliata}`)
    .join('. ');
}

export function Legenda() {
  return (
    <View style={st.legenda} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {(['giusta', 'quasi', 'sbagliata'] as const).map((s) => (
        <View key={s} style={st.voceLegenda}>
          <View style={[st.pallino, { backgroundColor: COLORE[s] }]} />
          <Text style={testo.piccolo}>{it.parlato.legenda[s]}</Text>
        </View>
      ))}
    </View>
  );
}

/** The volume bars while speaking. */
function Volume({ volume }: { volume: number }) {
  const altezze = [0.55, 0.8, 1, 0.8, 0.55];
  return (
    <View style={st.volume}>
      {altezze.map((h, i) => (
        <View key={i} style={[st.barraVolume, { height: 6 + 30 * Math.max(0.08, Math.min(1, volume * h * (1.1 - Math.abs(i - 2) * 0.05))) }]} />
      ))}
    </View>
  );
}

type Fase = 'pronto' | 'capisco' | 'niente' | 'errore';

/**
 * An exercise's microphone: tap to speak, tap again (or stop speaking) to finish.
 * `simulazione`: the text the student "says" in the browser preview.
 */
export function Registratore({ simulazione, onSentito, info }: { simulazione: string; onSentito: (s: Sentito) => void; info: Record<string, string | number> }) {
  const [fase, setFase] = useState<Fase>('pronto');
  const montato = useRef(true);
  useEffect(
    () => () => {
      montato.current = false;
    },
    [],
  );

  const onFine = useCallback(
    async (uri: string | null) => {
      if (!uri) return setFase('errore');
      setFase('capisco');
      try {
        const sentito = await useParlato.getState().ascolta(uri, info);
        if (!montato.current) return;
        if (nienteSentito(sentito)) return setFase('niente');
        setFase('pronto');
        onSentito(sentito);
      } catch {
        if (montato.current) setFase('errore');
      }
    },
    [info, onSentito],
  );
  const mic = useMicrofono(onFine);
  const [pulsa] = useState(() => new Animated.Value(0));
  const registra = mic.stato === 'registra';

  useEffect(() => {
    Animated.timing(pulsa, { toValue: registra ? mic.volume : 0, duration: 100, useNativeDriver: true }).start();
  }, [mic.volume, registra, pulsa]);

  if (mic.stato === 'permesso-negato') {
    return (
      <View style={[st.riquadro, { alignItems: 'stretch' }]}>
        <Text style={[testo.corpo, { fontWeight: '600' }]}>{it.parlato.permessoNegato}</Text>
        <Pulsante titolo={it.parlato.apriImpostazioni} icona="settings-outline" onPress={apriImpostazioni} />
      </View>
    );
  }

  const capisco = fase === 'capisco';
  const tocca = () => {
    if (capisco) return;
    if (registra) return void mic.ferma();
    useVoce.getState().ferma();
    setFase('pronto');
    void mic.avvia(simulazione);
  };
  const messaggio = registra
    ? it.parlato.parla
    : mic.stato === 'avvio'
      ? it.parlato.avvio
      : capisco
        ? it.parlato.capisco
        : fase === 'niente'
          ? it.parlato.nienteSentito
          : fase === 'errore' || mic.stato === 'errore'
            ? mic.stato === 'errore'
              ? it.parlato.erroreMicrofono
              : it.parlato.erroreTrascrizione
            : it.parlato.tocca;
  const problema = fase === 'niente' || fase === 'errore' || mic.stato === 'errore';

  return (
    <View style={st.registratore}>
      <View style={st.cerchio}>
        <Animated.View
          pointerEvents="none"
          style={[st.alone, { transform: [{ scale: pulsa.interpolate({ inputRange: [0, 1], outputRange: [1, 1.45] }) }], opacity: registra ? 0.25 : 0 }]}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={registra ? it.parlato.ferma : it.parlato.microfono}
          accessibilityHint={registra ? undefined : it.parlato.tocca}
          onPress={tocca}
          disabled={capisco || mic.stato === 'avvio'}
          style={({ pressed }) => [st.mic, registra && st.micAcceso, pressed && { transform: [{ scale: 0.95 }] }]}
        >
          {capisco || mic.stato === 'avvio' ? (
            <ActivityIndicator size="large" color={colori.bianco} />
          ) : (
            <Icona name={registra ? 'stop' : 'mic'} size={46} color={colori.bianco} />
          )}
        </Pressable>
      </View>
      {registra ? <Volume volume={mic.volume} /> : <View style={{ height: 36 }} />}
      <Text style={[testo.corpo, st.messaggio, problema && { color: colori.rosso }]} accessibilityLiveRegion="polite">
        {messaggio}
      </Text>
      {registra && <Text style={testo.piccolo}>{it.parlato.fermaQuando}</Text>}
      {MICROFONO_SIMULATO && !registra && <Text style={[testo.piccolo, { color: colori.rosso, textAlign: 'center' }]}>{it.parlato.simulato}</Text>}
    </View>
  );
}

/** If the English voice is there, it reads the question as soon as the exercise appears. */
function useLeggiSubito(id: string, attivo: boolean, testoDaLeggere: string, voce: 'F1' | 'M1') {
  const fase = useVoce((s) => s.fase);
  useEffect(() => {
    if (!attivo || fase !== 'pronta') return;
    void useVoce.getState().ascolta(`dom-${id}`, [{ testo: testoDaLeggere, voce }]);
    // Only once, when the exercise appears (or as soon as the voice is ready).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, fase === 'pronta']);
}

// ───────── Read aloud ─────────
export function LeggiView({ esercizio, bloccato, invia, esito }: Props<LeggiAdAltaVoce>) {
  const voce = voceDi(esercizio.voce);
  const pezzi = useMemo(() => pezziEsercizio(esercizio), [esercizio]);
  const info = useMemo(() => ({ esercizio: esercizio.id, parole: esercizio.testo.split(' ').length }), [esercizio]);
  const onSentito = useCallback((s: Sentito) => invia({ parlato: s }), [invia]);
  return (
    <View style={{ gap: spazi.xl }}>
      <View style={st.foglio}>
        {esito?.parlato ? <FraseColorata punteggio={esito.parlato} /> : <Text accessibilityLanguage="en-US" style={[testo.inglese, { fontSize: 24, lineHeight: 32 }]}>{esercizio.testo}</Text>}
        <Text style={testo.piccolo}>{esercizio.traduzione}</Text>
        <View style={st.riga}>
          <PulsanteAscolta pezzi={pezzi} voce={voce} />
          <Text style={[testo.piccolo, { color: colori.penna, fontWeight: '600' }]}>{it.parlato.ascoltaModello}</Text>
        </View>
      </View>
      {esito?.parlato ? <CheCosaHoSentito punteggio={esito.parlato} /> : !bloccato && <Registratore simulazione={esercizio.testo} onSentito={onSentito} info={info} />}
    </View>
  );
}

// ───────── Answer aloud ─────────
export function RispondiView({ esercizio, bloccato, invia, esito }: Props<RispondiAVoce>) {
  const voce = voceDi(esercizio.voce);
  const info = useMemo(() => ({ esercizio: esercizio.id, risposte: esercizio.risposte.length }), [esercizio]);
  const onSentito = useCallback((s: Sentito) => invia({ parlato: s }), [invia]);
  useLeggiSubito(esercizio.id, !esito, esercizio.domanda, voce);
  return (
    <View style={{ gap: spazi.xl }}>
      <View style={st.foglio}>
        <Text style={st.etichetta}>{it.parlato.domanda}</Text>
        <View style={st.riga}>
          <PulsanteAscolta testo={esercizio.domanda} voce={voce} size={26} />
          <Text accessibilityLanguage="en-US" style={[testo.inglese, { fontSize: 24, lineHeight: 32, flex: 1 }]}>{esercizio.domanda}</Text>
        </View>
        <Text style={testo.piccolo}>{esercizio.traduzione}</Text>
      </View>
      <View style={st.suggerimento}>
        <Icona name="chatbubble-ellipses-outline" size={20} color={colori.penna} />
        <Text style={[testo.corpo, { flex: 1, fontWeight: '600', color: colori.penna }]}>{esercizio.suggerimento}</Text>
      </View>
      {esito?.parlato ? (
        <View style={[st.foglio, { gap: spazi.s }]}>
          <Text style={st.etichetta}>{it.parlato.tuaRisposta}</Text>
          <FraseColorata punteggio={esito.parlato} size={22} />
          {esito.parlato.parole.some((p) => p.stato !== 'giusta') && (
            <>
              <Legenda />
              <Text style={testo.piccolo}>
                {it.parlato.hoSentito}: <Text style={{ fontStyle: 'italic', color: colori.testo }}>«{esito.parlato.sentito}»</Text>
              </Text>
            </>
          )}
        </View>
      ) : (
        !bloccato && <Registratore simulazione={esercizio.esempio} onSentito={onSentito} info={info} />
      )}
    </View>
  );
}

/** Below the sentence read: what the app heard, and the words to repeat. */
function CheCosaHoSentito({ punteggio }: { punteggio: Punteggio }) {
  const diverse = punteggio.parole.filter((p) => p.sentita);
  return (
    <View style={{ gap: spazi.s }}>
      {punteggio.parole.some((p) => p.stato !== 'giusta') && <Legenda />}
      <Text style={testo.piccolo}>
        {it.parlato.hoSentito}: <Text style={{ fontStyle: 'italic', color: colori.testo }}>«{punteggio.sentito}»</Text>
      </Text>
      {diverse.length > 0 && (
        <Text style={testo.piccolo}>
          {diverse.map((p, i) => (
            <Text key={i}>
              {i > 0 && ' · '}
              <Text style={{ fontWeight: '700', color: COLORE[p.stato] }}>{p.testo.replace(/[.,!?;:]+$/, '')}</Text> → «{p.sentita}»
            </Text>
          ))}
        </Text>
      )}
    </View>
  );
}

/** The bottom box after checking, for speaking exercises. */
export function EsitoParlato({ esito, rispondi, lode }: { esito: Esito; rispondi: boolean; lode: number }) {
  const p = esito.parlato;
  if (!p) return null;
  const colore = esito.corretto ? colori.verde : colori.rosso;
  const imperfetto = p.parole.some((x) => x.stato !== 'giusta');
  return (
    <View style={{ gap: spazi.xs }}>
      <Mano colore={colore} size={34}>
        {esito.corretto ? (p.punteggio === 100 ? it.parlato.ottimo[lode % it.parlato.ottimo.length] : it.parlato.bene) : rispondi ? it.parlato.rispostaNonCapita : it.parlato.nonCapito}
      </Mano>
      <Text style={[testo.corpo, { color: colore }]}>
        {it.parlato.pronuncia}: <Text style={{ fontWeight: '700' }}>{it.parlato.punteggio(p.punteggio)}</Text>
      </Text>
      {esito.corretto && imperfetto && <Text style={[testo.piccolo, { color: colori.arancione, fontWeight: '600' }]}>{it.parlato.quasiTutto}</Text>}
      {!esito.corretto && rispondi && (
        <>
          <Text style={[testo.corpo, { color: colori.rosso }]}>{it.parlato.unaRisposta}</Text>
          <View style={st.riga}>
            <Text style={[testo.corpo, { color: colori.rosso, fontWeight: '700', fontSize: 19, flex: 1 }]}>{esito.atteso}</Text>
            <PulsanteAscolta testo={esito.atteso} soloSePronta colore={colori.rosso} />
          </View>
        </>
      )}
      {!esito.corretto && <Text style={[testo.piccolo, { marginTop: spazi.xs }]}>{it.parlato.riprovaDopo}</Text>}
    </View>
  );
}

const st = StyleSheet.create({
  foglio: { gap: spazi.m, padding: spazi.l, borderRadius: raggi.medio, backgroundColor: colori.bianco, borderWidth: 1, borderColor: colori.linea },
  riga: { flexDirection: 'row', alignItems: 'center', gap: spazi.s },
  etichetta: { fontSize: 13, fontWeight: '700', letterSpacing: 0.4, textTransform: 'uppercase', color: colori.testoTenue },
  suggerimento: { flexDirection: 'row', alignItems: 'center', gap: spazi.s, padding: spazi.m, borderRadius: raggi.piccolo, backgroundColor: colori.pennaChiara },
  daRipetere: { textDecorationLine: 'underline', textDecorationColor: colori.rosso },
  quasi: { textDecorationLine: 'underline', textDecorationStyle: 'dotted', textDecorationColor: colori.arancione },
  legenda: { flexDirection: 'row', gap: spazi.l },
  voceLegenda: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pallino: { width: 10, height: 10, borderRadius: 5 },
  registratore: { alignItems: 'center', gap: spazi.s, paddingTop: spazi.s },
  cerchio: { width: 150, height: 150, alignItems: 'center', justifyContent: 'center' },
  alone: { position: 'absolute', width: 112, height: 112, borderRadius: 56, backgroundColor: colori.rosso },
  mic: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: colori.penna,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colori.penna,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  micAcceso: { backgroundColor: colori.rosso, shadowColor: colori.rosso },
  volume: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 36 },
  barraVolume: { width: 6, borderRadius: 3, backgroundColor: colori.rosso },
  messaggio: { textAlign: 'center', fontWeight: '600', paddingHorizontal: spazi.l },
  riquadro: { gap: spazi.m, padding: spazi.l, borderRadius: raggi.medio, backgroundColor: colori.bianco, borderWidth: 1, borderColor: colori.linea, alignItems: 'center' },
});
