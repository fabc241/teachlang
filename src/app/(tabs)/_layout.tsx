import React from 'react';
import { NativeTabs } from 'expo-router/native-tabs';
import { it } from '@/i18n/it';
import { colori } from '@/ui/tema';

export default function TabLayout() {
  return (
    <NativeTabs tintColor={colori.penna}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{it.tab.oggi}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'sun.max', selected: 'sun.max.fill' }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="corso">
        <NativeTabs.Trigger.Label>{it.tab.corso}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'book', selected: 'book.fill' }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="pratica">
        <NativeTabs.Trigger.Label>{it.tab.pratica}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'pencil.line', selected: 'pencil.line' }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="giochi">
        <NativeTabs.Trigger.Label>{it.tab.giochi}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'puzzlepiece', selected: 'puzzlepiece.fill' }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="prof">
        <NativeTabs.Trigger.Label>{it.tab.prof}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'graduationcap', selected: 'graduationcap.fill' }} />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
