import React, { useEffect, useSyncExternalStore } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  AtkinsonHyperlegibleNext_400Regular,
  AtkinsonHyperlegibleNext_400Regular_Italic,
  AtkinsonHyperlegibleNext_500Medium,
  AtkinsonHyperlegibleNext_600SemiBold,
  AtkinsonHyperlegibleNext_700Bold,
  AtkinsonHyperlegibleNext_700Bold_Italic,
  AtkinsonHyperlegibleNext_800ExtraBold,
} from '@expo-google-fonts/atkinson-hyperlegible-next';
import { registraTempi } from '@/ai/registro';
import { useProgressi } from '@/progress/store';
import { colori } from '@/ui/tema';

export const unstable_settings = { anchor: '(tabs)' };

function useProgressiCaricati() {
  return useSyncExternalStore(
    (avvisa) => useProgressi.persist.onFinishHydration(avvisa),
    () => useProgressi.persist.hasHydrated(),
  );
}

export default function RootLayout() {
  const [fontCaricati] = useFonts({
    AtkinsonHyperlegibleNext_400Regular,
    AtkinsonHyperlegibleNext_400Regular_Italic,
    AtkinsonHyperlegibleNext_500Medium,
    AtkinsonHyperlegibleNext_600SemiBold,
    AtkinsonHyperlegibleNext_700Bold,
    AtkinsonHyperlegibleNext_700Bold_Italic,
    AtkinsonHyperlegibleNext_800ExtraBold,
  });
  const progressiCaricati = useProgressiCaricati();
  const pronta = fontCaricati && progressiCaricati;
  // How long the app takes to open: from JavaScript start to the first screen (just a number, in Documents/avvio-tempi.log).
  useEffect(() => {
    if (pronta) void registraTempi({ avvioMs: Math.round(globalThis.performance?.now?.() ?? 0) }, 'avvio-tempi.log');
  }, [pronta]);
  if (!pronta) return null;

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colori.carta } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="lezione/[id]" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
        <Stack.Screen name="ripasso" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
        <Stack.Screen name="scheda/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="impostazioni" options={{ presentation: 'modal' }} />
        <Stack.Screen name="licenze" options={{ presentation: 'modal' }} />
        <Stack.Screen name="chat" />
        <Stack.Screen name="ascolto/index" />
        <Stack.Screen name="ascolto/[id]" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
        <Stack.Screen name="parlato/index" />
        <Stack.Screen name="parlato/[id]" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
        <Stack.Screen name="parlato/prova" />
        <Stack.Screen name="scrittura/index" />
        <Stack.Screen name="scrittura/[id]" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
        <Stack.Screen name="scrittura/prova" />
        <Stack.Screen name="conversazione/index" />
        <Stack.Screen name="conversazione/[id]" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
        <Stack.Screen name="conversazione/prova" />
        <Stack.Screen name="esercizi-ia/index" />
        <Stack.Screen name="esercizi-ia/sessione" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
        {['memory', 'impiccato', 'lampo', 'ascolto-veloce', 'scioglilingua', 'caccia'].map((g) => (
          <Stack.Screen key={g} name={`gioco/${g}`} options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
        ))}
        <Stack.Screen name="medaglie" options={{ presentation: 'modal' }} />
        <Stack.Screen name="benvenuto" options={{ gestureEnabled: false, animation: 'fade' }} />
        <Stack.Screen name="ingresso" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
        <Stack.Screen name="test/[unita]" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
      </Stack>
    </>
  );
}
