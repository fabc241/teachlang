import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { router } from 'expo-router';
import { it } from '@/i18n/it';
import { medagliaPerId, type Medaglia } from '@/progress/medaglie';
import { useProgressi } from '@/progress/store';
import { Icona, Mano, type NomeIcona } from './componenti';
import { colori, raggi, spazi, testo } from './tema';

/** A medal's circle: coloured if earned, grey if still to get. */
export function IconaMedaglia({ medaglia, ottenuta, size = 52 }: { medaglia: Medaglia; ottenuta: boolean; size?: number }) {
  return (
    <View
      style={[
        st.tondo,
        { width: size, height: size, borderRadius: size / 2 },
        ottenuta ? { backgroundColor: colori.evidenziatore, borderColor: colori.arancione } : { backgroundColor: colori.bianco, borderColor: colori.linea },
      ]}
    >
      <Icona name={medaglia.icona as NomeIcona} size={size * 0.48} color={ottenuta ? colori.arancione : colori.spento} />
    </View>
  );
}

/**
 * The medals that just arrived, on the end screen. Leaving the screen marks them as seen.
 */
export function MedaglieNuove() {
  const nuove = useProgressi((s) => s.medaglieNuove);
  useEffect(() => () => useProgressi.getState().medaglieViste(), []);
  const medaglie = nuove.map(medagliaPerId).filter((m): m is Medaglia => !!m);
  if (medaglie.length === 0) return null;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push('/medaglie')}
      style={({ pressed }) => [st.nuove, pressed && { opacity: 0.8 }]}
      accessibilityLabel={`${medaglie.length === 1 ? it.medaglie.nuova : it.medaglie.nuove} ${medaglie.map((m) => m.titolo).join(', ')}`}
    >
      <Mano colore={colori.arancione} size={28}>
        {medaglie.length === 1 ? it.medaglie.nuova : it.medaglie.nuove}
      </Mano>
      {medaglie.slice(0, 3).map((m) => (
        <View key={m.id} style={st.riga}>
          <IconaMedaglia medaglia={m} ottenuta size={40} />
          <View style={{ flex: 1 }}>
            <Text style={[testo.corpo, { fontWeight: '700' }]}>{m.titolo}</Text>
            <Text style={testo.piccolo}>{m.descrizione}</Text>
          </View>
        </View>
      ))}
      {medaglie.length > 3 && <Text style={testo.piccolo}>+{medaglie.length - 3}</Text>}
    </Pressable>
  );
}

const st = StyleSheet.create({
  tondo: { alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  nuove: {
    alignSelf: 'stretch',
    gap: spazi.s,
    marginTop: spazi.xl,
    padding: spazi.l,
    borderRadius: raggi.medio,
    backgroundColor: colori.arancioneChiaro,
    borderWidth: 1,
    borderColor: colori.arancione,
  },
  riga: { flexDirection: 'row', alignItems: 'center', gap: spazi.m },
});
