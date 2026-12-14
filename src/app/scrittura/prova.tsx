// Automatic test of Phase 5 on the phone (for development, it does not appear in the menus):
// scuolainglese://scrittura/prova
// Corrects the first texts of the test bench (tools/eval/testi-scrittura.json) and creates two sets of
// new exercises, with the real model. Timings and results in Documents/scrittura-prova.log.

import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { registraTempi } from '@/ai/registro';
import { trovaNelTesto } from '@/ai/scrittura';
import { correggiTesto, generaEsercizi } from '@/ai/servizioIA';
import { profInUso, profNonInUso, useProf } from '@/ai/statoProf';
import { CORSI, type Livello } from '@/content';
import { soloSeProveAttive } from '@/ui/prove';
import { colori, spazi, testo } from '@/ui/tema';

type Caso = { id: number; livello: Livello; testo: string; errori: { originale: string }[] };
const CASI: Caso[] = require('../../../tools/eval/testi-scrittura.json').slice(0, 6);
const LOG = 'scrittura-prova.log';

export default soloSeProveAttive(ProvaScrittura);

function ProvaScrittura() {
  const insets = useSafeAreaInsets();
  const [righe, setRighe] = useState<string[]>([]);
  const [stato, setStato] = useState('Preparo…');

  useEffect(() => {
    let fermato = false;
    const scrivi = (r: string) => setRighe((x) => [...x, r]);
    profInUso();
    void (async () => {
      await useProf.getState().controlla();
      if (useProf.getState().fase === 'da-scaricare') return setStato('Scarica prima il Prof (pagina Prof).');
      const inizio = Date.now();
      for (const caso of CASI) {
        if (fermato) return;
        setStato(`Correggo il testo ${caso.id}…`);
        const { correzione: c, tempi } = await correggiTesto(caso.testo, caso.livello, undefined, () => undefined).fatto;
        const trovati = caso.errori.filter((a) => {
          const pos = trovaNelTesto(caso.testo, a.originale);
          return pos && c.errori.some((e) => e.inizio < pos.fine && pos.inizio < e.fine);
        }).length;
        scrivi(`Testo ${caso.id}: ${trovati}/${caso.errori.length} errori attesi, ${c.errori.length} correzioni, voto ${c.voto}, ${(tempi.totale / 1000).toFixed(1)} s${c.soloRegole ? ' (solo regole)' : ''}`);
        void registraTempi(
          { testo: caso.id, attesi: caso.errori.length, trovati, correzioni: c.errori.length, soloRegole: c.soloRegole ? 1 : 0, correzioneMs: tempi.correzione, spiegazioniMs: tempi.spiegazioni, totaleMs: tempi.totale },
          LOG,
        );
      }
      for (const unita of CORSI[0].unita) {
        if (fermato) return;
        setStato(`Creo esercizi: ${unita.titolo}…`);
        const t = Date.now();
        const g = await generaEsercizi(unita, 'A1', 'misti', () => undefined).fatto;
        const ms = Date.now() - t;
        scrivi(`${unita.id}: ${g.esercizi.length - g.dalCorso} nuovi + ${g.dalCorso} dal corso, ${g.scartate.length} frasi scartate, ${(ms / 1000).toFixed(1)} s`);
        void registraTempi({ unita: unita.id, nuovi: g.esercizi.length - g.dalCorso, dalCorso: g.dalCorso, scartate: g.scartate.length, totaleMs: ms }, LOG);
      }
      const totale = Math.round((Date.now() - inizio) / 1000);
      setStato(`Finito in ${totale} s`);
      void registraTempi({ fine: 1, totaleMs: Date.now() - inizio }, LOG);
    })().catch((e) => setStato(`Errore: ${e instanceof Error ? e.message : String(e)}`));
    return () => {
      fermato = true;
      profNonInUso();
    };
  }, []);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colori.carta }} contentContainerStyle={{ padding: spazi.xl, paddingTop: insets.top + spazi.xl, gap: spazi.s }}>
      <Text style={testo.sottotitolo}>Prova scrittura ed esercizi IA</Text>
      <Text style={[testo.corpo, { color: colori.penna }]}>{stato}</Text>
      <View style={{ gap: spazi.xs }}>
        {righe.map((r, i) => (
          <Text key={i} style={testo.piccolo}>
            {r}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}
