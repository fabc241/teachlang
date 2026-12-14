import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { schedaPerId } from '@/content';
import { Icona } from '@/ui/componenti';
import { SchedaView } from '@/ui/SchedaView';
import { colori, spazi } from '@/ui/tema';

export default function SchedaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheda = schedaPerId(id);
  if (!scheda) return <Redirect href="/prof" />;
  return (
    <View style={{ flex: 1, backgroundColor: colori.carta }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: 40 }}>
        <SchedaView scheda={scheda} intestazione={`Scheda di grammatica, livello ${scheda.livello}`} />
      </ScrollView>
      <Pressable
        onPress={() => router.back()}
        hitSlop={12}
        style={{ position: 'absolute', top: spazi.m, right: spazi.l }}
        accessibilityRole="button"
        accessibilityLabel="Chiudi"
      >
        <Icona name="close-circle" size={30} color={colori.spento} />
      </Pressable>
    </View>
  );
}
