import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fermaVoce, useVoce } from '@/ai/statoVoce';
import { ASCOLTI, ascoltoPerId } from '@/content';
import { pezziEsercizio } from '@/engine/audio';
import { primoColpo } from '@/engine/sessione';
import { it } from '@/i18n/it';
import { giornoLocale, serieDaMostrare, stelle } from '@/progress/logica';
import { useProgressi } from '@/progress/store';
import { ScaricaVoce } from '@/ui/Ascolta';
import { Icona } from '@/ui/componenti';
import { SessioneEsercizi } from '@/ui/esercizi/SessioneEsercizi';
import { conferma } from '@/ui/Pagina';
import { Risultato } from '@/ui/Risultato';
import { colori, spazi } from '@/ui/tema';

export default function AscoltoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ascolto = ascoltoPerId(id);
  const insets = useSafeAreaInsets();
  const fase = useVoce((s) => s.fase);
  const completaAscolto = useProgressi((s) => s.completaAscolto);
  const serie = useProgressi((s) => s.serie);
  const [fine, setFine] = useState<{ xp: number; giusti: number; totale: number } | null>(null);

  // The audio for the whole set is prepared straight away, so the exercises after the first start without waiting.
  useEffect(() => {
    void useVoce.getState().controlla();
    return () => fermaVoce();
  }, []);
  useEffect(() => {
    if (fase === 'pronta' && ascolto) useVoce.getState().prepara(ascolto.esercizi.flatMap(pezziEsercizio));
  }, [fase, ascolto]);

  if (!ascolto) return <Redirect href="/ascolto" />;

  if (fase !== 'pronta') {
    return (
      <View style={{ flex: 1, backgroundColor: colori.carta, padding: spazi.xl, paddingTop: insets.top + 56 }}>
        <ScaricaVoce messaggio={it.ascolto.serveVoce} />
        <Pressable onPress={() => router.back()} hitSlop={12} style={[st.chiudi, { top: insets.top + spazi.s }]} accessibilityRole="button" accessibilityLabel="Chiudi">
          <Icona name="close" size={28} color={colori.testoTenue} />
        </Pressable>
      </View>
    );
  }

  if (fine) {
    const n = stelle(Math.round((fine.giusti / fine.totale) * 100));
    const successivo = ASCOLTI[ASCOLTI.findIndex((a) => a.id === ascolto.id) + 1];
    return (
      <Risultato
        titolo={it.fine.titolo(n, it.fine.ascoltoFinito)}
        stelle={n}
        riga={it.fine.primoColpo(fine.giusti, fine.totale)}
        xp={fine.xp}
        serie={serieDaMostrare(serie, giornoLocale())}
        azioni={[
          ...(successivo ? [{ titolo: successivo.titolo, onPress: () => router.replace(`/ascolto/${successivo.id}`) }] : []),
          { titolo: it.ascolto.fatto, onPress: () => router.back(), variante: successivo ? ('testo' as const) : ('pieno' as const) },
        ]}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colori.carta }}>
      <SessioneEsercizi
        esercizi={ascolto.esercizi}
        onEsci={() => conferma(it.ascolto.esci, it.ascolto.esciDettaglio, it.lezione.esciConferma, it.ascolto.resta, () => router.back(), true)}
        onFine={(s) => {
          fermaVoce();
          const giusti = primoColpo(s);
          const xp = completaAscolto({ lezioneId: ascolto.id, primoColpo: giusti, totale: s.totale, errori: s.errori });
          setFine({ xp, giusti, totale: s.totale });
        }}
      />
    </View>
  );
}

const st = StyleSheet.create({
  chiudi: { position: 'absolute', left: spazi.m, padding: 6 },
});
