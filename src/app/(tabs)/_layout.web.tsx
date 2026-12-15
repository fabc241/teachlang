// Browser preview only: on the phone (iPhone and Android) the native tabs are used (_layout.tsx).
import React from 'react';
import { Tabs } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { it } from '@/i18n/it';
import { colori } from '@/ui/tema';

const ICONE = { index: 'sunny', corso: 'book', pratica: 'create', giochi: 'extension-puzzle', prof: 'school' } as const;

export default function TabLayoutWeb() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colori.penna }}>
      {(Object.keys(ICONE) as (keyof typeof ICONE)[]).map((nome) => (
        <Tabs.Screen
          key={nome}
          name={nome}
          options={{
            title: it.tab[nome === 'index' ? 'oggi' : nome],
            tabBarIcon: ({ color, size }) => <Ionicons name={ICONE[nome]} size={size} color={String(color)} />,
          }}
        />
      ))}
    </Tabs>
  );
}
