import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import * as Haptics from 'expo-haptics';
import { fermaVoce, useVoce } from '@/ai/statoVoce';
import { MAX_ERRORI, PAROLE_IMPICCATO, adattaImpiccato, paroleDisponibili, punteggioImpiccato, sceltaParole, statoImpiccato } from '@/giochi/logica';
import { it } from '@/i18n/it';
import { useProgressi } from '@/progress/store';
import { PulsanteAscolta } from '@/ui/Ascolta';
import { Mano, Pulsante } from '@/ui/componenti';
import { Contatore, Partite, SchermoGioco, type FinePartita } from '@/ui/giochi/SchermoGioco';
import { colori, raggi, spazi, testo } from '@/ui/tema';

const TASTIERA = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map((r) => r.split(''));

export default function Impiccato() {
  return <Partite gioco="impiccato" Partita={PartitaImpiccato} />;
}

function PartitaImpiccato({ onFine }: { onFine: (f: FinePartita) => void }) {
  const [parole] = useState(() => {
    return sceltaParole(paroleDisponibili(useProgressi.getState()).filter(adattaImpiccato), PAROLE_IMPICCATO);
  });
  const [indice, setIndice] = useState(0);
  const [provate, setProvate] = useState<string[]>([]);
  const [risultati, setRisultati] = useState<{ vinta: boolean; errori: number }[]>([]);
  const parola = parole[indice];
  const s = statoImpiccato(parola.en, provate);
  const finita = s.vinta || s.persa;

  useEffect(() => {
    void useVoce.getState().controlla();
    return fermaVoce;
  }, []);

  // Word finished: you hear how it is pronounced (if the voice is downloaded).
  useEffect(() => {
    if (finita && useVoce.getState().fase === 'pronta') void useVoce.getState().ascolta(`impiccato-${parola.en}`, [{ testo: parola.en, voce: 'F1' }]);
  }, [finita, parola.en]);

  const prova = (lettera: string) => {
    if (finita || provate.includes(lettera)) return;
    const nuove = [...provate, lettera];
    const dopo = statoImpiccato(parola.en, nuove);
    setProvate(nuove);
    if (dopo.vinta || dopo.persa) {
      setRisultati((r) => [...r, { vinta: dopo.vinta, errori: dopo.errori.length }]);
      void Haptics.notificationAsync(dopo.vinta ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
    } else if (!parola.en.toLowerCase().includes(lettera)) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const avanti = () => {
    if (indice + 1 < parole.length) {
      setIndice(indice + 1);
      setProvate([]);
      return;
    }
    onFine({ punteggio: punteggioImpiccato(risultati), riga: it.giochi.impiccatoFine(risultati.filter((r) => r.vinta).length, parole.length) });
  };

  return (
    <SchermoGioco
      titolo={it.giochi.elenco.impiccato.titolo}
      inCorso={provate.length > 0 || indice > 0}
      destra={<Contatore testo={it.giochi.parolaN(indice + 1, parole.length)} />}
      fondo={finita ? <Pulsante titolo={indice + 1 < parole.length ? it.giochi.prossimaParola : it.giochi.continua} variante={s.vinta ? 'verde' : 'rosso'} onPress={avanti} /> : undefined}
    >
      <Text style={testo.piccolo}>
        {it.giochi.impiccatoConsegna} <Text style={{ fontWeight: '700', color: colori.testo }}>«{parola.it}»</Text>
      </Text>

      <View style={st.disegnoRiga}>
        <Disegno errori={s.errori.length} />
        <Text style={[testo.piccolo, { color: s.errori.length ? colori.rosso : colori.testoTenue, fontWeight: '600' }]}>{it.giochi.erroriImpiccato(s.errori.length, MAX_ERRORI)}</Text>
      </View>

      <View style={st.parola} accessibilityLabel={s.lettere.map((c) => c ?? 'vuota').join(', ')}>
        {(finita ? parola.en.split('') : s.lettere).map((c, i) => (
          <View key={i} style={st.casella}>
            {/* Boxes 36 points wide: the letter (already large) grows only a little. */}
            <Text maxFontSizeMultiplier={1.2} style={[st.lettera, finita && !s.lettere[i] && { color: colori.rosso }]}>
              {c ?? ''}
            </Text>
          </View>
        ))}
      </View>

      {finita ? (
        <View style={st.esito} accessibilityLiveRegion="polite">
          <Mano colore={s.vinta ? colori.verde : colori.rosso} size={34}>
            {s.vinta ? it.giochi.indovinata : `${it.giochi.nonIndovinata} ${parola.en}`}
          </Mano>
          <PulsanteAscolta testo={parola.en} soloSePronta colore={s.vinta ? colori.verde : colori.rosso} size={26} />
        </View>
      ) : (
        <View style={st.tastiera}>
          {TASTIERA.map((riga, r) => (
            <View key={r} style={st.rigaTasti}>
              {riga.map((l) => {
                const usata = provate.includes(l);
                const giusta = usata && parola.en.toLowerCase().includes(l);
                return (
                  <Pressable
                    key={l}
                    onPress={() => prova(l)}
                    disabled={usata}
                    accessibilityRole="button"
                    accessibilityLabel={l}
                    accessibilityState={{ disabled: usata }}
                    style={({ pressed }) => [st.tasto, usata && (giusta ? st.tastoGiusto : st.tastoSbagliato), pressed && { transform: [{ scale: 0.92 }] }]}
                  >
                    {/* Ten keys per row, 30 points wide: the letter grows only a little, as on the iOS keyboard. */}
                    <Text maxFontSizeMultiplier={1.4} style={[st.tastoTesto, usata && { color: giusta ? colori.verde : colori.rosso }]}>
                      {l}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      )}
    </SchermoGioco>
  );
}

/** The hangman drawing, in pencil: the gallows is already there, every mistake adds a piece (6 pieces). */
function Disegno({ errori }: { errori: number }) {
  const linea = (stile: object) => <View style={[st.linea, stile]} />;
  const pezzo = (n: number, stile: object) => errori >= n && <View style={[st.linea, st.pezzo, stile]} />;
  return (
    <View style={st.disegno} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {linea({ left: 10, top: 150, width: 90, height: 4 })}
      {linea({ left: 30, top: 10, width: 4, height: 142 })}
      {linea({ left: 30, top: 10, width: 80, height: 4 })}
      {linea({ left: 105, top: 12, width: 3, height: 20 })}
      {errori >= 1 && <View style={st.testa} />}
      {pezzo(2, { left: 105, top: 60, width: 3, height: 44 })}
      {pezzo(3, { left: 94, top: 62, width: 3, height: 30, transform: [{ rotate: '45deg' }] })}
      {pezzo(4, { left: 116, top: 62, width: 3, height: 30, transform: [{ rotate: '-45deg' }] })}
      {pezzo(5, { left: 94, top: 100, width: 3, height: 32, transform: [{ rotate: '35deg' }] })}
      {pezzo(6, { left: 116, top: 100, width: 3, height: 32, transform: [{ rotate: '-35deg' }] })}
    </View>
  );
}

const st = StyleSheet.create({
  disegnoRiga: { alignItems: 'center', gap: spazi.xs },
  disegno: { width: 150, height: 160 },
  linea: { position: 'absolute', backgroundColor: colori.testoTenue, borderRadius: 2 },
  pezzo: { backgroundColor: colori.rosso },
  testa: { position: 'absolute', left: 92, top: 31, width: 29, height: 29, borderRadius: 15, borderWidth: 3, borderColor: colori.rosso },
  parola: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 6 },
  casella: { width: 36, height: 42, justifyContent: 'flex-end', borderBottomWidth: 3, borderBottomColor: colori.penna, alignItems: 'center', paddingBottom: 2 },
  lettera: { fontSize: 28, lineHeight: 34, fontWeight: '800', color: colori.penna },
  esito: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spazi.s, marginTop: spazi.m },
  tastiera: { gap: 8, marginTop: spazi.s },
  rigaTasti: { flexDirection: 'row', justifyContent: 'center', gap: 4 },
  tasto: {
    width: 30,
    height: 44,
    borderRadius: raggi.piccolo,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colori.bianco,
    borderWidth: 1,
    borderColor: colori.linea,
  },
  tastoGiusto: { backgroundColor: colori.verdeChiaro, borderColor: colori.verde },
  tastoSbagliato: { backgroundColor: colori.rossoChiaro, borderColor: colori.rosso },
  tastoTesto: { fontSize: 19, fontWeight: '700', color: colori.testo },
});
