// Settings → Licences and credits: the third-party components and the voice's usage restrictions.

import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { LICENZE, LIMITI_VOCE } from '@/content/licenze';
import { it } from '@/i18n/it';
import { Icona, Pulsante } from '@/ui/componenti';
import { Text } from '@/ui/Testo';
import { colori, raggi, spazi, testo } from '@/ui/tema';

export default function Licenze() {
  const t = it.licenze;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colori.carta }} contentContainerStyle={st.contenuto}>
      <View style={st.testata}>
        <Text style={[testo.titolo, { flexShrink: 1 }]} accessibilityRole="header">
          {t.titolo}
        </Text>
        <Pulsante titolo={it.impostazioni.chiudi} variante="testo" onPress={() => router.back()} />
      </View>
      <Text style={testo.corpo}>{t.intro}</Text>

      <View style={{ gap: spazi.s }}>
        {LICENZE.map((l) => (
          <Pressable
            key={l.nome}
            accessibilityRole="link"
            accessibilityLabel={`${l.nome}, ${l.licenza}. ${t.apri(l.nome)}`}
            onPress={() => void Linking.openURL(l.link)}
            style={({ pressed }) => [st.voce, pressed && { opacity: 0.6 }]}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[testo.corpo, { fontWeight: '700' }]}>{l.nome}</Text>
              <Text style={testo.piccolo}>{l.uso}</Text>
              <Text style={testo.piccolo}>
                {l.autori} · {l.licenza}
              </Text>
            </View>
            <Icona name="open-outline" size={20} color={colori.penna} />
          </Pressable>
        ))}
      </View>

      <View style={{ gap: spazi.s }}>
        <Text style={testo.sottotitolo} accessibilityRole="header">
          {t.limitiTitolo}
        </Text>
        {LIMITI_VOCE.map((l) => (
          <View key={l} style={st.limite}>
            <Text style={testo.piccolo}>•</Text>
            <Text style={[testo.piccolo, { flex: 1 }]}>{l}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  contenuto: { padding: spazi.xl, gap: spazi.xl },
  testata: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spazi.s },
  voce: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.m,
    padding: spazi.m,
    borderRadius: raggi.medio,
    borderWidth: 1,
    borderColor: colori.linea,
    backgroundColor: colori.bianco,
  },
  limite: { flexDirection: 'row', gap: spazi.s },
});
