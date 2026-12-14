import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import * as Haptics from 'expo-haptics';
import { mescola } from '@/engine/sessione';
import { DURATA_LAMPO, frasiLampo, lampoGiusta, punteggioLampo, tessereLampo, type FraseLampo, type Tessera } from '@/giochi/logica';
import { it } from '@/i18n/it';
import { useProgressi } from '@/progress/store';
import { Barra, Mano, Pulsante } from '@/ui/componenti';
import { Contatore, Partite, SchermoGioco, type FinePartita } from '@/ui/giochi/SchermoGioco';
import { colori, raggi, spazi, testo } from '@/ui/tema';

export default function Lampo() {
  return <Partite gioco="lampo" Partita={PartitaLampo} />;
}

type Esito = { giusta: boolean } | null;

function PartitaLampo({ onFine }: { onFine: (f: FinePartita) => void }) {
  const [frasi] = useState<FraseLampo[]>(() => {
    return mescola(frasiLampo(useProgressi.getState()));
  });
  const [inizio, setInizio] = useState<number | null>(null);
  const [ora, setOra] = useState(() => Date.now());
  const [indice, setIndice] = useState(0);
  const [tessere, setTessere] = useState<Tessera[]>(() => tessereLampo(frasi[0]));
  const [scelte, setScelte] = useState<number[]>([]);
  const [esito, setEsito] = useState<Esito>(null);
  const [giuste, setGiuste] = useState(0);
  const finita = useRef(false);

  const restano = inizio === null ? DURATA_LAMPO : Math.max(0, DURATA_LAMPO - Math.floor((ora - inizio) / 1000));
  const frase = frasi[indice % frasi.length];

  // The clock: 4 times a second, while the game is in progress.
  useEffect(() => {
    if (inizio === null) return;
    const t = setInterval(() => setOra(Date.now()), 250);
    return () => clearInterval(t);
  }, [inizio]);

  useEffect(() => {
    if (inizio === null || restano > 0 || finita.current) return;
    finita.current = true;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    onFine({ punteggio: punteggioLampo(giuste), riga: `${it.giochi.tempoScaduto} ${it.giochi.lampoFine(giuste)}` });
  }, [restano, inizio, giuste, onFine]);

  const prossima = () => {
    const n = indice + 1;
    setIndice(n);
    setTessere(tessereLampo(frasi[n % frasi.length]));
    setScelte([]);
    setEsito(null);
  };

  // After checking it moves on to the next sentence by itself (more time to read the right one if it was wrong).
  useEffect(() => {
    if (!esito) return;
    const t = setTimeout(prossima, esito.giusta ? 600 : 2000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [esito]);

  const tocca = (id: number) => {
    if (esito || restano === 0) return;
    const nuove = [...scelte, id];
    setScelte(nuove);
    if (nuove.length < tessere.length) return;
    const giusta = lampoGiusta(
      frase,
      nuove.map((i) => tessere.find((t) => t.id === i)!.parola),
    );
    setEsito({ giusta });
    if (giusta) setGiuste((g) => g + 1);
    void Haptics.notificationAsync(giusta ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
  };

  if (inizio === null) {
    return (
      <SchermoGioco titolo={it.giochi.elenco.lampo.titolo} inCorso={false} fondo={<Pulsante titolo={it.giochi.via} icona="flash" onPress={() => setInizio(Date.now())} />}>
        <View style={st.intro}>
          <Mano size={40}>{it.giochi.elenco.lampo.titolo}</Mano>
          <Text style={[testo.corpo, { textAlign: 'center' }]}>{it.giochi.lampoConsegna}</Text>
        </View>
      </SchermoGioco>
    );
  }

  const urgente = restano <= 10;
  return (
    <SchermoGioco
      titolo={it.giochi.giuste(giuste)}
      destra={<Contatore testo={it.giochi.secondi(restano)} icona="timer-outline" colore={urgente ? colori.rosso : colori.penna} />}
      fondo={
        <View style={st.rigaPulsanti}>
          <Pulsante titolo={it.giochi.cancella} variante="contorno" icona="backspace-outline" onPress={() => setScelte(scelte.slice(0, -1))} disabilitato={!!esito || scelte.length === 0} style={{ flex: 1 }} />
          <Pulsante titolo={it.giochi.salta} variante="contorno" icona="play-skip-forward-outline" onPress={prossima} disabilitato={!!esito} style={{ flex: 1 }} />
        </View>
      }
    >
      <Barra valore={restano / DURATA_LAMPO} colore={urgente ? colori.rosso : colori.penna} altezza={8} />
      <Text accessibilityLanguage="en-US" style={[testo.inglese, { fontSize: 20 }]}>{frase.it}</Text>

      <View style={[st.risposta, esito && (esito.giusta ? st.rispostaGiusta : st.rispostaSbagliata)]} accessibilityLabel="La tua frase">
        {scelte.map((id) => (
          <Pressable
            key={id}
            disabled={!!esito}
            onPress={() => setScelte(scelte.filter((x) => x !== id))}
            style={[st.tessera, st.tesseraScelta]}
            accessibilityRole="button"
            accessibilityHint="Tocca per togliere la parola"
          >
            <Text style={st.tesseraTesto}>{tessere.find((t) => t.id === id)!.parola}</Text>
          </Pressable>
        ))}
      </View>

      {esito && !esito.giusta ? (
        <View accessibilityLiveRegion="polite">
          <Text style={[testo.corpo, { color: colori.rosso }]}>{it.giochi.lampoSbagliata}</Text>
          <Text style={[testo.corpo, { color: colori.rosso, fontWeight: '700', fontSize: 19 }]}>{frase.en}</Text>
        </View>
      ) : (
        <View style={st.banco}>
          {tessere.map((t) => {
            const usata = scelte.includes(t.id);
            return (
              <Pressable
                key={t.id}
                disabled={usata || !!esito}
                onPress={() => tocca(t.id)}
                style={({ pressed }) => [st.tessera, usata && st.tesseraUsata, pressed && { transform: [{ scale: 0.95 }] }]}
                accessibilityRole="button"
                accessibilityState={{ disabled: usata }}
                // Used: it stays as an empty space, but the screen reader must not read the word.
                aria-hidden={usata}
              >
                <Text style={[st.tesseraTesto, usata && { color: 'transparent' }]}>{t.parola}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </SchermoGioco>
  );
}

const st = StyleSheet.create({
  intro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spazi.l },
  rigaPulsanti: { flexDirection: 'row', gap: spazi.m },
  risposta: {
    minHeight: 112,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'flex-start',
    gap: spazi.s,
    padding: spazi.s,
    borderRadius: raggi.medio,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colori.linea,
  },
  rispostaGiusta: { borderColor: colori.verde, borderStyle: 'solid', backgroundColor: colori.verdeChiaro },
  rispostaSbagliata: { borderColor: colori.rosso, borderStyle: 'solid', backgroundColor: colori.rossoChiaro },
  banco: { flexDirection: 'row', flexWrap: 'wrap', gap: spazi.s, justifyContent: 'center' },
  tessera: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: raggi.piccolo,
    backgroundColor: colori.bianco,
    borderWidth: 1,
    borderColor: colori.linea,
    borderBottomWidth: 3,
  },
  tesseraScelta: { borderColor: colori.penna },
  tesseraUsata: { backgroundColor: colori.linea, borderColor: colori.linea },
  tesseraTesto: { fontSize: 18, fontWeight: '600', color: colori.testo },
});
