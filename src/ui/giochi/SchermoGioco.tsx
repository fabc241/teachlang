// The common frame of the games: top bar (close, title, score or time), content, bottom buttons,
// and the end-of-game screen with stars, points and new medals.

import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SCALA_BARRA, Text } from '@/ui/Testo';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { it } from '@/i18n/it';
import { giornoLocale, serieDaMostrare, stelle, type TipoGioco } from '@/progress/logica';
import { useProgressi } from '@/progress/store';
import { Icona } from '../componenti';
import { useIndietroAndroid } from '../indietroAndroid';
import { conferma } from '../Pagina';
import { Risultato } from '../Risultato';
import { colori, spazi, testo } from '../tema';

/** Asks for confirmation before leaving a game in progress. */
export function esciDalGioco(inCorso = true) {
  if (!inCorso) return router.back();
  conferma(it.giochi.esci, it.giochi.esciDettaglio, it.lezione.esciConferma, it.giochi.resta, () => router.back(), true);
}

export function SchermoGioco({
  titolo,
  destra,
  inCorso = true,
  fondo,
  children,
}: {
  titolo: string;
  /** Top right: score, moves or time. */
  destra?: React.ReactNode;
  /** If false you leave without confirmation (the game has not started yet). */
  inCorso?: boolean;
  /** Buttons fixed at the bottom. */
  fondo?: React.ReactNode;
  children: React.ReactNode;
}) {
  useIndietroAndroid(() => esciDalGioco(inCorso));
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colori.carta }}>
      <View style={[st.barra, { paddingTop: insets.top + spazi.s }]}>
        <Pressable onPress={() => esciDalGioco(inCorso)} hitSlop={12} accessibilityRole="button" accessibilityLabel="Esci dal gioco">
          <Icona name="close" size={28} color={colori.testoTenue} />
        </Pressable>
        <Text style={[testo.corpo, st.titolo]} numberOfLines={2} maxFontSizeMultiplier={SCALA_BARRA} accessibilityRole="header">
          {titolo}
        </Text>
        <View style={st.destra}>{destra}</View>
      </View>
      <ScrollView contentContainerStyle={st.corpo} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      {fondo && <View style={[st.fondo, { paddingBottom: Math.max(insets.bottom, spazi.l) }]}>{fondo}</View>}
    </View>
  );
}

/** A label at the top right (e.g. "12 moves", "45 s"). */
export function Contatore({ testo: valore, colore = colori.penna, icona }: { testo: string; colore?: string; icona?: React.ComponentProps<typeof Icona>['name'] }) {
  return (
    <View style={st.contatore} accessibilityLiveRegion="polite">
      {icona && <Icona name={icona} size={16} color={colore} />}
      <Text maxFontSizeMultiplier={SCALA_BARRA} style={[st.contatoreTesto, { color: colore }]}>
        {valore}
      </Text>
    </View>
  );
}

export type FinePartita = { punteggio: number; riga: string };

/**
 * A game with several rounds: `Partita` receives `onFine`; at the end the score is saved and the result shown,
 * with "Play again" starting over.
 */
export function Partite({ gioco, Partita }: { gioco: TipoGioco; Partita: React.ComponentType<{ onFine: (f: FinePartita) => void }> }) {
  const [n, setN] = useState(0);
  const [fine, setFine] = useState<(FinePartita & { xp: number }) | null>(null);
  const completaGioco = useProgressi((s) => s.completaGioco);
  const giorni = useProgressi((s) => s.serie);

  if (fine) {
    const s = stelle(fine.punteggio);
    return (
      <Risultato
        titolo={it.giochi.titoloFine(s)}
        stelle={s}
        riga={`${fine.riga}\n${it.giochi.punteggio(fine.punteggio)}`}
        xp={fine.xp}
        serie={serieDaMostrare(giorni, giornoLocale())}
        azioni={[
          {
            titolo: it.giochi.rigioca,
            onPress: () => {
              setFine(null);
              setN((x) => x + 1);
            },
          },
          { titolo: it.giochi.fatto, onPress: () => router.back(), variante: 'testo' },
        ]}
      />
    );
  }
  return <Partita key={n} onFine={(f) => setFine({ ...f, xp: completaGioco(gioco, f.punteggio) })} />;
}

const st = StyleSheet.create({
  barra: { flexDirection: 'row', alignItems: 'center', gap: spazi.m, paddingHorizontal: spazi.l, paddingBottom: spazi.m },
  titolo: { flex: 1, fontWeight: '700', textAlign: 'center' },
  destra: { minWidth: 28, alignItems: 'flex-end' },
  corpo: { padding: spazi.xl, gap: spazi.l, flexGrow: 1 },
  fondo: { paddingHorizontal: spazi.xl, paddingTop: spazi.m, gap: spazi.s, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colori.linea, backgroundColor: colori.carta },
  contatore: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  contatoreTesto: { fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
