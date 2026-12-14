import React, { useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SCALA_BARRA, Text, TextInput } from '@/ui/Testo';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MAX_DOMANDA, domandeSuggerite } from '@/ai/prof';
import { SIMULATO } from '@/ai/qvac';
import { profInUso, profNonInUso, useProf, type Battuta } from '@/ai/statoProf';
import { SCHEDE, schedaPerId } from '@/content';
import { it } from '@/i18n/it';
import { useProgressi } from '@/progress/store';
import { Icona, Mano } from '@/ui/componenti';
import { PulsanteAscolta } from '@/ui/Ascolta';
import { ProfNonAdatto, StaPensando, Suggerimenti, TestoProf } from '@/ui/Prof';
import { colori, raggi, spazi, testo } from '@/ui/tema';

export default function Chat() {
  const insets = useSafeAreaInsets();
  const { domanda: domandaIniziale, scrivi } = useLocalSearchParams<{ domanda?: string; scrivi?: string }>();
  const livello = useProgressi((s) => s.livello);
  const { battute, occupato, fase, inPreparazione, chiedi, interrompi, nuovaChat } = useProf();
  const [bozza, setBozza] = useState('');
  const [seme] = useState(() => Math.floor(Math.random() * 1000));
  const suggerite = useMemo(() => domandeSuggerite(SCHEDE, livello, 4, seme), [livello, seme]);
  const scorri = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const inviata = useRef<string | null>(null);

  // While the chat is open the model stays in memory; leaving stops the answer in progress.
  useEffect(() => {
    profInUso();
    // Opened directly (e.g. from a link): checks whether the model is there and prepares it.
    void useProf.getState().controlla().then(() => useProf.getState().prepara(useProgressi.getState().livello));
    return () => profNonInUso({ ferma: true });
  }, []);

  // Question chosen from the Prof page (or arriving from a link): it is sent straight away, only once.
  useEffect(() => {
    if (domandaIniziale && inviata.current !== domandaIniziale) {
      inviata.current = domandaIniziale;
      void chiedi(domandaIniziale, useProgressi.getState().livello);
    }
  }, [domandaIniziale, chiedi]);

  const invia = (testoDomanda = bozza) => {
    if (!testoDomanda.trim() || occupato) return;
    setBozza('');
    void chiedi(testoDomanda, livello);
  };

  const disponibile = fase === 'pronto' || fase === 'caricamento';

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colori.carta }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[st.barra, { paddingTop: insets.top + spazi.s }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={it.prof.indietro} onPress={() => router.back()} hitSlop={12}>
          <Icona name="chevron-back" size={28} color={colori.penna} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={testo.sottotitolo} accessibilityRole="header" maxFontSizeMultiplier={SCALA_BARRA}>
            {it.prof.titoloChat}
          </Text>
          <Text style={testo.piccolo} maxFontSizeMultiplier={SCALA_BARRA}>
            {it.prof.livello} {livello}
          </Text>
        </View>
        {battute.length > 0 && (
          <Pressable accessibilityRole="button" onPress={nuovaChat} hitSlop={8} style={st.nuova}>
            <Icona name="create-outline" size={18} color={colori.penna} />
            <Text maxFontSizeMultiplier={SCALA_BARRA} style={[testo.piccolo, { color: colori.penna, fontWeight: '700' }]}>
              {it.prof.nuova}
            </Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        ref={scorri}
        style={{ flex: 1 }}
        contentContainerStyle={st.lista}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scorri.current?.scrollToEnd({ animated: true })}
      >
        <Text style={[testo.piccolo, { fontStyle: 'italic' }]}>{it.prof.avvertenza}</Text>
        {SIMULATO && <Text style={[testo.piccolo, { color: colori.rosso }]}>{it.prof.simulato}</Text>}
        {inPreparazione && <Text style={testo.piccolo}>{it.prof.preparazione}</Text>}
        {fase === 'non-adatto' && <ProfNonAdatto />}

        {battute.length === 0 && disponibile && (
          <View style={{ gap: spazi.m }}>
            <Text style={testo.corpo}>{it.prof.chatVuota}</Text>
            <Suggerimenti domande={suggerite} onScegli={invia} />
          </View>
        )}

        {battute.map((b) =>
          b.autore === 'studente' ? (
            <View key={b.id} style={st.studente}>
              <Text style={testo.corpo} selectable>
                {b.testo}
              </Text>
            </View>
          ) : (
            <RispostaProf key={b.id} b={b} suggerite={suggerite} onScegli={invia} />
          ),
        )}
      </ScrollView>

      <View style={[st.scrivi, { paddingBottom: Math.max(insets.bottom, spazi.s) }]}>
        <TextInput
          value={bozza}
          onChangeText={setBozza}
          placeholder={it.prof.segnaposto}
          placeholderTextColor={colori.spento}
          style={st.campo}
          multiline
          maxLength={MAX_DOMANDA}
          autoFocus={!!scrivi}
          editable={disponibile}
          accessibilityLabel={it.prof.scrivi}
          submitBehavior="blurAndSubmit"
          returnKeyType="send"
          onSubmitEditing={() => invia()}
          onKeyPress={(e) => {
            // In the browser Enter sends the question (Shift+Enter adds a new line); on the phone there is the "Send" key.
            const tasto = e.nativeEvent as { key: string; shiftKey?: boolean };
            if (Platform.OS === 'web' && tasto.key === 'Enter' && !tasto.shiftKey) {
              e.preventDefault();
              invia();
            }
          }}
        />
        {occupato ? (
          <Pressable accessibilityRole="button" accessibilityLabel={it.prof.ferma} onPress={interrompi} hitSlop={8}>
            <Icona name="stop-circle" size={38} color={colori.rosso} />
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={it.prof.invia}
            accessibilityState={{ disabled: !bozza.trim() || !disponibile }}
            onPress={() => invia()}
            hitSlop={8}
          >
            <Icona name="arrow-up-circle" size={38} color={bozza.trim() && disponibile ? colori.penna : colori.spento} />
          </Pressable>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

function RispostaProf({ b, suggerite, onScegli }: { b: Battuta; suggerite: { domanda: string }[]; onScegli: (d: string) => void }) {
  const scheda = b.schedaId ? schedaPerId(b.schedaId) : undefined;
  const altre = (b.altre ?? []).map(schedaPerId).filter((s) => !!s);
  return (
    <View style={st.prof}>
      <Mano size={22} colore={colori.penna}>
        Prof
      </Mano>
      {b.stato === 'pensa' ? <StaPensando /> : b.testo ? <TestoProf>{b.testo}</TestoProf> : null}
      {b.stato === 'interrotto' && <Text style={testo.piccolo}>{it.prof.interrotta}</Text>}
      {b.stato === 'errore' && <Text style={[testo.piccolo, { color: colori.rosso }]}>{it.prof.erroreRisposta}</Text>}
      {b.stato === 'fatto' && b.esempi && b.esempi.length > 0 && (
        <View style={st.blocco}>
          <Text style={st.etichettaBlocco}>{it.prof.esempi}</Text>
          {b.esempi.map((e) => (
            <View key={e.en} style={st.rigaErrore}>
              <View style={{ flex: 1 }}>
                <Text accessibilityLanguage="en-US" style={[testo.corpo, { fontWeight: '600' }]} selectable>
                  {e.en}
                </Text>
                <Text style={testo.piccolo}>{e.it}</Text>
              </View>
              <PulsanteAscolta testo={e.en} />
            </View>
          ))}
        </View>
      )}
      {b.stato === 'fatto' && b.errore && (
        <View style={[st.blocco, st.bloccoErrore]}>
          <Text style={[st.etichettaBlocco, { color: colori.rosso }]}>{it.prof.attenzione}</Text>
          <View style={st.rigaErrore}>
            <Icona name="close" size={18} color={colori.rosso} />
            <Text style={[testo.corpo, st.sbagliato]}>{b.errore.sbagliato}</Text>
          </View>
          <View style={st.rigaErrore}>
            <Icona name="checkmark" size={18} color={colori.verde} />
            <Text style={[testo.corpo, { flex: 1, color: colori.verde, fontWeight: '600' }]}>{b.errore.giusto}</Text>
            <PulsanteAscolta testo={b.errore.giusto} colore={colori.verde} />
          </View>
          <Text style={testo.piccolo}>{b.errore.nota}</Text>
        </View>
      )}
      {b.senzaScheda && <Suggerimenti domande={suggerite} onScegli={onScegli} />}
      {scheda && b.stato === 'fatto' && (
        <View style={st.schede}>
          <Etichetta testo={it.prof.apriScheda(scheda.titolo)} onPress={() => router.push(`/scheda/${scheda.id}`)} pieno />
          {altre.length > 0 && <Text style={[testo.piccolo, { width: '100%' }]}>{it.prof.vediAnche}</Text>}
          {altre.map((s) => (
            <Etichetta key={s.id} testo={s.titolo} onPress={() => router.push(`/scheda/${s.id}`)} />
          ))}
        </View>
      )}
    </View>
  );
}

function Etichetta({ testo: t, onPress, pieno = false }: { testo: string; onPress: () => void; pieno?: boolean }) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      style={({ pressed }) => [st.etichetta, pieno && st.etichettaPiena, pressed && { opacity: 0.6 }]}
    >
      <Icona name="book-outline" size={15} color={colori.penna} />
      <Text style={[testo.piccolo, { color: colori.penna, fontWeight: '600' }]}>{t}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  barra: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.s,
    paddingHorizontal: spazi.l,
    paddingBottom: spazi.s,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colori.linea,
    backgroundColor: colori.carta,
  },
  nuova: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: spazi.xs },
  lista: { padding: spazi.l, gap: spazi.l },
  studente: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    paddingVertical: spazi.s,
    paddingHorizontal: spazi.m,
    borderRadius: raggi.medio,
    borderBottomRightRadius: 4,
    backgroundColor: colori.pennaChiara,
  },
  prof: { gap: spazi.s, paddingLeft: spazi.m, borderLeftWidth: 3, borderLeftColor: colori.margine },
  blocco: { gap: spazi.s, padding: spazi.m, borderRadius: raggi.piccolo, backgroundColor: colori.bianco, borderWidth: 1, borderColor: colori.linea },
  bloccoErrore: { backgroundColor: colori.rossoChiaro, borderColor: colori.rossoChiaro },
  etichettaBlocco: { fontSize: 13, fontWeight: '700', letterSpacing: 0.4, textTransform: 'uppercase', color: colori.testoTenue },
  rigaErrore: { flexDirection: 'row', alignItems: 'flex-start', gap: spazi.xs },
  sbagliato: { flex: 1, color: colori.rosso, textDecorationLine: 'line-through' },
  schede: { flexDirection: 'row', flexWrap: 'wrap', gap: spazi.s, marginTop: spazi.xs },
  etichetta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: spazi.s,
    borderRadius: raggi.piccolo,
    borderWidth: 1,
    borderColor: colori.linea,
    backgroundColor: colori.bianco,
  },
  etichettaPiena: { backgroundColor: colori.pennaChiara, borderColor: colori.pennaChiara },
  scrivi: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spazi.s,
    paddingHorizontal: spazi.l,
    paddingTop: spazi.s,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colori.linea,
    backgroundColor: colori.carta,
  },
  campo: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    paddingHorizontal: spazi.m,
    paddingTop: 11,
    paddingBottom: 11,
    fontSize: 17,
    color: colori.testo,
    borderRadius: raggi.grande,
    borderWidth: 1,
    borderColor: colori.linea,
    backgroundColor: colori.bianco,
  },
});
