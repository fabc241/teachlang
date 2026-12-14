import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { DIMENSIONE_PROF } from '@/ai/qvac';
import { controllaModelli } from '@/ai/statoRoleplay';
import { useParlato } from '@/ai/statoParlato';
import { useProf } from '@/ai/statoProf';
import { useVoce } from '@/ai/statoVoce';
import { DIMENSIONE_VOCE } from '@/ai/voce';
import { DIMENSIONE_WHISPER } from '@/ai/whisper';
import { it } from '@/i18n/it';
import { Barra, Icona, Pulsante, Riga } from './componenti';
import { ProfNonAdatto } from './Prof';
import { colori, raggi, spazi, testo } from './tema';

const MB = 1_000_000;

/** The three conversation models are all on the phone (the voice, Whisper, the character). */
export function useModelliPronti(): 'controllo' | 'mancano' | 'pronti' {
  const prof = useProf((s) => s.fase);
  const whisper = useParlato((s) => s.fase);
  const voce = useVoce((s) => s.fase);
  if (prof === 'controllo' || whisper === 'controllo' || voce === 'controllo') return 'controllo';
  const profOk = prof === 'caricamento' || prof === 'pronto';
  return profOk && whisper === 'pronto' && voce === 'pronta' ? 'pronti' : 'mancano';
}

/** Downloads what is missing, one model after the other: the voice, Whisper and the character last. */
async function scaricaTutto() {
  if (useVoce.getState().fase !== 'pronta') await useVoce.getState().scarica();
  if (useParlato.getState().fase !== 'pronto') await useParlato.getState().scarica();
  const p = useProf.getState().fase;
  if (p === 'da-scaricare' || p === 'errore') await useProf.getState().scarica();
}

/** The Conversation's "download the models" box: three rows with the state of each. */
export function ScaricaModelli() {
  const prof = useProf();
  const whisper = useParlato();
  const voce = useVoce();
  useEffect(() => {
    void controllaModelli();
  }, []);

  const righe = [
    { nome: it.conversazione.modelloProf, mb: Math.round(DIMENSIONE_PROF / MB), fase: prof.fase === 'caricamento' || prof.fase === 'pronto' ? 'ok' : prof.fase === 'scaricamento' ? 'scarica' : 'manca', avanzamento: prof.avanzamento },
    { nome: it.conversazione.modelloWhisper, mb: Math.round(DIMENSIONE_WHISPER / MB), fase: whisper.fase === 'pronto' ? 'ok' : whisper.fase === 'scaricamento' ? 'scarica' : 'manca', avanzamento: whisper.avanzamento },
    { nome: it.conversazione.modelloVoce, mb: Math.round(DIMENSIONE_VOCE / MB), fase: voce.fase === 'pronta' ? 'ok' : voce.fase === 'scaricamento' ? 'scarica' : 'manca', avanzamento: voce.avanzamento },
  ] as const;
  const inCorso = righe.some((r) => r.fase === 'scarica');
  const daScaricare = righe.filter((r) => r.fase === 'manca').reduce((n, r) => n + r.mb, 0);
  const errore = prof.fase === 'errore' || whisper.fase === 'errore' || voce.fase === 'errore';
  // Without the character (phone with little memory) the conversation cannot happen: no point downloading the rest.
  if (prof.fase === 'non-adatto') return <ProfNonAdatto />;

  return (
    <View style={st.riquadro}>
      <Text style={[testo.sottotitolo, { fontSize: 18 }]} accessibilityRole="header">
        {it.conversazione.modelliTitolo}
      </Text>
      <Text style={testo.piccolo}>{it.conversazione.modelliTesto}</Text>
      {righe.map((r) => (
        <View key={r.nome} style={{ gap: spazi.xs }}>
          <Riga style={st.riga}>
            <Icona name={r.fase === 'ok' ? 'checkmark-circle' : r.fase === 'scarica' ? 'cloud-download' : 'cloud-download-outline'} size={22} color={r.fase === 'ok' ? colori.verde : colori.penna} />
            <Text style={[testo.corpo, { flex: 1 }]}>{r.nome}</Text>
            <Text style={testo.piccolo}>{r.fase === 'ok' ? it.conversazione.sulTelefono : `${r.mb} MB`}</Text>
          </Riga>
          {r.fase === 'scarica' && r.avanzamento && <Barra valore={r.avanzamento.percentuale / 100} altezza={8} />}
        </View>
      ))}
      {errore && <Text style={[testo.piccolo, { color: colori.rosso }]}>{it.prof.errore}</Text>}
      {inCorso ? (
        <View style={st.riga}>
          <ActivityIndicator color={colori.penna} />
          <Text style={testo.piccolo}>{it.conversazione.scaricando}</Text>
        </View>
      ) : (
        <>
          <Pulsante titolo={it.conversazione.scaricaTutto(daScaricare)} icona="cloud-download-outline" onPress={() => void scaricaTutto()} />
          <Text style={testo.piccolo}>{it.conversazione.meglioWifi}</Text>
        </>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  riquadro: { gap: spazi.m, padding: spazi.l, borderRadius: raggi.medio, backgroundColor: colori.bianco, borderWidth: 1, borderColor: colori.linea },
  riga: { flexDirection: 'row', alignItems: 'center', gap: spazi.s },
});
