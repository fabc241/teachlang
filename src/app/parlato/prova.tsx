// Automatic speaking test on the phone (for development, it does not appear in the menus):
// scuolainglese://parlato/prova
// The English voice reads every sentence of the speaking exercises and every tongue twister (correct, and with one word missing), Whisper
// transcribes it and the score is computed. It serves to verify on the phone the chain audio → Whisper →
// score, the timings and the memory with the Prof loaded. The timings go to Documents/parlato-tempi.log.

import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { registraTempi } from '@/ai/registro';
import { SOGLIA_GIUSTO, valutaParlato, valutaRisposta } from '@/ai/scoring';
import { esciDalParlato, useParlato } from '@/ai/statoParlato';
import { useVoce } from '@/ai/statoVoce';
import { audioDellaFrase } from '@/ai/voce';
import { VELOCITA } from '@/ai/voce-logica';
import { trascrivi } from '@/ai/whisper';
import { PARLATI, SCIOGLILINGUA } from '@/content';
import { voceDi } from '@/engine/audio';
import { soloSeProveAttive } from '@/ui/prove';
import { colori, spazi, testo } from '@/ui/tema';

type Riga = { id: string; caso: string; sentito: string; punteggio: number; atteso: boolean; ms: number };

const senzaSecondaParola = (t: string) => t.split(' ').filter((_, i) => i !== 1).join(' ');

export default soloSeProveAttive(ProvaParlato);

function ProvaParlato() {
  const insets = useSafeAreaInsets();
  const [righe, setRighe] = useState<Riga[]>([]);
  const [stato, setStato] = useState('Preparo…');

  useEffect(() => {
    let fermato = false;
    void (async () => {
      await useParlato.getState().controlla();
      await useVoce.getState().controlla();
      if (useParlato.getState().fase !== 'pronto') {
        setStato('Scarico Whisper…');
        await useParlato.getState().scarica();
      }
      if (useVoce.getState().fase !== 'pronta') {
        setStato('Scarico la voce…');
        await useVoce.getState().scarica();
      }
      const inizio = Date.now();
      let giusti = 0;
      let n = 0;
      for (const serie of PARLATI) {
        for (const e of serie.esercizi) {
          if (fermato) return;
          if (e.tipo !== 'leggi' && e.tipo !== 'rispondi') continue;
          const frase = e.tipo === 'leggi' ? e.testo : e.esempio;
          for (const [caso, detto, atteso] of [
            ['giusta', frase, true],
            ['senza una parola', senzaSecondaParola(frase), false],
          ] as const) {
            if (e.tipo === 'rispondi' && caso !== 'giusta') continue;
            setStato(`${e.id} (${caso})…`);
            const uri = await audioDellaFrase({ testo: detto, voce: voceDi(e.voce) }, VELOCITA.normale.voce);
            const t = Date.now();
            const sentito = await trascrivi(uri);
            const ms = Date.now() - t;
            const p = e.tipo === 'leggi' ? valutaParlato(e.testo, sentito) : valutaRisposta(e.risposte, sentito);
            const ok = p.punteggio >= SOGLIA_GIUSTO === atteso;
            n++;
            if (ok) giusti++;
            setRighe((r) => [...r, { id: e.id, caso, sentito: sentito.testo, punteggio: p.punteggio, atteso: ok, ms }]);
            void registraTempi(
              { prova: 1, esercizio: e.id, caso, punteggio: p.punteggio, comePrevisto: ok ? 1 : 0, caricamentoMs: sentito.caricamentoMs, trascrizioneMs: sentito.trascrizioneMs },
              'parlato-tempi.log',
            );
          }
        }
      }
      // Tongue twisters (Games): same score as "Read aloud".
      for (const s of SCIOGLILINGUA) {
        for (const [caso, detto, atteso] of [
          ['giusta', s.en, true],
          ['senza una parola', senzaSecondaParola(s.en), false],
        ] as const) {
          if (fermato) return;
          setStato(`${s.id} (${caso})…`);
          const uri = await audioDellaFrase({ testo: detto, voce: 'F1' }, VELOCITA.normale.voce);
          const t = Date.now();
          const sentito = await trascrivi(uri);
          const ms = Date.now() - t;
          const p = valutaParlato(s.en, sentito);
          const ok = p.punteggio >= SOGLIA_GIUSTO === atteso;
          n++;
          if (ok) giusti++;
          setRighe((r) => [...r, { id: s.id, caso, sentito: sentito.testo, punteggio: p.punteggio, atteso: ok, ms }]);
          void registraTempi(
            { prova: 1, esercizio: s.id, caso, punteggio: p.punteggio, comePrevisto: ok ? 1 : 0, caricamentoMs: sentito.caricamentoMs, trascrizioneMs: sentito.trascrizioneMs },
            'parlato-tempi.log',
          );
        }
      }
      setStato(`Finito: ${giusti}/${n} come previsto, ${Math.round((Date.now() - inizio) / 1000)} s`);
      void registraTempi({ prova: 1, fine: 1, comePrevisto: giusti, casi: n, totaleMs: Date.now() - inizio }, 'parlato-tempi.log');
    })().catch((e) => setStato(`Errore: ${e instanceof Error ? e.message : String(e)}`));
    return () => {
      fermato = true;
      esciDalParlato();
    };
  }, []);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colori.carta }} contentContainerStyle={{ padding: spazi.l, paddingTop: insets.top + spazi.l, gap: spazi.s }}>
      <Text style={testo.sottotitolo}>Prova del parlato</Text>
      <Text style={testo.corpo}>{stato}</Text>
      {righe.map((r, i) => (
        <View key={i} style={{ borderBottomWidth: 1, borderBottomColor: colori.linea, paddingVertical: 4 }}>
          <Text style={[testo.piccolo, { color: r.atteso ? colori.verde : colori.rosso, fontWeight: '700' }]}>
            {r.atteso ? '✓' : '✗'} {r.id} · {r.caso} · {r.punteggio}/100 · {r.ms} ms
          </Text>
          <Text style={testo.piccolo}>«{r.sentito}»</Text>
        </View>
      ))}
    </ScrollView>
  );
}
