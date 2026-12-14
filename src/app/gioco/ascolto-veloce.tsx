import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import * as Haptics from 'expo-haptics';
import { fermaVoce, useVoce } from '@/ai/statoVoce';
import type { Pezzo } from '@/ai/voce-logica';
import { DOMANDE_ASCOLTO, giroAscolto, paroleDisponibili, punteggioAscolto, puntiAscolto, type DomandaAscolto } from '@/giochi/logica';
import { it } from '@/i18n/it';
import { useProgressi } from '@/progress/store';
import { ScaricaVoce } from '@/ui/Ascolta';
import { Icona, Mano, Pulsante } from '@/ui/componenti';
import { Contatore, Partite, SchermoGioco, type FinePartita } from '@/ui/giochi/SchermoGioco';
import { colori, raggi, spazi, testo } from '@/ui/tema';

export default function AscoltoVeloce() {
  const fase = useVoce((s) => s.fase);
  useEffect(() => {
    void useVoce.getState().controlla();
    return fermaVoce;
  }, []);
  if (fase !== 'pronta') {
    return (
      <SchermoGioco titolo={it.giochi.elenco.ascolto.titolo} inCorso={false}>
        <ScaricaVoce messaggio={it.ascolto.serveVoce} />
      </SchermoGioco>
    );
  }
  return <Partite gioco="ascolto" Partita={PartitaAscolto} />;
}

/** The words alternate between the woman's and the man's voice. */
const pezzo = (d: DomandaAscolto, i: number): Pezzo => ({ testo: d.parola.en, voce: i % 2 ? 'M1' : 'F1' });

type Risposta = { scelta: number; punti: number };

const adesso = () => Date.now();

function PartitaAscolto({ onFine }: { onFine: (f: FinePartita) => void }) {
  const [giro] = useState(() => {
    return giroAscolto(paroleDisponibili(useProgressi.getState()), DOMANDE_ASCOLTO);
  });
  const [iniziata, setIniziata] = useState(false);
  const [indice, setIndice] = useState(0);
  const [ascolti, setAscolti] = useState(0);
  const [risposta, setRisposta] = useState<Risposta | null>(null);
  const [punti, setPunti] = useState(0);
  const [giuste, setGiuste] = useState(0);
  /** When the voice started saying the word: time is counted from there. */
  const partenza = useRef<number | null>(null);
  const domanda = giro[indice];
  const idAudio = `veloce-${indice}-${ascolti}`;
  const parla = useVoce((s) => s.inCorso?.id === idAudio && s.inCorso.stato === 'parla');
  const prepara = useVoce((s) => s.inCorso?.id === idAudio && s.inCorso.stato === 'prepara');
  const [pronta, setPronta] = useState(false);

  // The audio for all the words is prepared straight away, while the instructions are read.
  useEffect(() => {
    useVoce.getState().prepara(giro.map(pezzo));
  }, [giro]);

  // Each new word (or "Listen again") plays on its own. When the voice starts speaking one can answer
  // and the timer starts; if the voice does not start, after 3 seconds one can answer anyway.
  useEffect(() => {
    if (!iniziata) return;
    const smetti = useVoce.subscribe((v) => {
      if (v.inCorso?.id !== idAudio || v.inCorso.stato !== 'parla') return;
      partenza.current ??= adesso();
      setPronta(true);
    });
    void useVoce.getState().ascolta(idAudio, [pezzo(domanda, indice)]);
    const t = setTimeout(() => setPronta(true), 3000);
    return () => {
      smetti();
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iniziata, idAudio]);

  const scegli = (i: number) => {
    if (risposta || !pronta) return;
    const giusta = i === domanda.corretta;
    const p = puntiAscolto(giusta, partenza.current === null ? 0 : adesso() - partenza.current);
    setRisposta({ scelta: i, punti: p });
    setPunti((x) => x + p);
    if (giusta) setGiuste((g) => g + 1);
    void Haptics.notificationAsync(giusta ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
  };

  const avanti = () => {
    if (indice + 1 >= giro.length) {
      onFine({ punteggio: punteggioAscolto(punti, giro.length), riga: it.giochi.ascoltoFine(giuste, giro.length) });
      return;
    }
    partenza.current = null;
    setPronta(false);
    setRisposta(null);
    setAscolti(0);
    setIndice(indice + 1);
  };

  // Right answer: it moves on by itself.
  useEffect(() => {
    if (!risposta || risposta.punti === 0) return;
    const t = setTimeout(avanti, 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [risposta]);

  if (!iniziata) {
    return (
      <SchermoGioco titolo={it.giochi.elenco.ascolto.titolo} inCorso={false} fondo={<Pulsante titolo={it.giochi.via} icona="headset" onPress={() => setIniziata(true)} />}>
        <View style={st.intro}>
          <Mano size={40}>{it.giochi.elenco.ascolto.titolo}</Mano>
          <Text style={[testo.corpo, { textAlign: 'center' }]}>{it.giochi.ascoltoConsegna}</Text>
        </View>
      </SchermoGioco>
    );
  }

  const sbagliata = risposta && risposta.punti === 0;
  return (
    <SchermoGioco
      titolo={it.giochi.ascoltoN(indice + 1, giro.length)}
      destra={<Contatore testo={String(punti)} icona="star" />}
      fondo={sbagliata ? <Pulsante titolo={it.giochi.continua} variante="rosso" onPress={avanti} /> : undefined}
    >
      <View style={st.altoparlante}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={it.giochi.riascolta}
          onPress={() => setAscolti((n) => n + 1)}
          style={({ pressed }) => [st.grande, parla && st.grandeAttivo, pressed && { transform: [{ scale: 0.95 }] }]}
        >
          {prepara ? <ActivityIndicator size="large" color={colori.bianco} /> : <Icona name="volume-high" size={44} color={colori.bianco} />}
        </Pressable>
        <Text style={testo.piccolo}>{prepara ? it.voce.preparando : it.giochi.riascolta}</Text>
      </View>

      <View style={st.opzioni}>
        {domanda.opzioni.map((o, i) => {
          const giusta = !!risposta && i === domanda.corretta;
          const scelta = risposta?.scelta === i;
          return (
            <Pressable
              key={o}
              onPress={() => scegli(i)}
              disabled={!!risposta || !pronta}
              accessibilityRole="button"
              style={({ pressed }) => [
                st.opzione,
                !pronta && { opacity: 0.5 },
                giusta && st.opzioneGiusta,
                scelta && !giusta && st.opzioneSbagliata,
                pressed && { transform: [{ scale: 0.97 }] },
              ]}
            >
              <Text style={[st.opzioneTesto, giusta && { color: colori.verde }, scelta && !giusta && { color: colori.rosso, textDecorationLine: 'line-through' }]}>{o}</Text>
              {giusta && scelta && <Text style={st.punti}>{it.giochi.punti(risposta.punti)}</Text>}
            </Pressable>
          );
        })}
      </View>

      {sbagliata && (
        <Text style={[testo.corpo, { color: colori.rosso, fontWeight: '600' }]} accessibilityLiveRegion="polite">
          {it.giochi.era(domanda.parola.en, domanda.parola.it)}
        </Text>
      )}
    </SchermoGioco>
  );
}

const st = StyleSheet.create({
  intro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spazi.l },
  altoparlante: { alignItems: 'center', gap: spazi.s, paddingVertical: spazi.m },
  grande: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colori.penna,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colori.penna,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  grandeAttivo: { transform: [{ scale: 1.06 }] },
  opzioni: { gap: spazi.s },
  opzione: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
    paddingHorizontal: spazi.l,
    borderRadius: raggi.medio,
    borderWidth: 1.5,
    borderColor: colori.linea,
    backgroundColor: colori.bianco,
  },
  opzioneGiusta: { borderColor: colori.verde, backgroundColor: colori.verdeChiaro },
  opzioneSbagliata: { borderColor: colori.rosso, backgroundColor: colori.rossoChiaro },
  opzioneTesto: { fontSize: 19, fontWeight: '600', color: colori.testo },
  punti: { fontSize: 17, fontWeight: '800', color: colori.verde },
});
