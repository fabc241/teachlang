import React, { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { SCALA_STRETTA, Text } from '@/ui/Testo';
import { pezziTesto } from '@/ai/prof';
import { DIMENSIONE_PROF } from '@/ai/qvac';
import { useProf } from '@/ai/statoProf';
import { ORDINE_LIVELLI, type Livello } from '@/content';
import { it } from '@/i18n/it';
import { Barra, Icona, Mano, Pulsante } from './componenti';
import { colori, raggi, spazi, testo } from './tema';

const MB = 1_000_000;

/** "Download your teacher" screen: explanation, download with progress, errors. */
export function ScaricaProf() {
  const { fase, avanzamento, errore, scarica, annullaScaricamento, controlla } = useProf();

  if (fase === 'non-adatto') return <ProfNonAdatto />;

  if (fase === 'errore') {
    return (
      <View style={st.riquadro}>
        <Mano colore={colori.rosso} size={28}>
          {it.prof.errore}
        </Mano>
        {errore && <Text style={testo.piccolo}>{errore}</Text>}
        <Pulsante titolo={it.prof.riprova} icona="refresh" onPress={() => void controlla()} />
      </View>
    );
  }

  if (fase === 'scaricamento' && avanzamento) {
    const totale = avanzamento.totale || DIMENSIONE_PROF;
    return (
      <View style={st.riquadro}>
        <Mano size={28}>{it.prof.scaricamento}</Mano>
        <View style={{ gap: spazi.xs }}>
          <Barra valore={avanzamento.percentuale / 100} altezza={12} />
          <View style={st.riga}>
            <Text style={[testo.piccolo, { flex: 1 }]}>
              {it.prof.mb(Math.round(avanzamento.scaricati / MB), Math.round(totale / MB))}
            </Text>
            <Text style={[testo.piccolo, { fontWeight: '700', color: colori.penna }]}>{Math.floor(avanzamento.percentuale)}%</Text>
          </View>
        </View>
        <Text style={testo.piccolo}>{it.prof.tieniAperta}</Text>
        <Pulsante titolo={it.prof.annulla} variante="testo" onPress={annullaScaricamento} />
      </View>
    );
  }

  return (
    <View style={st.riquadro}>
      <Icona name="school-outline" size={40} color={colori.penna} />
      <Mano size={32}>{it.prof.scaricaTitolo}</Mano>
      <Text style={testo.corpo}>{it.prof.scaricaTesto}</Text>
      <Text style={[testo.piccolo, { fontWeight: '600' }]}>
        {it.prof.dimensione((DIMENSIONE_PROF / 1e9).toFixed(1).replace('.', ','))}
      </Text>
      <Pulsante titolo={it.prof.scarica} icona="cloud-download-outline" onPress={() => void scarica()} />
    </View>
  );
}

/** The phone does not have enough memory for the Prof: it explains what still works. */
export function ProfNonAdatto() {
  return (
    <View style={st.riquadro}>
      <Icona name="phone-portrait-outline" size={40} color={colori.penna} />
      <Mano size={28}>{it.prof.nonAdattoTitolo}</Mano>
      <Text style={testo.corpo}>{it.prof.nonAdattoTesto}</Text>
    </View>
  );
}

/** Three dots lighting up one after the other, next to "The Prof is thinking". */
export function StaPensando() {
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const anim = Animated.loop(Animated.timing(t, { toValue: 3, duration: 1200, easing: Easing.linear, useNativeDriver: true }));
    anim.start();
    return () => anim.stop();
  }, [t]);
  return (
    <View style={st.riga} accessibilityLabel={it.prof.pensa} accessibilityLiveRegion="polite">
      <Mano size={24} colore={colori.testoTenue}>
        {it.prof.pensa}
      </Mano>
      {[0, 1, 2].map((i) => (
        <Animated.View
          key={i}
          style={[
            st.puntino,
            { opacity: t.interpolate({ inputRange: [0, i, i + 0.5, i + 1, 3], outputRange: [0.25, 0.25, 1, 0.25, 0.25], extrapolate: 'clamp' }) },
          ]}
        />
      ))}
    </View>
  );
}

/** The Prof's text, with the model's **bold**. */
export function TestoProf({ children }: { children: string }) {
  return (
    <Text style={[testo.corpo, { lineHeight: 25 }]} selectable>
      {pezziTesto(children).map((p, i) =>
        p.grassetto ? (
          <Text key={i} style={{ fontWeight: '700' }}>
            {p.testo}
          </Text>
        ) : (
          p.testo
        ),
      )}
    </Text>
  );
}

/** List of questions to tap. */
export function Suggerimenti({ domande, onScegli }: { domande: { domanda: string }[]; onScegli: (d: string) => void }) {
  return (
    <View style={{ gap: spazi.s }}>
      {domande.map(({ domanda }) => (
        <Pressable
          key={domanda}
          accessibilityRole="button"
          onPress={() => onScegli(domanda)}
          style={({ pressed }) => [st.suggerimento, pressed && { opacity: 0.6 }]}
        >
          <Icona name="chatbubble-ellipses-outline" size={18} color={colori.penna} />
          <Text style={[testo.corpo, { flex: 1, color: colori.penna }]}>{domanda}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Choice of level for the Prof's explanations. */
export function SceltaLivello({ livello, onCambia }: { livello: Livello; onCambia: (l: Livello) => void }) {
  return (
    <View style={st.riga} accessibilityRole="radiogroup" accessibilityLabel={it.prof.livello}>
      {ORDINE_LIVELLI.map((l) => {
        const scelto = l === livello;
        return (
          <Pressable
            key={l}
            accessibilityRole="radio"
            accessibilityLabel={`${it.impostazioni.livelloNome} ${l}`}
            accessibilityState={{ selected: scelto }}
            onPress={() => onCambia(l)}
            style={[st.livello, scelto && st.livelloScelto]}
          >
            {/* Six tiles in a row: they grow up to double, beyond that they would not fit. */}
            <Text maxFontSizeMultiplier={SCALA_STRETTA} style={[st.livelloTesto, scelto && { color: colori.bianco }]}>
              {l}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const st = StyleSheet.create({
  riquadro: {
    gap: spazi.m,
    padding: spazi.l,
    borderRadius: raggi.medio,
    backgroundColor: colori.bianco,
    borderWidth: 1,
    borderColor: colori.linea,
  },
  riga: { flexDirection: 'row', alignItems: 'center', gap: spazi.s },
  puntino: { width: 7, height: 7, borderRadius: 4, backgroundColor: colori.penna },
  suggerimento: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.s,
    paddingVertical: spazi.m,
    paddingHorizontal: spazi.m,
    borderRadius: raggi.piccolo,
    backgroundColor: colori.pennaChiara,
  },
  livello: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spazi.s,
    borderRadius: raggi.piccolo,
    borderWidth: 1,
    borderColor: colori.linea,
    backgroundColor: colori.bianco,
  },
  livelloScelto: { backgroundColor: colori.penna, borderColor: colori.penna },
  livelloTesto: { fontSize: 15, fontWeight: '700', color: colori.testo },
});
