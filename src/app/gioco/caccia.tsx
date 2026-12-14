import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { fermaVoce, useVoce } from '@/ai/statoVoce';
import { schedaPerId } from '@/content';
import { FRASI_CACCIA, fraseCorretta, giroCaccia, pezziCaccia, punteggioCaccia } from '@/giochi/logica';
import { it } from '@/i18n/it';
import { useProgressi } from '@/progress/store';
import { PulsanteAscolta } from '@/ui/Ascolta';
import { Icona, Mano, Pulsante } from '@/ui/componenti';
import { Contatore, Partite, SchermoGioco, type FinePartita } from '@/ui/giochi/SchermoGioco';
import { colori, raggi, spazi, testo } from '@/ui/tema';

export default function Caccia() {
  return <Partite gioco="caccia" Partita={PartitaCaccia} />;
}

function PartitaCaccia({ onFine }: { onFine: (f: FinePartita) => void }) {
  const [giro] = useState(() => {
    return giroCaccia(useProgressi.getState(), FRASI_CACCIA);
  });
  const [indice, setIndice] = useState(0);
  const [tocco, setTocco] = useState<number | null>(null);
  const [trovati, setTrovati] = useState(0);
  const e = giro[indice];
  const pezzi = pezziCaccia(e);
  const trovato = tocco !== null && pezzi[tocco].vale;
  const scheda = e.schedaId ? schedaPerId(e.schedaId) : undefined;

  useEffect(() => {
    void useVoce.getState().controlla();
    return fermaVoce;
  }, []);

  const tocca = (i: number) => {
    if (tocco !== null) return;
    setTocco(i);
    if (pezzi[i].vale) setTrovati((n) => n + 1);
    void Haptics.notificationAsync(pezzi[i].vale ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
  };

  const avanti = () => {
    if (indice + 1 < giro.length) {
      setIndice(indice + 1);
      setTocco(null);
      return;
    }
    onFine({ punteggio: punteggioCaccia(trovati, giro.length), riga: it.giochi.cacciaFine(trovati, giro.length) });
  };

  return (
    <SchermoGioco
      titolo={it.giochi.cacciaN(indice + 1, giro.length)}
      inCorso={indice > 0 || tocco !== null}
      destra={<Contatore testo={String(trovati)} icona="eye" />}
      fondo={tocco !== null ? <Pulsante titolo={it.giochi.continua} variante={trovato ? 'verde' : 'rosso'} onPress={avanti} /> : undefined}
    >
      <Text style={[testo.piccolo, { fontWeight: '600' }]}>{it.giochi.cacciaConsegna}</Text>
      <View style={st.frase}>
        {pezzi.map((p, i) => {
          const toccata = tocco === i;
          const svela = tocco !== null && p.errore;
          return (
            <Pressable
              key={i}
              onPress={() => tocca(i)}
              disabled={tocco !== null}
              accessibilityRole="button"
              accessibilityLabel={p.testo}
              style={({ pressed }) => [
                st.parola,
                svela && st.parolaErrore,
                toccata && !p.vale && st.parolaSbagliata,
                toccata && p.vale && !p.errore && st.parolaAnche,
                pressed && { transform: [{ scale: 0.95 }] },
              ]}
            >
              <Text style={[st.testoParola, svela && { color: colori.rosso, textDecorationLine: 'line-through' }, toccata && !p.vale && { color: colori.testoTenue }]}>{p.testo}</Text>
              {svela && <Text style={[st.testoParola, { color: colori.verde }]}>{e.corretta}</Text>}
            </Pressable>
          );
        })}
      </View>

      {tocco !== null && (
        <View style={{ gap: spazi.s }} accessibilityLiveRegion="polite">
          <Mano colore={trovato ? colori.verde : colori.rosso} size={34}>
            {trovato ? it.giochi.trovato : it.giochi.nonTrovato}
          </Mano>
          <View style={st.giusta}>
            <Text style={[testo.piccolo, { fontWeight: '700' }]}>{it.giochi.giusta}</Text>
            <View style={st.riga}>
              <Text style={[testo.corpo, { fontWeight: '700', color: colori.verde, flex: 1 }]}>{fraseCorretta(e)}</Text>
              <PulsanteAscolta testo={fraseCorretta(e)} soloSePronta colore={colori.verde} />
            </View>
            <Text style={testo.piccolo}>{e.it}</Text>
          </View>
          <Text style={testo.corpo}>{e.spiegazione}</Text>
          {scheda && (
            <Pressable accessibilityRole="link" onPress={() => router.push(`/scheda/${scheda.id}`)} style={({ pressed }) => [st.riga, pressed && { opacity: 0.6 }]}>
              <Icona name="book-outline" size={18} color={colori.penna} />
              <Text style={[testo.piccolo, { color: colori.penna, fontWeight: '700' }]}>{it.giochi.ripassa(scheda.titolo)}</Text>
            </Pressable>
          )}
        </View>
      )}
    </SchermoGioco>
  );
}

const st = StyleSheet.create({
  frase: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spazi.s,
    padding: spazi.l,
    borderRadius: raggi.medio,
    backgroundColor: colori.bianco,
    borderWidth: 1,
    borderColor: colori.linea,
  },
  parola: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: raggi.piccolo,
    borderWidth: 1,
    borderColor: colori.linea,
    borderBottomWidth: 3,
    backgroundColor: colori.carta,
  },
  parolaErrore: { borderColor: colori.verde, backgroundColor: colori.verdeChiaro },
  parolaSbagliata: { borderColor: colori.rosso, backgroundColor: colori.rossoChiaro },
  parolaAnche: { borderColor: colori.verde },
  testoParola: { fontSize: 21, fontWeight: '600', color: colori.testo },
  giusta: { gap: 4, padding: spazi.m, borderRadius: raggi.piccolo, backgroundColor: colori.verdeChiaro },
  riga: { flexDirection: 'row', alignItems: 'center', gap: spazi.s },
});
