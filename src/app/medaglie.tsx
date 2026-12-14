import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { router } from 'expo-router';
import { it } from '@/i18n/it';
import { MEDAGLIE } from '@/progress/medaglie';
import { useProgressi } from '@/progress/store';
import { Barra, Pulsante } from '@/ui/componenti';
import { IconaMedaglia } from '@/ui/Medaglie';
import { colori, spazi, testo } from '@/ui/tema';

/** "2026-12-10" → "10 dicembre 2026". */
function data(giorno: string) {
  const [y, m, d] = giorno.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function Medaglie() {
  const p = useProgressi();
  // The earned ones first (most recent at the top), then those still to get, closest first.
  const elenco = MEDAGLIE.map((m) => {
    const [fatti, totale] = m.avanzamento(p);
    return { m, fatti, totale, il: p.medaglie[m.id] };
  }).sort((a, b) => (a.il && b.il ? b.il.localeCompare(a.il) : a.il ? -1 : b.il ? 1 : b.fatti / b.totale - a.fatti / a.totale));
  const ottenute = elenco.filter((x) => x.il).length;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colori.carta }} contentContainerStyle={st.contenuto}>
      <View style={st.testata}>
        <View style={{ flex: 1 }}>
          <Text style={testo.titolo}>{it.medaglie.titolo}</Text>
          <Text style={testo.piccolo}>{it.medaglie.ottenute(ottenute, MEDAGLIE.length)}</Text>
        </View>
        <Pulsante titolo={it.medaglie.chiudi} variante="testo" onPress={() => router.back()} />
      </View>
      <Text style={testo.corpo}>{it.medaglie.intro}</Text>
      <View>
        {elenco.map(({ m, fatti, totale, il }) => (
          <View key={m.id} style={st.riga} accessible accessibilityLabel={`${m.titolo}. ${m.descrizione} ${il ? it.medaglie.il(data(il)) : `${fatti} di ${totale}`}`}>
            <IconaMedaglia medaglia={m} ottenuta={!!il} />
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={[testo.corpo, { fontWeight: '700' }, !il && { color: colori.testoTenue }]}>{m.titolo}</Text>
              <Text style={testo.piccolo}>{m.descrizione}</Text>
              {il ? (
                <Text style={[testo.piccolo, { color: colori.arancione, fontWeight: '600' }]}>{it.medaglie.il(data(il))}</Text>
              ) : (
                totale > 1 && (
                  <View style={st.avanzamento}>
                    <Barra valore={fatti / totale} altezza={6} colore={colori.arancione} style={{ flex: 1 }} />
                    <Text style={[testo.piccolo, { fontSize: 13 }]}>
                      {fatti}/{totale}
                    </Text>
                  </View>
                )
              )}
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  contenuto: { padding: spazi.xl, gap: spazi.l },
  testata: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  riga: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.m,
    paddingVertical: spazi.m,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colori.linea,
  },
  avanzamento: { flexDirection: 'row', alignItems: 'center', gap: spazi.s, marginTop: 2 },
});
