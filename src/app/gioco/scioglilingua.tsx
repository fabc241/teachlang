import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import * as Haptics from 'expo-haptics';
import { SOGLIA_GIUSTO, valutaParlato, type Punteggio, type Sentito } from '@/ai/scoring';
import { esciDalParlato, useParlato } from '@/ai/statoParlato';
import { fermaVoce, useVoce } from '@/ai/statoVoce';
import { giroScioglilingua, punteggioScioglilingua } from '@/giochi/logica';
import { it } from '@/i18n/it';
import { useProgressi } from '@/progress/store';
import { PulsanteAscolta } from '@/ui/Ascolta';
import { Mano, Pulsante } from '@/ui/componenti';
import { FraseColorata, Legenda, Registratore } from '@/ui/esercizi/Parlato';
import { Contatore, Partite, SchermoGioco, type FinePartita } from '@/ui/giochi/SchermoGioco';
import { ScaricaWhisper } from '@/ui/ScaricaWhisper';
import { colori, raggi, spazi, testo } from '@/ui/tema';

export default function Scioglilingua() {
  const fase = useParlato((s) => s.fase);
  // Whisper loads straight away; leaving frees Whisper and the voice and turns off the microphone.
  useEffect(() => {
    void useParlato.getState().controlla();
    void useVoce.getState().controlla();
    return () => {
      fermaVoce();
      esciDalParlato();
    };
  }, []);
  useEffect(() => {
    if (fase === 'pronto') useParlato.getState().prepara();
  }, [fase]);

  if (fase !== 'pronto') {
    return (
      <SchermoGioco titolo={it.giochi.elenco.scioglilingua.titolo} inCorso={false}>
        <ScaricaWhisper messaggio={it.parlato.serveWhisper} />
      </SchermoGioco>
    );
  }
  return <Partite gioco="scioglilingua" Partita={PartitaScioglilingua} />;
}

function PartitaScioglilingua({ onFine }: { onFine: (f: FinePartita) => void }) {
  const [giro] = useState(() => giroScioglilingua(useProgressi.getState().livello));
  const [indice, setIndice] = useState(0);
  const [tentativi, setTentativi] = useState(0);
  const [ultimo, setUltimo] = useState<Punteggio | null>(null);
  const [migliori, setMigliori] = useState<number[]>([]);
  const s = giro[indice];
  const migliore = migliori[indice] ?? 0;
  const info = useMemo(() => ({ gioco: 'scioglilingua', id: s.id }), [s.id]);

  // With the voice downloaded, the audio of the three tongue twisters is prepared.
  const voce = useVoce((x) => x.fase);
  useEffect(() => {
    if (voce === 'pronta') useVoce.getState().prepara(giro.map((g) => ({ testo: g.en, voce: 'F1' as const })));
  }, [voce, giro]);

  const onSentito = useCallback(
    (sentito: Sentito) => {
      const p = valutaParlato(s.en, sentito);
      setUltimo(p);
      setMigliori((m) => {
        const nuovi = [...m];
        nuovi[indice] = Math.max(nuovi[indice] ?? 0, p.punteggio);
        return nuovi;
      });
      void Haptics.notificationAsync(p.punteggio >= SOGLIA_GIUSTO ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning);
    },
    [s.en, indice],
  );

  const riprova = () => {
    setUltimo(null);
    setTentativi((t) => t + 1);
  };

  const avanti = () => {
    if (indice + 1 < giro.length) {
      setIndice(indice + 1);
      setUltimo(null);
      setTentativi(0);
      return;
    }
    const media = punteggioScioglilingua(giro.map((_, i) => migliori[i] ?? 0));
    onFine({ punteggio: media, riga: it.giochi.scioglilinguaFine(media) });
  };

  const bene = !!ultimo && ultimo.punteggio >= SOGLIA_GIUSTO;
  return (
    <SchermoGioco
      titolo={it.giochi.scioglilinguaN(indice + 1, giro.length)}
      inCorso={indice > 0 || migliori.length > 0}
      destra={migliori[indice] !== undefined ? <Contatore testo={`${migliore}`} icona="star" /> : undefined}
      fondo={
        ultimo ? (
          <View style={st.rigaPulsanti}>
            <Pulsante titolo={it.giochi.riprova} icona="mic" variante="contorno" onPress={riprova} style={{ flex: 1 }} />
            <Pulsante titolo={indice + 1 < giro.length ? it.giochi.prossimo : it.giochi.continua} variante={bene ? 'verde' : 'pieno'} onPress={avanti} style={{ flex: 1 }} />
          </View>
        ) : undefined
      }
    >
      <Text style={testo.piccolo}>{it.giochi.scioglilinguaConsegna}</Text>
      <View style={st.foglio}>
        {ultimo ? <FraseColorata punteggio={ultimo} size={26} /> : <Text accessibilityLanguage="en-US" style={st.frase}>{s.en}</Text>}
        <Text style={testo.piccolo}>{s.it}</Text>
        <View style={st.riga}>
          <PulsanteAscolta testo={s.en} size={26} />
          <Text style={[testo.piccolo, { color: colori.penna, fontWeight: '600' }]}>{it.parlato.ascoltaModello}</Text>
        </View>
      </View>
      <View style={st.suono}>
        <Text style={[testo.piccolo, { fontWeight: '700', color: colori.penna }]}>
          {it.giochi.suono}: {s.suono}
        </Text>
        <Text style={testo.piccolo}>{s.consiglio}</Text>
      </View>

      {ultimo ? (
        <View style={{ gap: spazi.s }} accessibilityLiveRegion="polite">
          <Mano colore={bene ? colori.verde : colori.rosso} size={34}>
            {ultimo.punteggio === 100 ? it.parlato.ottimo[tentativi % it.parlato.ottimo.length] : bene ? it.parlato.bene : it.parlato.nonCapito}
          </Mano>
          <Text style={[testo.corpo, { color: bene ? colori.verde : colori.rosso }]}>
            {it.parlato.pronuncia}: <Text style={{ fontWeight: '700' }}>{it.parlato.punteggio(ultimo.punteggio)}</Text>
          </Text>
          {ultimo.parole.some((p) => p.stato !== 'giusta') && (
            <>
              <Legenda />
              <Text style={testo.piccolo}>
                {it.parlato.hoSentito}: <Text style={{ fontStyle: 'italic', color: colori.testo }}>«{ultimo.sentito}»</Text>
              </Text>
            </>
          )}
          {tentativi > 0 && <Text style={testo.piccolo}>{it.giochi.tentativo(migliore)}</Text>}
        </View>
      ) : (
        <Registratore key={`${indice}-${tentativi}`} simulazione={s.en} onSentito={onSentito} info={info} />
      )}
    </SchermoGioco>
  );
}

const st = StyleSheet.create({
  foglio: { gap: spazi.m, padding: spazi.l, borderRadius: raggi.medio, backgroundColor: colori.bianco, borderWidth: 1, borderColor: colori.linea },
  frase: { ...testo.inglese, fontSize: 26, lineHeight: 34 },
  riga: { flexDirection: 'row', alignItems: 'center', gap: spazi.s },
  suono: { gap: 4, padding: spazi.m, borderRadius: raggi.piccolo, backgroundColor: colori.pennaChiara },
  rigaPulsanti: { flexDirection: 'row', gap: spazi.m },
});
