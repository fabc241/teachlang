// Automatic test of the conversation on the phone (for development, it does not appear in the menus):
// scuolainglese://conversazione/prova
// For each test scenario, a "fake" student (the English voice) says the help sentences: they go through
// Whisper, the character's model and the voice, as in a real conversation. It serves to verify
// the whole chain on the phone (three models in memory together) and the timing of each exchange.
// The timings go to Documents/roleplay-tempi.log (numbers only).

import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { File, Paths } from 'expo-file-system';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { registraTempi } from '@/ai/registro';
import { controllaModelli, useRoleplay } from '@/ai/statoRoleplay';
import { audioDellaFrase } from '@/ai/voce';
import { VELOCITA } from '@/ai/voce-logica';
import { scenarioPerId } from '@/content';
import { soloSeProveAttive } from '@/ui/prove';
import { colori, spazi, testo } from '@/ui/tema';

const PROVE = ['a1-bar', 'b1-medico', 'c1-riunione'];

const attendi = async (cond: () => boolean, ms = 180_000) => {
  const fine = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > fine) throw new Error('tempo scaduto');
    await new Promise((r) => setTimeout(r, 150));
  }
};

export default soloSeProveAttive(ProvaConversazione);

function ProvaConversazione() {
  const insets = useSafeAreaInsets();
  const [righe, setRighe] = useState<string[]>([]);
  const [stato, setStato] = useState('Preparo…');

  useEffect(() => {
    let fermato = false;
    const aggiungi = (r: string) => setRighe((x) => [...x, r]);
    void (async () => {
      await controllaModelli();
      const inizioTutto = Date.now();
      for (const id of PROVE) {
        const s = scenarioPerId(id)!;
        if (fermato) return;
        setStato(`${id}: comincio…`);
        const t0 = Date.now();
        void useRoleplay.getState().inizia(id);
        await attendi(() => useRoleplay.getState().fase === 'tocca-a-te');
        aggiungi(`${id} · pronto dopo ${Math.round((Date.now() - t0) / 100) / 10} s`);
        const frasi = [...s.aiuti.map((a) => a.en), 'Thank you very much.', 'Thank you.', 'Thank you.', 'Thank you.'];
        for (const [n, frase] of frasi.entries()) {
          if (fermato || useRoleplay.getState().fase !== 'tocca-a-te') break;
          setStato(`${id}: scambio ${n + 1}…`);
          const uri = await audioDellaFrase({ testo: frase, voce: s.voce }, VELOCITA.normale.voce);
          // The recording is deleted after transcription: we work on a copy.
          const copia = new File(Paths.cache, `rp-prova-${n}.wav`);
          if (copia.exists) copia.delete();
          new File(uri).copy(copia);
          const t = Date.now();
          const prima = useRoleplay.getState().battute.length;
          void useRoleplay.getState().rispondi(copia.uri);
          await attendi(() => ['tocca-a-te', 'finita'].includes(useRoleplay.getState().fase) && useRoleplay.getState().battute.length > prima);
          const b = useRoleplay.getState().battute;
          aggiungi(`${n + 1}. «${b[prima]?.testo}» → «${b[prima + 1]?.testo}» · ${Math.round((Date.now() - t) / 100) / 10} s`);
        }
        const r = useRoleplay.getState();
        aggiungi(`${id} · FINE: ${r.fatti.length}/${s.obiettivi.length} obiettivi, ${r.scambi} scambi, fase ${r.fase}`);
        void registraTempi({ prova: 1, scenario: id, obiettivi: r.fatti.length, scambi: r.scambi, finita: r.fase === 'finita' ? 1 : 0 }, 'roleplay-tempi.log');
        useRoleplay.getState().esci();
      }
      setStato(`Finito in ${Math.round((Date.now() - inizioTutto) / 1000)} s`);
      void registraTempi({ prova: 1, fine: 1, totaleMs: Date.now() - inizioTutto }, 'roleplay-tempi.log');
    })().catch((e) => setStato(`Errore: ${e instanceof Error ? e.message : String(e)}`));
    return () => {
      fermato = true;
      useRoleplay.getState().esci();
    };
  }, []);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colori.carta }} contentContainerStyle={{ padding: spazi.l, paddingTop: insets.top + spazi.l, gap: spazi.s }}>
      <Text style={testo.sottotitolo}>Prova della conversazione</Text>
      <Text style={testo.corpo}>{stato}</Text>
      {righe.map((r, i) => (
        <View key={i} style={{ borderBottomWidth: 1, borderBottomColor: colori.linea, paddingVertical: 4 }}>
          <Text style={testo.piccolo}>{r}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
