import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { router, useFocusEffect } from 'expo-router';
import { domandeSuggerite } from '@/ai/prof';
import { SIMULATO } from '@/ai/qvac';
import { profInUso, profNonInUso, useProf } from '@/ai/statoProf';
import { ORDINE_LIVELLI, SCHEDE } from '@/content';
import { it } from '@/i18n/it';
import { useProgressi } from '@/progress/store';
import { Icona, Mano } from '@/ui/componenti';
import { Pagina } from '@/ui/Pagina';
import { SceltaLivello, ScaricaProf, Suggerimenti } from '@/ui/Prof';
import { colori, raggi, spazi, testo } from '@/ui/tema';

export default function Prof() {
  const fase = useProf((s) => s.fase);
  const inPreparazione = useProf((s) => s.inPreparazione);
  const livello = useProgressi((s) => s.livello);
  const impostaLivello = useProgressi((s) => s.impostaLivello);
  const [seme] = useState(() => Math.floor(Math.random() * 1000));
  const suggerite = useMemo(() => domandeSuggerite(SCHEDE, livello, 4, seme), [livello, seme]);

  // Loads the model only when the student opens the Prof; frees it if they leave for a while.
  useFocusEffect(
    useCallback(() => {
      profInUso();
      const { controlla } = useProf.getState();
      void controlla().then(() => useProf.getState().prepara(useProgressi.getState().livello));
      return () => profNonInUso();
    }, []),
  );

  const pronto = fase === 'caricamento' || fase === 'pronto';
  const apriChat = (domanda?: string) =>
    router.push(domanda ? { pathname: '/chat', params: { domanda } } : { pathname: '/chat', params: { scrivi: '1' } });

  return (
    <Pagina titolo={it.prof.titolo}>
      {fase === 'controllo' ? null : !pronto ? (
        <ScaricaProf />
      ) : (
        <View style={{ gap: spazi.l }}>
          <Text style={testo.corpo}>{it.prof.intro}</Text>
          {SIMULATO && <Text style={[testo.piccolo, { color: colori.rosso }]}>{it.prof.simulato}</Text>}
          <Pressable
            accessibilityRole="button"
            onPress={() => apriChat()}
            style={({ pressed }) => [st.finto, pressed && { opacity: 0.7 }]}
          >
            <Text style={[testo.corpo, { flex: 1, color: colori.testoTenue }]}>{it.prof.scrivi}</Text>
            <Icona name="arrow-up-circle" size={30} color={colori.penna} />
          </Pressable>
          {inPreparazione && <Text style={testo.piccolo}>{it.prof.preparazione}</Text>}
          <View style={{ gap: spazi.s }}>
            <Mano size={26}>{it.prof.prova}</Mano>
            <Suggerimenti domande={suggerite} onScegli={apriChat} />
          </View>
          <View style={{ gap: spazi.s }}>
            <Text style={testo.piccolo}>{it.prof.livello}</Text>
            <SceltaLivello livello={livello} onCambia={impostaLivello} />
          </View>
        </View>
      )}

      <View>
        <Text style={testo.sottotitolo}>{it.prof.schede}</Text>
        <Text style={[testo.piccolo, { marginBottom: spazi.s }]}>{it.prof.schedeDettaglio}</Text>
        {ORDINE_LIVELLI.filter((l) => SCHEDE.some((s) => s.livello === l)).map((l) => (
          <View key={l} style={{ marginTop: spazi.m }}>
            <Mano size={24} colore={colori.testoTenue}>
              {l}
            </Mano>
            {SCHEDE.filter((s) => s.livello === l).map((s) => (
              <Pressable
                key={s.id}
                onPress={() => router.push(`/scheda/${s.id}`)}
                accessibilityRole="button"
                style={({ pressed }) => [st.riga, pressed && { opacity: 0.6 }]}
              >
                <Text style={[testo.corpo, { flex: 1, fontWeight: '600' }]}>{s.titolo}</Text>
                <Icona name="chevron-forward" size={18} color={colori.spento} />
              </Pressable>
            ))}
          </View>
        ))}
      </View>
    </Pagina>
  );
}

const st = StyleSheet.create({
  finto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.s,
    paddingLeft: spazi.l,
    paddingRight: spazi.s,
    paddingVertical: spazi.s,
    minHeight: 52,
    borderRadius: raggi.grande,
    borderWidth: 1.5,
    borderColor: colori.penna,
    backgroundColor: colori.bianco,
  },
  riga: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.s,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colori.linea,
  },
});
