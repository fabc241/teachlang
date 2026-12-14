import React from 'react';
import { Alert, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Text, useTestoGrande } from '@/ui/Testo';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colori, spazi, testo } from './tema';

/** A tab page: big title and scrolling content. */
export function Pagina({ titolo, sottotitolo, destra, children }: { titolo: string; sottotitolo?: string; destra?: React.ReactNode; children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  // With very large text the button on the right (e.g. Settings) goes above the title, which then gets the full width.
  const grande = useTestoGrande();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colori.carta }}
      contentContainerStyle={[st.contenuto, { paddingTop: insets.top + spazi.l, paddingBottom: insets.bottom + 96 }]}
    >
      <View style={[st.testata, grande && st.testataGrande]}>
        <View style={grande ? { alignSelf: 'stretch' } : { flex: 1 }}>
          <Text style={testo.titolo} accessibilityRole="header">
            {titolo}
          </Text>
          {sottotitolo && <Text style={[testo.piccolo, { marginTop: 2 }]}>{sottotitolo}</Text>}
        </View>
        {destra}
      </View>
      {children}
    </ScrollView>
  );
}

/** Confirmation with two buttons (also works in the web preview). */
export function conferma(titolo: string, messaggio: string, ok: string, annulla: string, onOk: () => void, distruttivo = false) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(`${titolo}\n\n${messaggio}`)) onOk();
    return;
  }
  Alert.alert(titolo, messaggio, [
    { text: annulla, style: 'cancel' },
    { text: ok, style: distruttivo ? 'destructive' : 'default', onPress: onOk },
  ]);
}

const st = StyleSheet.create({
  contenuto: { paddingHorizontal: spazi.xl, gap: spazi.xl },
  testata: { flexDirection: 'row', alignItems: 'flex-start', gap: spazi.m },
  testataGrande: { flexDirection: 'column-reverse', alignItems: 'flex-end' },
});
