import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SCALA_STRETTA, Text } from '@/ui/Testo';
import type { Scheda } from '@/content';
import { it } from '@/i18n/it';
import { PulsanteAscolta } from './Ascolta';
import { Evidenziato, Icona, Mano, Riga } from './componenti';
import { colori, spazi, testo } from './tema';

/** The grammar card, written like a notebook page. */
export function SchedaView({ scheda, intestazione }: { scheda: Scheda; intestazione?: string }) {
  return (
    <View style={st.pagina}>
      <View style={st.contenuto}>
        {intestazione && <Text style={st.intestazione}>{intestazione}</Text>}
        <Text style={[testo.titolo, { marginBottom: spazi.m }]} accessibilityRole="header">
          {scheda.titolo}
        </Text>

        <View style={st.regola}>
          <Evidenziato style={[testo.corpo, { fontSize: 18, lineHeight: 27 }]}>{scheda.regola}</Evidenziato>
        </View>

        <View style={{ gap: spazi.m }}>
          {scheda.punti.map((p, i) => (
            <View key={i} style={st.punto}>
              <Text style={st.pallino}>•</Text>
              <Evidenziato style={[testo.corpo, { flex: 1 }]}>{p}</Evidenziato>
            </View>
          ))}
        </View>

        {scheda.tabella && (
          <View style={st.tabella}>
            {[scheda.tabella.intestazione, ...scheda.tabella.righe].map((riga, r) => (
              <View key={r} style={[st.riga, r === 0 && st.rigaIntestazione]}>
                {riga.map((cella, c) => (
                  // The table columns have a fixed width: the cells grow up to double.
                  <Text key={c} maxFontSizeMultiplier={SCALA_STRETTA} style={[st.cella, r === 0 && st.cellaIntestazione, c === 0 && r > 0 && { fontWeight: '600' }]}>
                    {cella}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        )}

        <Sezione titolo={it.scheda.esempi} />
        <View style={{ gap: spazi.m }}>
          {scheda.esempi.map((e, i) => (
            <Riga key={i} style={st.conAscolta}>
              <View style={{ flex: 1 }}>
                <Text accessibilityLanguage="en-US" style={[testo.corpo, { fontWeight: '700', color: colori.penna }]}>{e.en}</Text>
                <Text style={testo.piccolo}>{e.it}</Text>
              </View>
              <PulsanteAscolta testo={e.en} />
            </Riga>
          ))}
        </View>

        {!!scheda.attenzione?.length && (
          <>
            <Sezione titolo={it.scheda.attenzione} />
            <View style={{ gap: spazi.l }}>
              {scheda.attenzione.map((a, i) => (
                <View key={i} style={{ gap: 4 }}>
                  <View style={st.correzione}>
                    <Icona name="close" size={18} color={colori.rosso} accessibilityLabel={it.scheda.sbagliato} />
                    <Text style={[testo.corpo, st.barrato]}>{a.sbagliato}</Text>
                  </View>
                  <View style={st.correzione}>
                    <Icona name="checkmark" size={18} color={colori.verde} accessibilityLabel={it.scheda.giusto} />
                    <Text style={[testo.corpo, { fontWeight: '700', color: colori.verde, flex: 1 }]}>{a.giusto}</Text>
                    <PulsanteAscolta testo={a.giusto} colore={colori.verde} />
                  </View>
                  <Mano colore={colori.rosso} size={22} style={{ marginLeft: 26 }}>
                    {a.nota}
                  </Mano>
                </View>
              ))}
            </View>
          </>
        )}

        {!!scheda.parole?.length && (
          <>
            <Sezione titolo={it.scheda.parole} />
            <View>
              {scheda.parole.map((p, i) => (
                <Riga key={i} style={st.parola}>
                  <Text accessibilityLanguage="en-US" style={[testo.corpo, { fontWeight: '700', flex: 1 }]}>{p.en}</Text>
                  <Text style={[testo.corpo, { color: colori.testoTenue, flex: 1 }]}>{p.it}</Text>
                  <PulsanteAscolta testo={p.en} size={20} />
                </Riga>
              ))}
            </View>
          </>
        )}
      </View>
    </View>
  );
}

function Sezione({ titolo }: { titolo: string }) {
  return (
    <Text style={[testo.sottotitolo, { marginTop: spazi.xxl, marginBottom: spazi.m }]} accessibilityRole="header">
      {titolo}
    </Text>
  );
}

const st = StyleSheet.create({
  pagina: { backgroundColor: colori.carta, flexGrow: 1 },
  contenuto: { paddingLeft: spazi.xl, paddingRight: spazi.xl, paddingTop: spazi.xl, paddingBottom: spazi.xxl },
  intestazione: { ...testo.piccolo, fontWeight: '600', marginBottom: spazi.xs },
  regola: {
    backgroundColor: colori.bianco,
    borderWidth: 1.5,
    borderColor: colori.penna,
    borderRadius: 4,
    padding: spazi.l,
    marginBottom: spazi.xl,
  },
  punto: { flexDirection: 'row', gap: spazi.s },
  conAscolta: { flexDirection: 'row', alignItems: 'center', gap: spazi.s },
  pallino: { ...testo.corpo, color: colori.penna, fontWeight: '800' },
  tabella: { marginTop: spazi.xl, borderWidth: 1, borderColor: colori.linea, backgroundColor: colori.bianco },
  riga: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colori.linea },
  rigaIntestazione: { backgroundColor: colori.pennaChiara, borderTopWidth: 0 },
  cella: { flex: 1, paddingVertical: 8, paddingHorizontal: 10, fontSize: 15, color: colori.testo },
  cellaIntestazione: { fontWeight: '700', color: colori.penna, fontSize: 14 },
  correzione: { flexDirection: 'row', alignItems: 'center', gap: spazi.s },
  barrato: { textDecorationLine: 'line-through', textDecorationColor: colori.rosso, color: colori.testoTenue, flex: 1 },
  parola: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.m,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colori.linea,
  },
});
