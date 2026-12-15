import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SCALA_BARRA, Text, TextInput } from '@/ui/Testo';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { registraTempi } from '@/ai/registro';
import { MAX_CARATTERI, MIN_PAROLE, contaParole, pezziCorretti, testoValido, type Correzione } from '@/ai/scrittura';
import { correggiTesto, eAnnullato, type Operazione } from '@/ai/servizioIA';
import { useModelloIA } from '@/ai/statoIA';
import { ORDINE_LIVELLI, schedaPerId, tracciaPerId, type Traccia } from '@/content';
import { it } from '@/i18n/it';
import { giornoLocale, serieDaMostrare } from '@/progress/logica';
import { useProgressi } from '@/progress/store';
import { Icona, Mano, Pulsante } from '@/ui/componenti';
import { useIndietroAndroid } from '@/ui/indietroAndroid';
import { conferma } from '@/ui/Pagina';
import { ScaricaProf, StaPensando } from '@/ui/Prof';
import { QUADRETTO, colori, raggi, spazi, testo } from '@/ui/tema';
import { MedaglieNuove } from '@/ui/Medaglie';

type Fase =
  | { nome: 'scrivi'; avviso?: string }
  | { nome: 'correzione'; parziale: string }
  | { nome: 'risultato'; correzione: Correzione; testo: string; xp: number }
  | { nome: 'errore' };

/** The "free text" writing prompt: no topic, only the instructions. */
const LIBERO: Traccia = {
  id: 'libero',
  livello: 'A1',
  unitaId: '',
  titolo: it.scrittura.libero,
  consegna: it.scrittura.liberoConsegna,
  spunti: [],
  parole: [],
  esempio: '',
};

export default function ScritturaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const traccia = id === 'libero' ? LIBERO : tracciaPerId(id);
  const insets = useSafeAreaInsets();
  const { disponibile } = useModelloIA();
  const livelloStudente = useProgressi((s) => s.livello);
  const giorni = useProgressi((s) => s.serie);
  const completaScrittura = useProgressi((s) => s.completaScrittura);
  const [scritto, setScritto] = useState('');
  const [fase, setFase] = useState<Fase>({ nome: 'scrivi' });
  const [vediEsempio, setVediEsempio] = useState(false);
  const operazione = useRef<Operazione<unknown> | null>(null);

  // Leaving stops the correction in progress.
  useEffect(() => () => operazione.current?.annulla(), []);

  const esci = () => {
    if (fase.nome === 'scrivi' && scritto.trim())
      conferma(it.scrittura.esci, it.scrittura.esciDettaglio, it.lezione.esciConferma, it.scrittura.resta, () => router.back(), true);
    else router.back();
  };
  useIndietroAndroid(esci);

  if (!traccia) return <Redirect href="/scrittura" />;

  // A prompt from a higher level is corrected at the prompt's level.
  const livello =
    traccia.id !== 'libero' && ORDINE_LIVELLI.indexOf(traccia.livello) > ORDINE_LIVELLI.indexOf(livelloStudente) ? traccia.livello : livelloStudente;

  const parole = contaParole(scritto);

  const correggi = async () => {
    const valido = testoValido(scritto);
    if (valido === 'corto') return setFase({ nome: 'scrivi', avviso: it.scrittura.troppoCorto(MIN_PAROLE) });
    if (valido === 'italiano') return setFase({ nome: 'scrivi', avviso: it.scrittura.italiano });
    const testoDaCorreggere = scritto.trim();
    setFase({ nome: 'correzione', parziale: '' });
    const op = correggiTesto(testoDaCorreggere, livello, traccia.id === 'libero' ? undefined : traccia, (parziale) =>
      setFase((f) => (f.nome === 'correzione' ? { nome: 'correzione', parziale } : f)),
    );
    operazione.current = op;
    try {
      const { correzione, tempi } = await op.fatto;
      const xp = completaScrittura(traccia.id, correzione.voto);
      setFase({ nome: 'risultato', correzione, testo: testoDaCorreggere, xp });
      // Numbers only: the student's text is not saved.
      void registraTempi(
        {
          traccia: traccia.id,
          livello,
          parole: contaParole(testoDaCorreggere),
          errori: correzione.errori.length,
          daRegole: correzione.errori.filter((e) => e.fonte === 'regola').length,
          soloRegole: correzione.soloRegole ? 1 : 0,
          voto: correzione.voto,
          correzioneMs: tempi.correzione,
          spiegazioniMs: tempi.spiegazioni,
          totaleMs: tempi.totale,
        },
        'scrittura-tempi.log',
      );
    } catch (e) {
      setFase(eAnnullato(e) ? { nome: 'scrivi' } : { nome: 'errore' });
    } finally {
      operazione.current = null;
    }
  };

  const barra = (
    <View style={[st.barra, { paddingTop: insets.top + spazi.s }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Chiudi" onPress={esci} hitSlop={12}>
        <Icona name="close" size={28} color={colori.testoTenue} />
      </Pressable>
      <Text style={[testo.sottotitolo, { flex: 1 }]} numberOfLines={2} maxFontSizeMultiplier={SCALA_BARRA} accessibilityRole="header">
        {traccia.titolo}
      </Text>
    </View>
  );

  if (!disponibile) {
    return (
      <View style={{ flex: 1, backgroundColor: colori.carta }}>
        {barra}
        <ScrollView contentContainerStyle={st.contenuto}>
          <Text style={[testo.piccolo, { fontWeight: '600' }]}>{it.scrittura.serveProf}</Text>
          <ScaricaProf />
        </ScrollView>
      </View>
    );
  }

  if (fase.nome === 'risultato') {
    return (
      <View style={{ flex: 1, backgroundColor: colori.carta }}>
        {barra}
        <RisultatoScrittura
          fase={fase}
          serie={serieDaMostrare(giorni, giornoLocale())}
          inBasso={insets.bottom}
          onRiscrivi={() => {
            setScritto(fase.testo);
            setFase({ nome: 'scrivi' });
          }}
        />
      </View>
    );
  }

  if (fase.nome === 'correzione' || fase.nome === 'errore') {
    return (
      <View style={{ flex: 1, backgroundColor: colori.carta }}>
        {barra}
        <ScrollView contentContainerStyle={st.contenuto}>
          {fase.nome === 'correzione' ? (
            <>
              <StaPensando />
              <Text style={testo.piccolo}>{fase.parziale ? it.scrittura.correzione : it.scrittura.caricamento}</Text>
              {!!fase.parziale && (
                <View style={st.foglio}>
                  <Text style={[testo.corpo, { lineHeight: 26 }]}>{fase.parziale}</Text>
                </View>
              )}
              <Pulsante titolo={it.scrittura.ferma} variante="testo" onPress={() => operazione.current?.annulla()} />
            </>
          ) : (
            <>
              <Mano colore={colori.rosso} size={26}>
                {it.scrittura.errore}
              </Mano>
              <Pulsante titolo={it.scrittura.riprova} icona="refresh" onPress={() => void correggi()} />
              <Pulsante titolo={it.scrittura.riscrivi} variante="testo" onPress={() => setFase({ nome: 'scrivi' })} />
            </>
          )}
        </ScrollView>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colori.carta }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {barra}
      <ScrollView contentContainerStyle={[st.contenuto, { paddingBottom: spazi.xl }]} keyboardShouldPersistTaps="handled">
        <Text style={testo.corpo}>{traccia.consegna}</Text>
        {traccia.spunti.length > 0 && (
          <View style={{ gap: spazi.xs }}>
            <Text style={[testo.piccolo, { fontWeight: '700' }]}>{it.scrittura.idee}</Text>
            {traccia.spunti.map((s) => (
              <Text key={s} style={testo.piccolo}>
                • {s}
              </Text>
            ))}
          </View>
        )}
        {traccia.parole.length > 0 && (
          <View style={{ gap: spazi.xs }}>
            <Text style={[testo.piccolo, { fontWeight: '700' }]}>{it.scrittura.paroleUtili}</Text>
            {traccia.parole.map((p) => (
              <Text key={p.en} style={testo.piccolo}>
                <Text style={{ fontWeight: '700', color: colori.penna }}>{p.en}</Text> — {p.it}
              </Text>
            ))}
          </View>
        )}
        {!!traccia.esempio && (
          <View style={{ gap: spazi.s }}>
            <Pressable accessibilityRole="button" onPress={() => setVediEsempio((v) => !v)} hitSlop={8} style={st.riga}>
              <Icona name={vediEsempio ? 'eye-off-outline' : 'eye-outline'} size={18} color={colori.penna} />
              <Text style={[testo.piccolo, { color: colori.penna, fontWeight: '600' }]}>
                {vediEsempio ? it.scrittura.nascondiEsempio : it.scrittura.esempio}
              </Text>
            </Pressable>
            {vediEsempio && (
              <Text style={[testo.corpo, st.esempio]} selectable>
                {traccia.esempio}
              </Text>
            )}
          </View>
        )}
        <View style={st.foglio}>
          <TextInput
            value={scritto}
            onChangeText={(t) => {
              setScritto(t.slice(0, MAX_CARATTERI));
              if (fase.avviso) setFase({ nome: 'scrivi' });
            }}
            placeholder={it.scrittura.segnaposto}
            placeholderTextColor={colori.spento}
            multiline
            autoCapitalize="sentences"
            autoCorrect={false}
            spellCheck={false}
            maxLength={MAX_CARATTERI}
            style={st.campo}
            accessibilityLabel={it.scrittura.segnaposto}
          />
        </View>
        <View style={st.riga}>
          <Text style={[testo.piccolo, { flex: 1, color: parole >= MIN_PAROLE ? colori.verde : colori.testoTenue }]}>
            {it.scrittura.parole(parole)}
          </Text>
          <Text style={testo.piccolo}>{it.scrittura.caratteri(scritto.length, MAX_CARATTERI)}</Text>
        </View>
        {fase.avviso && <Text style={[testo.piccolo, { color: colori.rosso, fontWeight: '600' }]}>{fase.avviso}</Text>}
        <Pulsante titolo={it.scrittura.correggi} icona="checkmark-done" onPress={() => void correggi()} disabilitato={!scritto.trim()} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** The mark, the text with the errors marked in red, the corrections with their explanations and the advice. */
function RisultatoScrittura({
  fase,
  serie,
  inBasso,
  onRiscrivi,
}: {
  fase: Extract<Fase, { nome: 'risultato' }>;
  serie: number;
  inBasso: number;
  onRiscrivi: () => void;
}) {
  const { correzione: c, testo: originale, xp } = fase;
  const errori = [...c.errori].sort((a, b) => a.inizio - b.inizio);
  const pezzi = pezziCorretti(originale, errori);
  return (
    <ScrollView contentContainerStyle={[st.contenuto, { paddingBottom: inBasso + spazi.xxl }]}>
      <View style={st.voto}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[testo.piccolo, { fontWeight: '700' }]}>{it.scrittura.votoTitolo}</Text>
          <Text style={testo.piccolo}>{errori.length ? it.scrittura.errori(errori.length) : it.scrittura.nessunErrore}</Text>
          <Text style={[testo.piccolo, { color: colori.verde, fontWeight: '700' }]}>
            {it.scrittura.xp(xp)}
            {serie > 1 ? ` · ${serie} ${it.oggi.giorniDiFila(serie)}` : ''}
          </Text>
        </View>
        <Mano size={56} colore={c.voto >= 6 ? colori.verde : colori.rosso} style={{ transform: [{ rotate: '-6deg' }] }}>
          {c.voto}
        </Mano>
      </View>

      <MedaglieNuove />
      {c.soloRegole && <Text style={[testo.piccolo, { color: colori.arancione, fontWeight: '600' }]}>{it.scrittura.soloRegole}</Text>}

      <View style={{ gap: spazi.s }}>
        <Text style={[testo.piccolo, { fontWeight: '700' }]}>{it.scrittura.tuoTesto}</Text>
        <View style={st.foglio}>
          <Text style={[testo.corpo, st.testoFoglio]} selectable>
            {pezzi.map((p, i) =>
              p.errore === undefined ? (
                p.testo
              ) : (
                <Text key={i}>
                  <Text style={st.sbagliato}>{p.testo}</Text>
                  <Text style={st.giusto}> {errori[p.errore].corretto}</Text>
                  <Text style={st.numero}>{` ${p.errore + 1}`}</Text>
                </Text>
              ),
            )}
          </Text>
        </View>
      </View>

      {errori.length > 0 && (
        <View style={{ gap: spazi.s }}>
          {errori.map((e, n) => {
            const scheda = e.schedaId ? schedaPerId(e.schedaId) : undefined;
            return (
              <View key={`${e.inizio}-${n}`} style={st.errore}>
                <Text style={testo.corpo}>
                  <Text style={st.numero}>{n + 1} </Text>
                  {e.prima ? `${e.prima} ` : ''}
                  <Text style={st.sbagliato}>{e.originale}</Text>
                  <Text style={st.giusto}> {e.corretto}</Text>
                  {e.dopo ? ` ${e.dopo}` : ''}
                </Text>
                {!!e.spiegazione && <Text style={testo.piccolo}>{e.spiegazione}</Text>}
                {e.fonte === 'prof' && !!e.spiegazione && (
                  <Text style={[testo.piccolo, { color: colori.testoTenue, fontStyle: 'italic' }]}>{it.scrittura.profPuoSbagliare}</Text>
                )}
                {scheda && (
                  <Pressable accessibilityRole="link" onPress={() => router.push(`/scheda/${scheda.id}`)} hitSlop={6} style={st.riga}>
                    <Icona name="book-outline" size={16} color={colori.penna} />
                    <Text style={[testo.piccolo, { color: colori.penna, fontWeight: '600' }]}>{it.scrittura.apriScheda(scheda.titolo)}</Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>
      )}

      {errori.length > 0 && (
        <View style={{ gap: spazi.s }}>
          <Text style={[testo.piccolo, { fontWeight: '700' }]}>{it.scrittura.testoCorretto}</Text>
          <Text style={[testo.corpo, st.esempio]} selectable>
            {c.testoCorretto}
          </Text>
        </View>
      )}

      <View style={{ gap: spazi.xs }}>
        <Text style={[testo.piccolo, { fontWeight: '700' }]}>{it.scrittura.consiglio}</Text>
        <Text style={testo.corpo}>{c.consiglio}</Text>
      </View>

      <Text style={[testo.piccolo, { color: colori.testoTenue }]}>{it.scrittura.avvertenza}</Text>

      <View style={{ gap: spazi.s }}>
        <Pulsante titolo={it.scrittura.fatto} onPress={() => router.back()} />
        <Pulsante titolo={it.scrittura.riscrivi} variante="contorno" icona="create-outline" onPress={onRiscrivi} />
      </View>
    </ScrollView>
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
  },
  contenuto: { padding: spazi.xl, gap: spazi.l },
  riga: { flexDirection: 'row', alignItems: 'center', gap: spazi.s },
  foglio: {
    borderRadius: raggi.piccolo,
    borderWidth: 1,
    borderColor: colori.linea,
    backgroundColor: colori.bianco,
    overflow: 'hidden',
    minHeight: QUADRETTO * 6,
  },
  campo: {
    minHeight: QUADRETTO * 8,
    paddingLeft: spazi.xl,
    paddingRight: spazi.l,
    paddingTop: spazi.m,
    paddingBottom: spazi.m,
    fontSize: 17,
    lineHeight: QUADRETTO + 4,
    color: colori.testo,
    textAlignVertical: 'top',
  },
  testoFoglio: { paddingLeft: spazi.xl, paddingRight: spazi.l, paddingVertical: spazi.m, lineHeight: 28 },
  esempio: { backgroundColor: colori.pennaChiara, borderRadius: raggi.piccolo, padding: spazi.m, lineHeight: 25 },
  voto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.m,
    padding: spazi.l,
    borderRadius: raggi.medio,
    borderWidth: 1,
    borderColor: colori.linea,
    backgroundColor: colori.bianco,
  },
  errore: { gap: spazi.xs, padding: spazi.m, borderRadius: raggi.piccolo, borderWidth: 1, borderColor: colori.linea, backgroundColor: colori.bianco },
  sbagliato: { color: colori.rosso, textDecorationLine: 'line-through' },
  giusto: { color: colori.verde, fontWeight: '700' },
  numero: { color: colori.rosso, fontWeight: '700', fontSize: 12 },
});
