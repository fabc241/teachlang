import React from 'react';
import { Platform } from 'react-native';
import { NativeTabs } from 'expo-router/native-tabs';
import { it } from '@/i18n/it';
import { colori } from '@/ui/tema';

// Android (Material tabs): every tab keeps its label, as on the iPhone (by default Material shows only the
// selected one), and the bar uses the app's colours instead of the system's lilac. iOS keeps its own look.
const SOLO_ANDROID =
  Platform.OS === 'android'
    ? ({
        labelVisibilityMode: 'labeled',
        backgroundColor: colori.bianco,
        indicatorColor: colori.pennaChiara,
        rippleColor: colori.pennaChiara,
        iconColor: colori.testoTenue,
        labelStyle: { color: colori.testoTenue, fontSize: 13 },
      } as const)
    : {};

export default function TabLayout() {
  return (
    <NativeTabs tintColor={colori.penna} {...SOLO_ANDROID}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{it.tab.oggi}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'sun.max', selected: 'sun.max.fill' }} md="wb_sunny" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="corso">
        <NativeTabs.Trigger.Label>{it.tab.corso}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'book', selected: 'book.fill' }} md="menu_book" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="pratica">
        <NativeTabs.Trigger.Label>{it.tab.pratica}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'pencil.line', selected: 'pencil.line' }} md="edit" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="giochi">
        <NativeTabs.Trigger.Label>{it.tab.giochi}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'puzzlepiece', selected: 'puzzlepiece.fill' }} md="extension" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="prof">
        <NativeTabs.Trigger.Label>{it.tab.prof}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'graduationcap', selected: 'graduationcap.fill' }} md="school" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
