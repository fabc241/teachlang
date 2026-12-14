import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SCALA_STRETTA, Text } from '@/ui/Testo';
import * as Haptics from 'expo-haptics';
import { fermaVoce, useVoce } from '@/ai/statoVoce';
import { COPPIE_MEMORY, copriMemory, giraMemory, memoryFinito, nuovoMemory, paroleDisponibili, punteggioMemory, type CartaMemory } from '@/giochi/logica';
import { it } from '@/i18n/it';
import { useProgressi } from '@/progress/store';
import { Contatore, Partite, SchermoGioco, type FinePartita } from '@/ui/giochi/SchermoGioco';
import { Icona } from '@/ui/componenti';
import { colori, raggi, spazi, testo } from '@/ui/tema';

export default function Memory() {
  return <Partite gioco="memory" Partita={PartitaMemory} />;
}

function PartitaMemory({ onFine }: { onFine: (f: FinePartita) => void }) {
  const [stato, setStato] = useState(() => {
    return nuovoMemory(paroleDisponibili(useProgressi.getState()));
  });

  // With the English voice downloaded, the English words play when they are flipped.
  useEffect(() => {
    void useVoce
      .getState()
      .controlla()
      .then(() => useVoce.getState().prepara(stato.carte.filter((c) => c.lato === 'en').map((c) => ({ testo: c.testo, voce: 'F1' as const }))));
    return fermaVoce;
    // Once, at the start of the game.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Two different cards: they are shown for a moment, then covered.
  useEffect(() => {
    if (stato.girate.length !== 2) return;
    const t = setTimeout(() => setStato(copriMemory), 1000);
    return () => clearTimeout(t);
  }, [stato.girate]);

  useEffect(() => {
    if (!memoryFinito(stato)) return;
    const t = setTimeout(() => onFine({ punteggio: punteggioMemory(stato.mosse), riga: it.giochi.memoryFine(stato.mosse) }), 700);
    return () => clearTimeout(t);
  }, [stato, onFine]);

  const gira = (c: CartaMemory) => {
    const dopo = giraMemory(stato, c.id);
    if (dopo === stato) return;
    setStato(dopo);
    if (c.lato === 'en' && useVoce.getState().fase === 'pronta') void useVoce.getState().ascolta(`memory-${c.id}`, [{ testo: c.testo, voce: 'F1' }]);
    if (dopo.trovate.length > stato.trovate.length) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else if (dopo.girate.length === 2) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <SchermoGioco titolo={it.giochi.elenco.memory.titolo} inCorso={stato.mosse > 0} destra={<Contatore testo={it.giochi.mosse(stato.mosse)} />}>
      <Text style={testo.piccolo}>{it.giochi.memoryConsegna}</Text>
      <View style={st.griglia}>
        {stato.carte.map((c) => {
          const trovata = stato.trovate.includes(c.coppia);
          const girata = trovata || stato.girate.includes(c.id);
          const sbagliata = stato.girate.length === 2 && stato.girate.includes(c.id);
          return (
            <Pressable
              key={c.id}
              onPress={() => gira(c)}
              disabled={girata}
              accessibilityRole="button"
              accessibilityLabel={girata ? `${c.testo}${c.lato === 'en' ? ', inglese' : ', italiano'}` : 'Carta coperta'}
              accessibilityState={{ disabled: girata }}
              style={({ pressed }) => [
                st.carta,
                !girata && st.coperta,
                girata && (c.lato === 'en' ? st.inglese : st.italiano),
                trovata && st.trovata,
                sbagliata && st.sbagliata,
                pressed && { transform: [{ scale: 0.96 }] },
              ]}
            >
              {girata ? (
                <Text
                  style={[st.testoCarta, c.testo.length > 8 && { fontSize: 14 }, c.lato === 'en' && { color: colori.penna }, trovata && { color: colori.verde }]}
                  numberOfLines={3}
                  // Fixed-size cards: the text grows at most to double and, if it does not fit, iOS shrinks it.
                  maxFontSizeMultiplier={SCALA_STRETTA}
                  adjustsFontSizeToFit
                  minimumFontScale={0.5}
                >
                  {c.testo}
                </Text>
              ) : (
                <Icona name="help" size={30} color={colori.bianco} />
              )}
            </Pressable>
          );
        })}
      </View>
      <Text style={[testo.piccolo, { textAlign: 'center' }]}>{it.giochi.coppie(stato.trovate.length, COPPIE_MEMORY)}</Text>
    </SchermoGioco>
  );
}

const st = StyleSheet.create({
  griglia: { flexDirection: 'row', flexWrap: 'wrap', gap: spazi.s, justifyContent: 'center' },
  carta: {
    width: '31%',
    aspectRatio: 0.95,
    borderRadius: raggi.medio,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spazi.xs,
    borderWidth: 1.5,
    borderColor: colori.linea,
    backgroundColor: colori.bianco,
  },
  coperta: { backgroundColor: colori.penna, borderColor: colori.penna },
  inglese: { borderColor: colori.penna, backgroundColor: colori.pennaChiara },
  italiano: { borderColor: colori.testoTenue },
  trovata: { borderColor: colori.verde, backgroundColor: colori.verdeChiaro },
  sbagliata: { borderColor: colori.rosso, backgroundColor: colori.rossoChiaro },
  testoCarta: { fontSize: 17, fontWeight: '700', color: colori.testo, textAlign: 'center' },
});
