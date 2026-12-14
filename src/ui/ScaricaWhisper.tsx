import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { useParlato } from '@/ai/statoParlato';
import { DIMENSIONE_WHISPER } from '@/ai/whisper';
import { it } from '@/i18n/it';
import { Barra, Icona, Mano, Pulsante } from './componenti';
import { colori, raggi, spazi, testo } from './tema';

const MB = 1_000_000;
const mbWhisper = Math.round(DIMENSIONE_WHISPER / MB);

/** "Download voice recognition" screen: explanation, download with progress, errors. */
export function ScaricaWhisper({ messaggio }: { messaggio?: string }) {
  const { fase, avanzamento, errore, scarica, annullaScaricamento, controlla } = useParlato();
  useEffect(() => {
    if (fase === 'controllo' || fase === 'errore') void useParlato.getState().controlla();
    // Only on opening: after an error it is retried from the button.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (fase === 'controllo') return <ActivityIndicator color={colori.penna} style={{ marginVertical: spazi.xl }} />;
  if (fase === 'pronto') return null;

  if (fase === 'errore') {
    return (
      <View style={st.riquadro}>
        <Mano colore={colori.rosso} size={28}>
          {it.parlato.errore}
        </Mano>
        {errore && <Text style={testo.piccolo}>{errore}</Text>}
        <Pulsante titolo={it.parlato.riprova} icona="refresh" onPress={() => void controlla()} />
      </View>
    );
  }

  if (fase === 'scaricamento' && avanzamento) {
    const totale = avanzamento.totale || DIMENSIONE_WHISPER;
    return (
      <View style={st.riquadro}>
        <Mano size={28}>{it.parlato.scaricamento}</Mano>
        <View style={{ gap: spazi.xs }}>
          <Barra valore={avanzamento.percentuale / 100} altezza={12} />
          <View style={st.riga}>
            <Text style={[testo.piccolo, { flex: 1 }]}>{it.voce.mb(Math.round(avanzamento.scaricati / MB), Math.round(totale / MB))}</Text>
            <Text style={[testo.piccolo, { fontWeight: '700', color: colori.penna }]}>{Math.floor(avanzamento.percentuale)}%</Text>
          </View>
        </View>
        <Pulsante titolo={it.parlato.annulla} variante="testo" onPress={annullaScaricamento} />
      </View>
    );
  }

  return (
    <View style={st.riquadro}>
      <Icona name="mic-outline" size={40} color={colori.penna} />
      <Mano size={32}>{it.parlato.scaricaTitolo}</Mano>
      {messaggio && <Text style={[testo.corpo, { fontWeight: '600' }]}>{messaggio}</Text>}
      <Text style={testo.corpo}>{it.parlato.scaricaTesto}</Text>
      <Text style={[testo.piccolo, { fontWeight: '600' }]}>{it.parlato.dimensione(mbWhisper)}</Text>
      <Pulsante titolo={it.parlato.scarica} icona="cloud-download-outline" onPress={() => void scarica()} />
    </View>
  );
}

const st = StyleSheet.create({
  riquadro: { gap: spazi.m, padding: spazi.l, borderRadius: raggi.medio, backgroundColor: colori.bianco, borderWidth: 1, borderColor: colori.linea },
  riga: { flexDirection: 'row', alignItems: 'center', gap: spazi.s },
});
