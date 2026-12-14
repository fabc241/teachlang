import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { esciDalParlato, useParlato } from '@/ai/statoParlato';
import { fermaVoce, useVoce } from '@/ai/statoVoce';
import { PARLATI, parlatoPerId } from '@/content';
import { pezziEsercizio } from '@/engine/audio';
import { primoColpo } from '@/engine/sessione';
import { it } from '@/i18n/it';
import { giornoLocale, serieDaMostrare, stelle } from '@/progress/logica';
import { useProgressi } from '@/progress/store';
import { Icona } from '@/ui/componenti';
import { SessioneEsercizi } from '@/ui/esercizi/SessioneEsercizi';
import { conferma } from '@/ui/Pagina';
import { Risultato } from '@/ui/Risultato';
import { ScaricaWhisper } from '@/ui/ScaricaWhisper';
import { colori, spazi } from '@/ui/tema';

export default function ParlatoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const serie = parlatoPerId(id);
  const insets = useSafeAreaInsets();
  const fase = useParlato((s) => s.fase);
  const voce = useVoce((s) => s.fase);
  const completaParlato = useProgressi((s) => s.completaParlato);
  const giorni = useProgressi((s) => s.serie);
  const [fine, setFine] = useState<{ xp: number; giusti: number; totale: number } | null>(null);

  // Whisper loads straight away, while the student reads the first sentence; leaving frees everything.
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
  // With the English voice already downloaded, the audio for the sentences and questions is prepared.
  useEffect(() => {
    if (voce === 'pronta' && serie) useVoce.getState().prepara(serie.esercizi.flatMap(pezziEsercizio));
  }, [voce, serie]);

  if (!serie) return <Redirect href="/parlato" />;

  if (fase !== 'pronto') {
    return (
      <View style={{ flex: 1, backgroundColor: colori.carta, padding: spazi.xl, paddingTop: insets.top + 56 }}>
        <ScaricaWhisper messaggio={it.parlato.serveWhisper} />
        <Pressable onPress={() => router.back()} hitSlop={12} style={[st.chiudi, { top: insets.top + spazi.s }]} accessibilityRole="button" accessibilityLabel="Chiudi">
          <Icona name="close" size={28} color={colori.testoTenue} />
        </Pressable>
      </View>
    );
  }

  if (fine) {
    const n = stelle(Math.round((fine.giusti / fine.totale) * 100));
    const successivo = PARLATI[PARLATI.findIndex((p) => p.id === serie.id) + 1];
    return (
      <Risultato
        titolo={it.fine.titolo(n, it.fine.parlatoFinito)}
        stelle={n}
        riga={it.fine.primoColpo(fine.giusti, fine.totale)}
        xp={fine.xp}
        serie={serieDaMostrare(giorni, giornoLocale())}
        azioni={[
          ...(successivo ? [{ titolo: successivo.titolo, onPress: () => router.replace(`/parlato/${successivo.id}`) }] : []),
          { titolo: it.parlato.fatto, onPress: () => router.back(), variante: successivo ? ('testo' as const) : ('pieno' as const) },
        ]}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colori.carta }}>
      <SessioneEsercizi
        esercizi={serie.esercizi}
        onEsci={() => conferma(it.parlato.esci, it.parlato.esciDettaglio, it.lezione.esciConferma, it.parlato.resta, () => router.back(), true)}
        onFine={(s) => {
          fermaVoce();
          const giusti = primoColpo(s);
          const xp = completaParlato({ lezioneId: serie.id, primoColpo: giusti, totale: s.totale, errori: s.errori });
          setFine({ xp, giusti, totale: s.totale });
        }}
      />
    </View>
  );
}

const st = StyleSheet.create({
  chiudi: { position: 'absolute', left: spazi.m, padding: 6 },
});
