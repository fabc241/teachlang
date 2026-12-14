import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text, TextInput, scalaMassima, useScalaTesto } from '@/ui/Testo';
import { ultimaSulDialogo, type AscoltaScegli, type CompletaFrase, type Dettato, type Riordina, type SceltaMultipla, type Traduci } from '@/content';
import { pezziEsercizio, voceDi } from '@/engine/audio';
import { mescola } from '@/engine/sessione';
import type { Risposta } from '@/engine/valuta';
import { it } from '@/i18n/it';
import { LettoreAscolto, PulsanteAscolta } from '../Ascolta';
import { colori, raggi, spazi, testo } from '../tema';

type Props<E> = {
  esercizio: E;
  bloccato: boolean;
  onRisposta: (r: Risposta) => void;
  onInvio?: () => void;
  /** After checking: to colour the right choice and the wrong one. */
  esito?: { corretto: boolean } | null;
};

// ───────── Multiple choice ─────────
export function SceltaView({ esercizio, bloccato, onRisposta, esito }: Props<SceltaMultipla>) {
  const [scelta, setScelta] = useState(-1);
  return (
    <View style={{ gap: spazi.l }}>
      <Text accessibilityLanguage="en-US" style={testo.inglese}>{esercizio.domanda}</Text>
      <View style={{ gap: spazi.s }}>
        {esercizio.opzioni.map((o, i) => {
          const selezionata = scelta === i;
          const giusta = !!esito && i === esercizio.corretta;
          const sbagliata = !!esito && selezionata && !esito.corretto;
          return (
            <Pressable
              key={i}
              accessibilityRole="radio"
              accessibilityState={{ selected: selezionata, disabled: bloccato }}
              disabled={bloccato}
              onPress={() => {
                setScelta(i);
                onRisposta({ indice: i });
              }}
              style={[
                st.opzione,
                selezionata && st.opzioneSelezionata,
                giusta && st.opzioneGiusta,
                sbagliata && st.opzioneSbagliata,
              ]}
            >
              <Text
                style={[
                  st.opzioneTesto,
                  selezionata && { color: colori.penna },
                  giusta && { color: colori.verde },
                  sbagliata && { color: colori.rosso, textDecorationLine: 'line-through' },
                ]}
              >
                {o}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// ───────── Complete the sentence ─────────
export function CompletaView({ esercizio, bloccato, onRisposta, onInvio }: Props<CompletaFrase>) {
  const [prima, dopo] = esercizio.frase.split('___');
  const [valore, setValore] = useState('');
  // The gap widens with the text: also with the text size chosen on the phone (up to the field's maximum).
  const scala = Math.min(useScalaTesto(), scalaMassima(st.buco.fontSize));
  return (
    <View style={{ gap: spazi.l }}>
      <View style={st.fraseRiga}>
        {!!prima.trim() && <Text accessibilityLanguage="en-US" style={testo.inglese}>{prima.trim()}</Text>}
        <TextInput
          value={valore}
          onChangeText={(t) => {
            setValore(t);
            onRisposta({ testo: t });
          }}
          editable={!bloccato}
          autoFocus
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          autoComplete="off"
          returnKeyType="done"
          onSubmitEditing={onInvio}
          placeholder={it.lezione.scriviParola}
          placeholderTextColor={colori.spento}
          style={[st.buco, { width: Math.min(240, Math.max(96, (valore.length + 2) * 14)) * scala, maxWidth: '100%' }]}
          accessibilityLabel="Parola mancante"
        />
        {!!dopo.trim() && <Text accessibilityLanguage="en-US" style={testo.inglese}>{dopo.trim()}</Text>}
      </View>
      {esercizio.aiuto && <Text style={[testo.piccolo, { fontStyle: 'italic' }]}>{esercizio.aiuto}</Text>}
      {esercizio.traduzione && <Text style={testo.piccolo}>{esercizio.traduzione}</Text>}
    </View>
  );
}

// ───────── Translate ─────────
export function TraduciView({ esercizio, bloccato, onRisposta, onInvio }: Props<Traduci>) {
  const [valore, setValore] = useState('');
  return (
    <View style={{ gap: spazi.l }}>
      <Text accessibilityLanguage="en-US" style={[testo.inglese, { fontWeight: '700' }]}>{esercizio.testo}</Text>
      <TextInput
        value={valore}
        onChangeText={(t) => {
          setValore(t);
          onRisposta({ testo: t });
        }}
        editable={!bloccato}
        autoFocus
        multiline
        submitBehavior="submit"
        returnKeyType="done"
        onSubmitEditing={onInvio}
        autoCapitalize="sentences"
        autoCorrect={false}
        spellCheck={false}
        autoComplete="off"
        placeholder={it.lezione.scriviQui}
        placeholderTextColor={colori.spento}
        style={st.areaTesto}
        accessibilityLabel="La tua traduzione in inglese"
      />
    </View>
  );
}

// ───────── Reorder the words ─────────
type Tessera = { id: number; parola: string };

export function RiordinaView({ esercizio, bloccato, onRisposta }: Props<Riordina>) {
  const tessere = useMemo<Tessera[]>(() => {
    const parole = [...esercizio.soluzione.split(' '), ...(esercizio.extra ?? [])];
    let mescolate = mescola(parole.map((parola, id) => ({ id, parola })));
    // We avoid offering them already in order.
    for (let i = 0; i < 5 && mescolate.every((t, j) => t.id === j); i++) mescolate = mescola(mescolate);
    return mescolate;
  }, [esercizio]);
  const [scelte, setScelte] = useState<number[]>([]);

  const aggiorna = (nuove: number[]) => {
    setScelte(nuove);
    onRisposta({ parole: nuove.map((id) => tessere.find((t) => t.id === id)!.parola) });
  };

  return (
    <View style={{ gap: spazi.xl }}>
      <Text accessibilityLanguage="en-US" style={[testo.inglese, { fontWeight: '700', fontSize: 20 }]}>{esercizio.traduzione}</Text>
      <View style={st.rigaRisposta} accessibilityLabel="La tua frase">
        {scelte.map((id) => {
          const t = tessere.find((x) => x.id === id)!;
          return (
            <Pressable
              key={id}
              disabled={bloccato}
              onPress={() => aggiorna(scelte.filter((x) => x !== id))}
              style={[st.tessera, st.tesseraScelta]}
              accessibilityRole="button"
              accessibilityHint="Tocca per togliere la parola"
            >
              <Text style={st.tesseraTesto}>{t.parola}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={st.banco}>
        {tessere.map((t) => {
          const usata = scelte.includes(t.id);
          return (
            <Pressable
              key={t.id}
              disabled={bloccato || usata}
              onPress={() => aggiorna([...scelte, t.id])}
              style={[st.tessera, usata && st.tesseraUsata]}
              accessibilityRole="button"
              accessibilityState={{ disabled: usata }}
              // Used: it stays as an empty space, but the screen reader must not read the word.
              aria-hidden={usata}
            >
              <Text style={[st.tesseraTesto, usata && { color: 'transparent' }]}>{t.parola}</Text>
            </Pressable>
          );
        })}
      </View>
      {scelte.length === 0 && <Text style={testo.piccolo}>{it.lezione.tocca}</Text>}
    </View>
  );
}

// ───────── Dictation ─────────
export function DettatoView({ esercizio, bloccato, onRisposta, onInvio, esito }: Props<Dettato>) {
  const [valore, setValore] = useState('');
  const pezzi = useMemo(() => pezziEsercizio(esercizio), [esercizio]);
  return (
    <View style={{ gap: spazi.l }}>
      <LettoreAscolto chiave={esercizio.id} pezzi={pezzi} />
      <TextInput
        value={valore}
        onChangeText={(t) => {
          setValore(t);
          onRisposta({ testo: t });
        }}
        editable={!bloccato}
        multiline
        submitBehavior="submit"
        returnKeyType="done"
        onSubmitEditing={onInvio}
        autoCapitalize="sentences"
        autoCorrect={false}
        spellCheck={false}
        autoComplete="off"
        placeholder={it.ascolto.scriviQui}
        placeholderTextColor={colori.spento}
        style={st.areaTesto}
        accessibilityLabel={it.ascolto.scriviQui}
      />
      {esito && <Text style={testo.piccolo}>{`${it.ascolto.traduzione}: ${esercizio.traduzione}`}</Text>}
    </View>
  );
}

// ───────── Listen and choose ─────────
export function AscoltaView({ esercizio, bloccato, onRisposta, esito }: Props<AscoltaScegli>) {
  // The options are shuffled: in the content the right answer is often the first.
  const ordine = useMemo(() => mescola(esercizio.opzioni.map((_, i) => i)), [esercizio]);
  const [scelta, setScelta] = useState(-1);
  const pezzi = useMemo(() => pezziEsercizio(esercizio), [esercizio]);
  const dialogo = typeof esercizio.audio === 'string' ? null : esercizio.audio;
  return (
    <View style={{ gap: spazi.l }}>
      <LettoreAscolto chiave={esercizio.id} pezzi={pezzi} />
      <Text style={[testo.corpo, { fontWeight: '700', fontSize: 19 }]}>{esercizio.domanda ?? it.ascolto.quale}</Text>
      <View style={{ gap: spazi.s }}>
        {ordine.map((i) => {
          const selezionata = scelta === i;
          const giusta = !!esito && i === esercizio.corretta;
          const sbagliata = !!esito && selezionata && !esito.corretto;
          return (
            <Pressable
              key={i}
              accessibilityRole="radio"
              accessibilityState={{ selected: selezionata, disabled: bloccato }}
              disabled={bloccato}
              onPress={() => {
                setScelta(i);
                onRisposta({ indice: i });
              }}
              style={[st.opzione, selezionata && st.opzioneSelezionata, giusta && st.opzioneGiusta, sbagliata && st.opzioneSbagliata]}
            >
              <Text
                style={[
                  st.opzioneTesto,
                  selezionata && { color: colori.penna },
                  giusta && { color: colori.verde },
                  sbagliata && { color: colori.rosso, textDecorationLine: 'line-through' },
                ]}
              >
                {esercizio.opzioni[i]}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {/* After the answer: the text of what was heard, to reread and listen to again. */}
      {esito && ultimaSulDialogo(esercizio) && (
        <View style={st.trascrizione}>
          <Text style={st.etichetta}>{it.ascolto.trascrizione}</Text>
          {dialogo ? (
            dialogo.map((r, i) => (
              <View key={i} style={st.battuta}>
                <PulsanteAscolta testo={r.en} voce={voceDi(r.voce)} size={20} />
                <View style={{ flex: 1 }}>
                  <Text accessibilityLanguage="en-US" style={testo.corpo}>
                    <Text style={{ fontWeight: '700', color: colori.penna }}>{r.chi}: </Text>
                    {r.en}
                  </Text>
                  <Text style={testo.piccolo}>{r.it}</Text>
                </View>
              </View>
            ))
          ) : (
            <View style={st.battuta}>
              <PulsanteAscolta testo={esercizio.audio as string} voce={voceDi(esercizio.voce)} size={20} />
              <Text style={[testo.corpo, { flex: 1, fontWeight: '600' }]}>{esercizio.audio as string}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  trascrizione: { gap: spazi.s, padding: spazi.m, borderRadius: raggi.piccolo, backgroundColor: colori.bianco, borderWidth: 1, borderColor: colori.linea },
  etichetta: { fontSize: 13, fontWeight: '700', letterSpacing: 0.4, textTransform: 'uppercase', color: colori.testoTenue },
  battuta: { flexDirection: 'row', alignItems: 'flex-start', gap: spazi.s },
  opzione: {
    borderWidth: 1.5,
    borderColor: colori.linea,
    backgroundColor: colori.bianco,
    borderRadius: raggi.medio,
    paddingVertical: 16,
    paddingHorizontal: spazi.l,
  },
  opzioneSelezionata: { borderColor: colori.penna, backgroundColor: colori.pennaChiara },
  opzioneGiusta: { borderColor: colori.verde, backgroundColor: colori.verdeChiaro },
  opzioneSbagliata: { borderColor: colori.rosso, backgroundColor: colori.rossoChiaro },
  opzioneTesto: { fontSize: 18, fontWeight: '600', color: colori.testo },
  fraseRiga: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: spazi.s, rowGap: spazi.s },
  buco: {
    fontSize: 22,
    fontWeight: '700',
    color: colori.penna,
    borderBottomWidth: 2,
    borderBottomColor: colori.penna,
    paddingVertical: 2,
    paddingHorizontal: 4,
    textAlign: 'center',
  },
  areaTesto: {
    minHeight: 110,
    fontSize: 19,
    lineHeight: 26,
    color: colori.penna,
    backgroundColor: colori.bianco,
    borderWidth: 1.5,
    borderColor: colori.linea,
    borderRadius: raggi.medio,
    padding: spazi.l,
    paddingTop: spazi.l,
    textAlignVertical: 'top',
  },
  rigaRisposta: {
    minHeight: 112,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'flex-start',
    gap: spazi.s,
    paddingVertical: spazi.s,
    borderBottomWidth: 1.5,
    borderBottomColor: colori.linea,
  },
  banco: { flexDirection: 'row', flexWrap: 'wrap', gap: spazi.s, justifyContent: 'center' },
  tessera: {
    borderWidth: 1.5,
    borderColor: colori.linea,
    borderBottomWidth: 3,
    backgroundColor: colori.bianco,
    borderRadius: raggi.piccolo,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  tesseraScelta: { borderColor: colori.penna },
  tesseraUsata: { backgroundColor: colori.linea, borderColor: colori.linea },
  tesseraTesto: { fontSize: 18, fontWeight: '600', color: colori.testo },
});
