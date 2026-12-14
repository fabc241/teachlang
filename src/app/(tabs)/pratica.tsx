import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { router } from 'expo-router';
import { ASCOLTI, PARLATI, SCENARI, TRACCE } from '@/content';
import { it } from '@/i18n/it';
import { useProgressi } from '@/progress/store';
import { Icona, Pulsante, Riga } from '@/ui/componenti';
import { Pagina } from '@/ui/Pagina';
import { colori, raggi, spazi, testo } from '@/ui/tema';

export default function Pratica() {
  const nLezioni = useProgressi((s) => Object.keys(s.lezioni).length);
  const ascoltiFatti = useProgressi((s) => ASCOLTI.filter((a) => s.ascolti[a.id]).length);
  const parlatiFatti = useProgressi((s) => PARLATI.filter((p) => s.parlati[p.id]).length);
  const conversazioniFatte = useProgressi((s) => Object.keys(s.conversazioni).length);
  const scrittureFatte = useProgressi((s) => TRACCE.filter((t) => s.scritture[t.id]).length);
  return (
    <Pagina titolo={it.pratica.titolo}>
      <View style={st.foglio}>
        <View style={st.foglioContenuto}>
          <Text style={[testo.sottotitolo, { marginBottom: spazi.xs }]}>{it.pratica.ripasso}</Text>
          <Text style={[testo.corpo, { marginBottom: spazi.l }]}>{nLezioni > 0 ? it.pratica.ripassoDettaglio : it.pratica.ripassoVuoto}</Text>
          <Pulsante titolo={it.pratica.inizia} onPress={() => router.push('/ripasso')} disabilitato={nLezioni === 0} />
        </View>
      </View>

      <Carta
        icona="headset"
        colore={colori.penna}
        titolo={it.pratica.ascolto}
        dettaglio={it.pratica.ascoltoDettaglio}
        fatti={ascoltiFatti ? `${ascoltiFatti} di ${ASCOLTI.length}` : undefined}
        onPress={() => router.push('/ascolto')}
      />
      <Carta
        icona="mic"
        colore={colori.rosso}
        titolo={it.pratica.parlato}
        dettaglio={it.pratica.parlatoDettaglio}
        fatti={parlatiFatti ? `${parlatiFatti} di ${PARLATI.length}` : undefined}
        onPress={() => router.push('/parlato')}
      />
      <Carta
        icona="create"
        colore={colori.verde}
        titolo={it.pratica.scrittura}
        dettaglio={it.pratica.scritturaDettaglio}
        fatti={scrittureFatte ? `${scrittureFatte} di ${TRACCE.length}` : undefined}
        onPress={() => router.push('/scrittura')}
      />
      <Carta
        icona="chatbubbles"
        colore={colori.penna}
        titolo={it.pratica.conversazione}
        dettaglio={it.pratica.conversazioneDettaglio}
        fatti={conversazioniFatte ? `${conversazioniFatte} di ${SCENARI.length}` : undefined}
        onPress={() => router.push('/conversazione')}
      />
      <Carta
        icona="sparkles"
        colore={colori.arancione}
        titolo={it.pratica.eserciziIA}
        dettaglio={it.pratica.eserciziIADettaglio}
        onPress={() => router.push('/esercizi-ia')}
      />
    </Pagina>
  );
}

/** A Practice entry: round icon, title, description and (if any) how many exercises are done. */
function Carta({
  icona,
  colore,
  titolo,
  dettaglio,
  fatti,
  onPress,
}: {
  icona: React.ComponentProps<typeof Icona>['name'];
  colore: string;
  titolo: string;
  dettaglio: string;
  fatti?: string;
  onPress: () => void;
}) {
  return (
    <Riga onPress={onPress} style={st.ascolto}>
      <View style={[st.iconaAscolto, { backgroundColor: colore }]}>
        <Icona name={icona} size={26} color={colori.bianco} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={testo.sottotitolo}>{titolo}</Text>
        <Text style={testo.piccolo}>{dettaglio}</Text>
        {fatti && <Text style={[testo.piccolo, { color: colori.verde, fontWeight: '600' }]}>{fatti}</Text>}
      </View>
      <Icona name="chevron-forward" size={20} color={colori.spento} />
    </Riga>
  );
}

const st = StyleSheet.create({
  foglio: { borderRadius: raggi.piccolo, borderWidth: 1, borderColor: colori.linea, backgroundColor: colori.bianco, overflow: 'hidden' },
  ascolto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.m,
    padding: spazi.l,
    borderRadius: raggi.medio,
    borderWidth: 1,
    borderColor: colori.linea,
    backgroundColor: colori.bianco,
  },
  iconaAscolto: { width: 48, height: 48, borderRadius: 24, backgroundColor: colori.penna, alignItems: 'center', justifyContent: 'center' },
  foglioContenuto: { paddingLeft: spazi.xl, paddingRight: spazi.l, paddingVertical: spazi.xl },
});
