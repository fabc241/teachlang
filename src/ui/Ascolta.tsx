import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from '@/ui/Testo';
import { useVoce } from '@/ai/statoVoce';
import { DIMENSIONE_VOCE, SIMULATA } from '@/ai/voce';
import { VELOCITA, hash, pezziDaTesto, type Pezzo, type Velocita } from '@/ai/voce-logica';
import { it } from '@/i18n/it';
import { useProgressi } from '@/progress/store';
import { Barra, Icona, Mano, Pulsante, Riga } from './componenti';
import { conferma } from './Pagina';
import { colori, raggi, spazi, testo } from './tema';

const MB = 1_000_000;
const mbVoce = Math.round(DIMENSIONE_VOCE / MB);

/** Asks to download the voice and, once the download is done, reads the sentences. */
function scaricaEAscolta(id: string, pezzi: Pezzo[], lento?: boolean) {
  const v = useVoce.getState();
  if (v.fase === 'pronta') return void v.ascolta(id, pezzi, { lento });
  if (v.fase === 'scaricamento') return;
  conferma(it.voce.chiediDownload, it.voce.chiediDownloadDettaglio(mbVoce), it.voce.scaricaOk, it.voce.annulla, () => {
    void useVoce
      .getState()
      .scarica()
      .then(() => useVoce.getState().ascolta(id, pezzi, { lento }));
  });
}

/** Checks once whether the voice is already on the phone. */
function useControllaVoce() {
  const fase = useVoce((s) => s.fase);
  useEffect(() => {
    if (fase === 'controllo' || fase === 'errore') void useVoce.getState().controlla();
    // Only on opening: after an error it is retried from the button.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return fase;
}

/**
 * Small speaker next to an English sentence: tap to listen, tap again to stop.
 * `soloSePronta`: it does not appear until the voice is downloaded (in exercises, so as not to distract).
 */
export function PulsanteAscolta({
  testo: frase,
  pezzi: dati,
  voce = 'F1',
  soloSePronta = false,
  colore = colori.penna,
  size = 22,
  etichetta,
  style,
}: {
  /** With a label the button becomes large, with icon and text ("Listen"): easier to see and tap. */
  etichetta?: string;
  testo?: string;
  pezzi?: Pezzo[];
  voce?: Pezzo['voce'];
  soloSePronta?: boolean;
  colore?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const pezzi = useMemo(() => dati ?? (frase ? pezziDaTesto(frase, voce) : []), [dati, frase, voce]);
  const id = useMemo(() => `p-${hash(JSON.stringify(pezzi))}`, [pezzi]);
  const fase = useControllaVoce();
  const stato = useVoce((s) => (s.inCorso?.id === id ? s.inCorso.stato : null));
  const percentuale = useVoce((s) => (s.fase === 'scaricamento' ? Math.floor(s.avanzamento?.percentuale ?? 0) : null));

  if (pezzi.length === 0 || (soloSePronta && fase !== 'pronta')) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={stato ? it.voce.ferma : `${it.voce.ascolta}: ${pezzi.map((p) => p.testo).join(' ')}`}
      onPress={() => scaricaEAscolta(id, pezzi)}
      hitSlop={10}
      style={({ pressed }) => [etichetta ? st.conEtichetta : st.piccolo, pressed && { opacity: 0.5 }, style]}
    >
      {stato === 'prepara' ? (
        <ActivityIndicator size="small" color={colore} />
      ) : percentuale !== null ? (
        <Text style={[st.percentuale, { color: colore }, etichetta && { fontSize: 17 }]}>{percentuale}%</Text>
      ) : (
        <Icona name={stato === 'parla' ? 'stop-circle-outline' : 'volume-medium-outline'} size={size} color={colore} />
      )}
      {etichetta && percentuale === null && (
        <Text style={[st.etichetta, { color: colore }]}>{stato === 'parla' ? it.voce.ferma : etichetta}</Text>
      )}
    </Pressable>
  );
}

/** Waves that move while the voice speaks. */
function Onde({ attive }: { attive: boolean }) {
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!attive) return;
    const anim = Animated.loop(Animated.timing(t, { toValue: 1, duration: 900, easing: Easing.linear, useNativeDriver: true }));
    anim.start();
    return () => {
      anim.stop();
      t.setValue(0);
    };
  }, [attive, t]);
  return (
    <View style={st.onde} pointerEvents="none">
      {[0, 1, 2, 3, 4].map((i) => (
        <Animated.View
          key={i}
          style={[
            st.onda,
            {
              transform: [
                {
                  scaleY: attive
                    ? t.interpolate({ inputRange: [0, 0.5, 1], outputRange: i % 2 ? [0.4, 1, 0.4] : [1, 0.4, 1] })
                    : 0.35,
                },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
}

/**
 * The player for the listening exercises: a big "Listen" button and the tortoise to listen again more
 * slowly. With `automatico` it starts by itself when the exercise appears.
 */
export function LettoreAscolto({ chiave, pezzi, automatico = true }: { chiave: string; pezzi: Pezzo[]; automatico?: boolean }) {
  const fase = useVoce((s) => s.fase);
  const idNormale = `${chiave}-n`;
  const idLento = `${chiave}-l`;
  const nostro = (id?: string) => id === idNormale || id === idLento;
  const inCorso = useVoce((s) => (nostro(s.inCorso?.id) ? s.inCorso : null));

  useEffect(() => {
    if (automatico && useVoce.getState().fase === 'pronta') void useVoce.getState().ascolta(idNormale, pezzi);
    return () => {
      if (nostro(useVoce.getState().inCorso?.id)) useVoce.getState().ferma();
    };
    // Only once, when the exercise appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chiave]);

  if (fase !== 'pronta') return <ScaricaVoce messaggio={it.ascolto.serveVoce} />;
  const normale = inCorso?.id === idNormale ? inCorso.stato : null;
  const lento = inCorso?.id === idLento ? inCorso.stato : null;
  return (
    <View style={st.lettore}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={normale ? it.voce.ferma : it.voce.ascolta}
        onPress={() => void useVoce.getState().ascolta(idNormale, pezzi)}
        style={({ pressed }) => [st.grande, pressed && { transform: [{ scale: 0.96 }] }]}
      >
        {normale === 'prepara' ? (
          <ActivityIndicator size="large" color={colori.bianco} />
        ) : (
          <Icona name={normale === 'parla' ? 'stop' : 'volume-high'} size={44} color={colori.bianco} />
        )}
      </Pressable>
      <View style={{ alignItems: 'center', gap: spazi.s }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={lento ? it.voce.ferma : it.voce.lento}
          onPress={() => void useVoce.getState().ascolta(idLento, pezzi, { lento: true })}
          style={({ pressed }) => [st.tartaruga, pressed && { opacity: 0.6 }]}
        >
          {lento === 'prepara' ? (
            <ActivityIndicator size="small" color={colori.penna} />
          ) : (
            <Text style={{ fontSize: 26 }} accessibilityElementsHidden>
              🐢
            </Text>
          )}
        </Pressable>
        <Text style={testo.piccolo}>{it.voce.lento}</Text>
      </View>
      <View style={{ position: 'absolute', bottom: -spazi.l, left: 0, right: 0, alignItems: 'center' }}>
        {normale === 'prepara' || lento === 'prepara' ? (
          <Text style={testo.piccolo}>{it.voce.preparando}</Text>
        ) : (
          <Onde attive={!!(normale || lento)} />
        )}
      </View>
    </View>
  );
}

/** "Download the English voice" screen: explanation, download with progress, errors. */
export function ScaricaVoce({ messaggio }: { messaggio?: string }) {
  const fase = useControllaVoce();
  const { avanzamento, errore, scarica, annullaScaricamento, controlla } = useVoce();

  if (fase === 'controllo') return <ActivityIndicator color={colori.penna} style={{ marginVertical: spazi.xl }} />;
  if (fase === 'pronta') return null;

  if (fase === 'errore') {
    return (
      <View style={st.riquadro}>
        <Mano colore={colori.rosso} size={28}>
          {it.voce.errore}
        </Mano>
        {errore && <Text style={testo.piccolo}>{errore}</Text>}
        <Pulsante titolo={it.voce.riprova} icona="refresh" onPress={() => void controlla()} />
      </View>
    );
  }

  if (fase === 'scaricamento' && avanzamento) {
    const totale = avanzamento.totale || DIMENSIONE_VOCE;
    return (
      <View style={st.riquadro}>
        <Mano size={28}>{it.voce.scaricamento}</Mano>
        <View style={{ gap: spazi.xs }}>
          <Barra valore={avanzamento.percentuale / 100} altezza={12} />
          <View style={st.riga}>
            <Text style={[testo.piccolo, { flex: 1 }]}>{it.voce.mb(Math.round(avanzamento.scaricati / MB), Math.round(totale / MB))}</Text>
            <Text style={[testo.piccolo, { fontWeight: '700', color: colori.penna }]}>{Math.floor(avanzamento.percentuale)}%</Text>
          </View>
        </View>
        <Pulsante titolo={it.voce.annulla} variante="testo" onPress={annullaScaricamento} />
      </View>
    );
  }

  return (
    <View style={st.riquadro}>
      <Icona name="headset-outline" size={40} color={colori.penna} />
      <Mano size={32}>{it.voce.scaricaTitolo}</Mano>
      {messaggio && <Text style={[testo.corpo, { fontWeight: '600' }]}>{messaggio}</Text>}
      <Text style={testo.corpo}>{it.voce.scaricaTesto}</Text>
      <Text style={[testo.piccolo, { fontWeight: '600' }]}>{it.voce.dimensione(mbVoce)}</Text>
      <Pulsante titolo={it.voce.scarica} icona="cloud-download-outline" onPress={() => void scarica()} />
    </View>
  );
}

const VELOCITA_ORDINE = Object.keys(VELOCITA) as Velocita[];

/** Choice of the voice speed, with a button to try it. */
export function SceltaVelocita() {
  const velocita = useProgressi((s) => s.velocitaVoce);
  const imposta = useProgressi((s) => s.impostaVelocitaVoce);
  useControllaVoce();
  return (
    <View style={{ gap: spazi.s }}>
      <Riga style={st.riga} accessibilityRole="radiogroup" accessibilityLabel={it.voce.velocita}>
        {VELOCITA_ORDINE.map((v) => {
          const scelta = v === velocita;
          return (
            <Pressable
              key={v}
              accessibilityRole="radio"
              accessibilityState={{ selected: scelta }}
              onPress={() => {
                useVoce.getState().ferma();
                imposta(v);
              }}
              style={[st.velocita, scelta && st.velocitaScelta]}
            >
              <Text style={[st.velocitaTesto, scelta && { color: colori.bianco }]}>{it.voce.velocitaNomi[v]}</Text>
            </Pressable>
          );
        })}
      </Riga>
      <Riga style={st.riga}>
        <Text style={[testo.piccolo, { flex: 1 }]}>{it.voce.velocitaDettagli[velocita]}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => scaricaEAscolta(`prova-${velocita}`, [{ testo: it.voce.fraseProva, voce: 'F1' }])}
          style={({ pressed }) => [st.riga, { gap: 4 }, pressed && { opacity: 0.6 }]}
        >
          <Icona name="play-circle-outline" size={20} color={colori.penna} />
          <Text style={[testo.piccolo, { color: colori.penna, fontWeight: '700' }]}>{it.voce.prova}</Text>
        </Pressable>
      </Riga>
      {SIMULATA && <Text style={[testo.piccolo, { color: colori.rosso }]}>{it.voce.simulata}</Text>}
    </View>
  );
}

const st = StyleSheet.create({
  piccolo: { minWidth: 28, minHeight: 28, alignItems: 'center', justifyContent: 'center' },
  conEtichetta: {
    minHeight: 56,
    paddingHorizontal: spazi.l,
    borderRadius: raggi.medio,
    backgroundColor: colori.pennaChiara,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spazi.s,
  },
  etichetta: { fontSize: 19, fontWeight: '700' },
  percentuale: { fontSize: 11, fontWeight: '700' },
  riquadro: {
    gap: spazi.m,
    padding: spazi.l,
    borderRadius: raggi.medio,
    backgroundColor: colori.bianco,
    borderWidth: 1,
    borderColor: colori.linea,
  },
  riga: { flexDirection: 'row', alignItems: 'center', gap: spazi.s },
  lettore: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spazi.xxl, paddingVertical: spazi.l, marginBottom: spazi.l },
  grande: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colori.penna,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colori.penna,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  tartaruga: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1.5,
    borderColor: colori.penna,
    backgroundColor: colori.bianco,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onde: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 20 },
  onda: { width: 4, height: 20, borderRadius: 2, backgroundColor: colori.penna },
  velocita: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spazi.s,
    borderRadius: raggi.piccolo,
    borderWidth: 1,
    borderColor: colori.linea,
    backgroundColor: colori.bianco,
  },
  velocitaScelta: { backgroundColor: colori.penna, borderColor: colori.penna },
  velocitaTesto: { fontSize: 15, fontWeight: '700', color: colori.testo },
});
