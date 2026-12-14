import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { router } from 'expo-router';
import {
  CORSI,
  DOMANDE_TEST_UNITA,
  LEZIONI,
  UNITA,
  lezioneAperta,
  prossimoPasso,
  testAperto,
  unitaPerId,
  unitaSuperata,
  type LezioneNelCorso,
} from '@/content';
import { it } from '@/i18n/it';
import { stelle } from '@/progress/logica';
import { useProgressi } from '@/progress/store';
import { Barra, Icona } from '@/ui/componenti';
import { Pagina, conferma } from '@/ui/Pagina';
import { colori, raggi, spazi, testo } from '@/ui/tema';

const ALTRI_LIVELLI = [
  ['B1', 'Intermedio'],
  ['B2', 'Intermedio superiore'],
  ['C1', 'Avanzato'],
  ['C2', 'Padronanza'],
].filter(([l]) => !CORSI.some((c) => c.livello === l));

export default function Corso() {
  const lezioni = useProgressi((s) => s.lezioni);
  const testUnita = useProgressi((s) => s.testUnita);
  const ingresso = useProgressi((s) => s.ingresso);
  const avanzamento = { lezioni, testUnita };
  const [aperti, setAperti] = useState<string[]>([]);
  const passo = prossimoPasso(avanzamento);
  const attuale = passo?.tipo === 'lezione' ? passo.lezione.id : passo?.tipo === 'test' ? `test-${passo.unita.id}` : null;

  const apri = (id: string) => {
    if (lezioneAperta(id, avanzamento)) return router.push(`/lezione/${id}`);
    const l = LEZIONI.find((x) => x.id === id)!;
    const primaDellUnita = l.unita.lezioni[0].id === id;
    const prima = UNITA[unitaPerId(l.unita.id)!.posizione - 1];
    if (primaDellUnita && prima) {
      return conferma(it.corso.bloccataTest(prima.numero), it.corso.bloccataTestDettaglio, it.corso.apri, it.corso.annulla, () => router.push(`/lezione/${id}`));
    }
    conferma(it.corso.bloccata, it.corso.bloccataDettaglio, it.corso.apri, it.corso.annulla, () => router.push(`/lezione/${id}`));
  };

  return (
    <Pagina titolo={it.tab.corso}>
      <Pressable onPress={() => router.push('/ingresso')} accessibilityRole="button" style={({ pressed }) => [st.ingresso, pressed && { opacity: 0.7 }]}>
        <Icona name="clipboard-outline" size={26} color={colori.penna} />
        <View style={{ flex: 1, gap: 2 }}>
          {ingresso ? (
            <>
              <Text style={[testo.corpo, { fontWeight: '700' }]}>{it.corso.ingressoFatto(ingresso.livello)}</Text>
              <Text style={testo.piccolo}>{it.corso.ingressoRifai}</Text>
            </>
          ) : (
            <>
              <Text style={[testo.corpo, { fontWeight: '700' }]}>{it.corso.ingresso}</Text>
              <Text style={testo.piccolo}>{it.corso.ingressoDettaglio}</Text>
            </>
          )}
        </View>
        <Icona name="chevron-forward" size={20} color={colori.spento} />
      </Pressable>

      {CORSI.map((corso) => {
        const delLivello = LEZIONI.filter((l) => l.corso.livello === corso.livello);
        const fatte = delLivello.filter((l) => lezioni[l.id]).length;
        // A fully passed level is collapsed, so the units still to do are reached straight away.
        const tuttoSuperato = corso.unita.every((u) => unitaSuperata(u.id, avanzamento));
        const chiuso = tuttoSuperato && !aperti.includes(corso.livello);
        return (
          <View key={corso.livello} style={{ gap: spazi.xl }}>
            <View style={{ gap: spazi.s }}>
              <Text style={[testo.sottotitolo, { color: colori.penna }]}>
                {it.corso.livello(corso.livello)}: {corso.titolo}
              </Text>
              <Text style={testo.corpo}>{corso.descrizione}</Text>
              <View style={st.rigaAvanzamento}>
                <Barra valore={fatte / delLivello.length} colore={colori.verde} altezza={8} style={{ flex: 1 }} />
                <Text style={testo.piccolo}>{it.corso.lezioni(fatte, delLivello.length)}</Text>
              </View>
              {tuttoSuperato && (
                <Pressable
                  onPress={() => setAperti(chiuso ? [...aperti, corso.livello] : aperti.filter((l) => l !== corso.livello))}
                  accessibilityRole="button"
                  style={st.mostra}
                  hitSlop={8}
                >
                  <Icona name="checkmark-circle" size={18} color={colori.verde} />
                  <Text style={[testo.corpo, { color: colori.verde, fontWeight: '700', flex: 1 }]}>{it.corso.livelloSuperato}</Text>
                  <Text style={[testo.piccolo, { color: colori.penna, fontWeight: '700' }]}>{chiuso ? it.corso.mostra : it.corso.nascondi}</Text>
                  <Icona name={chiuso ? 'chevron-down' : 'chevron-up'} size={18} color={colori.penna} />
                </Pressable>
              )}
            </View>

            {!chiuso && corso.unita.map((u) => {
              const superata = unitaSuperata(u.id, avanzamento);
              const risultato = testUnita[u.id];
              return (
                <View key={u.id}>
                  <View style={st.testataUnita}>
                    <Text style={[testo.piccolo, { fontWeight: '600' }]}>{it.corso.unita(u.numero)}</Text>
                    {superata && (
                      <View style={st.timbro}>
                        <Icona name="checkmark-circle" size={14} color={colori.verde} />
                        <Text style={[testo.piccolo, { color: colori.verde, fontWeight: '700' }]}>
                          {risultato?.dalTestIngresso && !risultato.volte ? it.corso.saltata : it.corso.superata}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={[testo.titolo, { fontSize: 26 }]}>{u.titolo}</Text>
                  <Text style={[testo.piccolo, { marginBottom: spazi.m }]}>{u.descrizione}</Text>
                  {u.lezioni.map((l, i) => {
                    const lez = LEZIONI.find((x) => x.id === l.id)!;
                    return (
                      <RigaLezione
                        key={l.id}
                        lezione={lez}
                        numero={i + 1}
                        punteggio={lezioni[l.id]?.migliorPunteggio}
                        attuale={attuale === l.id}
                        aperta={lezioneAperta(l.id, avanzamento)}
                        onPress={() => apri(l.id)}
                      />
                    );
                  })}
                  <RigaTest
                    superato={!!risultato?.superato}
                    migliore={risultato?.volte ? risultato.migliorPunteggio : undefined}
                    attuale={attuale === `test-${u.id}`}
                    aperto={testAperto(u.id, avanzamento)}
                    onPress={() => router.push(`/test/${u.id}`)}
                  />
                </View>
              );
            })}
          </View>
        );
      })}

      {ALTRI_LIVELLI.length > 0 && (
        <View style={{ gap: spazi.xs }}>
          <Text style={testo.sottotitolo}>{it.corso.altriLivelli}</Text>
          {ALTRI_LIVELLI.map(([livello, nome]) => (
            <View key={livello} style={st.livello}>
              <Text style={[testo.corpo, { fontWeight: '700', width: 36, color: colori.spento }]}>{livello}</Text>
              <Text style={[testo.corpo, { flex: 1, color: colori.testoTenue }]}>{nome}</Text>
              <Text style={testo.piccolo}>{it.corso.inArrivo}</Text>
            </View>
          ))}
        </View>
      )}
    </Pagina>
  );
}

/** The last row of each unit: the test that unlocks the next unit. */
function RigaTest({ superato, migliore, attuale, aperto, onPress }: { superato: boolean; migliore?: number; attuale: boolean; aperto: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={aperto ? onPress : undefined}
      accessibilityRole="button"
      accessibilityState={{ disabled: !aperto }}
      accessibilityLabel={`${it.corso.test}${superato ? ', superato' : aperto ? '' : ', più avanti'}`}
      style={({ pressed }) => [st.riga, pressed && aperto && { opacity: 0.6 }]}
    >
      <View style={st.percorso}>
        <View
          style={[
            st.cerchio,
            st.cerchioTest,
            superato && { backgroundColor: colori.verde, borderColor: colori.verde },
            attuale && !superato && { backgroundColor: colori.rosso, borderColor: colori.rosso },
            !aperto && { borderColor: colori.linea },
          ]}
        >
          <Icona
            name={superato ? 'ribbon' : aperto ? 'flag' : 'lock-closed'}
            size={superato || aperto ? 20 : 15}
            color={superato || attuale ? colori.bianco : aperto ? colori.rosso : colori.spento}
          />
        </View>
      </View>
      <View style={st.testoRiga}>
        <Text style={[testo.corpo, { fontWeight: '700' }, !aperto && { color: colori.testoTenue }]}>{it.corso.test}</Text>
        <Text style={testo.piccolo}>
          {!aperto ? it.corso.testChiuso : superato ? it.corso.testSuperato : attuale ? it.corso.testDettaglio(DOMANDE_TEST_UNITA) : it.corso.testSalta}
        </Text>
        {migliore !== undefined && <Text style={[testo.piccolo, { fontWeight: '600' }]}>{it.corso.testMigliore(migliore)}</Text>}
      </View>
    </Pressable>
  );
}

function RigaLezione({
  lezione,
  numero,
  punteggio,
  attuale,
  aperta,
  onPress,
}: {
  lezione: LezioneNelCorso;
  numero: number;
  punteggio?: number;
  attuale: boolean;
  aperta: boolean;
  onPress: () => void;
}) {
  const fatta = punteggio !== undefined;
  const nStelle = fatta ? stelle(punteggio) : 0;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Lezione ${numero}: ${lezione.titolo}${fatta ? `, completata, ${nStelle} stelle` : aperta ? '' : ', più avanti'}`}
      style={({ pressed }) => [st.riga, pressed && { opacity: 0.6 }]}
    >
      <View style={st.percorso}>
        <View
          style={[
            st.cerchio,
            fatta && { backgroundColor: colori.verde, borderColor: colori.verde },
            attuale && { backgroundColor: colori.penna, borderColor: colori.penna },
            !aperta && { borderColor: colori.linea },
          ]}
        >
          {fatta ? (
            <Icona name="checkmark" size={20} color={colori.bianco} />
          ) : aperta ? (
            <Text style={[st.numero, attuale && { color: colori.bianco }]}>{numero}</Text>
          ) : (
            <Icona name="lock-closed" size={15} color={colori.spento} />
          )}
        </View>
        <View style={[st.filo, fatta && { backgroundColor: colori.verde }]} />
      </View>
      <View style={st.testoRiga}>
        <Text style={[testo.corpo, { fontWeight: '700' }, !aperta && { color: colori.testoTenue }]}>{lezione.titolo}</Text>
        <Text style={testo.piccolo}>{lezione.obiettivo}</Text>
        {fatta && (
          <View style={{ flexDirection: 'row', gap: 2, marginTop: 4 }}>
            {[1, 2, 3].map((n) => (
              <Icona key={n} name={n <= nStelle ? 'star' : 'star-outline'} size={14} color={n <= nStelle ? colori.rosso : colori.spento} />
            ))}
          </View>
        )}
      </View>
    </Pressable>
  );
}

const st = StyleSheet.create({
  rigaAvanzamento: { flexDirection: 'row', alignItems: 'center', gap: spazi.m },
  riga: { flexDirection: 'row', gap: spazi.m, minHeight: 72 },
  percorso: { alignItems: 'center', width: 40 },
  cerchio: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colori.penna,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colori.bianco,
  },
  cerchioTest: { borderColor: colori.rosso, borderRadius: 12 },
  numero: { fontSize: 17, fontWeight: '800', color: colori.penna },
  testataUnita: { flexDirection: 'row', alignItems: 'center', gap: spazi.s },
  mostra: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: spazi.xs },
  timbro: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ingresso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.m,
    padding: spazi.l,
    borderRadius: raggi.medio,
    backgroundColor: colori.pennaChiara,
  },
  filo: { width: 2, flex: 1, backgroundColor: colori.linea, marginVertical: 2 },
  testoRiga: { flex: 1, paddingTop: 2, paddingBottom: spazi.l, gap: 2 },
  livello: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spazi.m,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colori.linea,
  },
});
