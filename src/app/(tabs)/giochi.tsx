import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { router, type Href } from 'expo-router';
import { paroleDisponibili } from '@/giochi/logica';
import { it } from '@/i18n/it';
import type { TipoGioco } from '@/progress/logica';
import { useProgressi } from '@/progress/store';
import { Icona, Riga, type NomeIcona } from '@/ui/componenti';
import { Pagina } from '@/ui/Pagina';
import { colori, raggi, spazi, testo } from '@/ui/tema';

const GIOCHI: { gioco: TipoGioco; percorso: Href; colore: string; serve?: 'voce' | 'microfono' }[] = [
  { gioco: 'memory', percorso: '/gioco/memory', colore: colori.penna },
  { gioco: 'impiccato', percorso: '/gioco/impiccato', colore: colori.testo },
  { gioco: 'lampo', percorso: '/gioco/lampo', colore: colori.arancione },
  { gioco: 'ascolto', percorso: '/gioco/ascolto-veloce', colore: colori.penna, serve: 'voce' },
  { gioco: 'scioglilingua', percorso: '/gioco/scioglilingua', colore: colori.rosso, serve: 'microfono' },
  { gioco: 'caccia', percorso: '/gioco/caccia', colore: colori.verde },
];

export default function Giochi() {
  const giochi = useProgressi((s) => s.giochi);
  const nParole = useProgressi((s) => paroleDisponibili(s).length);
  return (
    <Pagina titolo={it.giochi.titolo}>
      <View style={{ gap: spazi.xs }}>
        <Text style={testo.corpo}>{it.giochi.intro}</Text>
        <Text style={testo.piccolo}>{it.giochi.parole(nParole)}</Text>
      </View>
      <View style={{ gap: spazi.m }}>
        {GIOCHI.map(({ gioco, percorso, colore, serve }) => {
          const g = it.giochi.elenco[gioco];
          const r = giochi[gioco];
          return (
            <Riga key={gioco} onPress={() => router.push(percorso)} style={st.carta}>
              <View style={[st.icona, { backgroundColor: colore }]}>
                <Icona name={g.icona as NomeIcona} size={26} color={colori.bianco} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={testo.sottotitolo}>{g.titolo}</Text>
                <Text style={testo.piccolo}>{g.testo}</Text>
                {serve && (
                  <View style={st.serve}>
                    <Icona name={serve === 'voce' ? 'volume-medium-outline' : 'mic-outline'} size={14} color={colori.testoTenue} />
                    <Text style={[testo.piccolo, { fontSize: 13 }]}>{serve === 'voce' ? it.giochi.serveVoce : it.giochi.serveMicrofono}</Text>
                  </View>
                )}
                {r && (
                  <Text style={[testo.piccolo, { color: colori.verde, fontWeight: '600' }]}>
                    {it.giochi.migliore(r.migliore)} · {it.giochi.partite(r.partite)}
                  </Text>
                )}
              </View>
              <Icona name="chevron-forward" size={20} color={colori.spento} />
            </Riga>
          );
        })}
      </View>
    </Pagina>
  );
}

const st = StyleSheet.create({
  carta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.m,
    padding: spazi.l,
    borderRadius: raggi.medio,
    borderWidth: 1,
    borderColor: colori.linea,
    backgroundColor: colori.bianco,
  },
  icona: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  serve: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
