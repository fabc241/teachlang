// The voice conversation with a character. The student taps the microphone and speaks; Whisper understands,
// the character answers (model on the phone) and the English voice says it. The goals are checked by the app.

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SCALA_BARRA, Text } from '@/ui/Testo';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apriImpostazioni, MICROFONO_SIMULATO, useMicrofono } from '@/ai/microfono';
import { SIMULATO } from '@/ai/qvac';
import { suggerimentiStudente, punteggioConversazione } from '@/ai/roleplay';
import { controllaModelli, useRoleplay } from '@/ai/statoRoleplay';
import { profInUso } from '@/ai/statoProf';
import { scenarioPerId, type Scenario } from '@/content';
import { it } from '@/i18n/it';
import { giornoLocale, serieDaMostrare, stelle } from '@/progress/logica';
import { useProgressi } from '@/progress/store';
import { PulsanteAscolta } from '@/ui/Ascolta';
import { MedaglieNuove } from '@/ui/Medaglie';
import { useIndietroAndroid } from '@/ui/indietroAndroid';
import { conferma } from '@/ui/Pagina';
import { ScaricaModelli, useModelliPronti } from '@/ui/ScaricaModelli';
import { Icona, Mano, Pulsante } from '@/ui/componenti';
import { colori, raggi, spazi, testo } from '@/ui/tema';

export default function Conversazione() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scenario = scenarioPerId(id);
  if (!scenario) return <Redirect href="/conversazione" />;
  return <Sessione key={scenario.id} s={scenario} />;
}

function Sessione({ s }: { s: Scenario }) {
  const insets = useSafeAreaInsets();
  const modelli = useModelliPronti();
  const { fase, battute, fatti, scambi, nienteSentito, errore } = useRoleplay();
  const [aiuti, setAiuti] = useState(false);
  const [nascondi, setNascondi] = useState(false);
  const scorri = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    profInUso();
    void controllaModelli();
    return () => useRoleplay.getState().esci();
  }, []);
  // When the three models are there the conversation starts by itself.
  const cominciata = useRef(false);
  useEffect(() => {
    if (modelli === 'pronti' && !cominciata.current) {
      cominciata.current = true;
      void useRoleplay.getState().inizia(s.id);
    }
  }, [modelli, s.id]);

  const onFine = useCallback((uri: string | null) => {
    if (uri) void useRoleplay.getState().rispondi(uri);
    else useRoleplay.setState({ errore: it.conversazione.errore });
  }, []);
  const mic = useMicrofono(onFine);

  const esci = () => conferma(it.conversazione.esci, it.conversazione.esciDettaglio, it.conversazione.esci2, it.conversazione.continua, () => router.back(), true);
  const termina = () =>
    conferma(it.conversazione.terminaDomanda, it.conversazione.terminaDettaglio, it.conversazione.termina2, it.conversazione.continua, () => {
      mic.annulla();
      useRoleplay.getState().termina();
    });
  // Android Back: like the arrow at the top (on the summary it just goes back).
  useIndietroAndroid(() => (fase === 'finita' ? router.back() : esci()));

  if (fase === 'finita') return <Riepilogo s={s} onRipeti={() => router.replace(`/conversazione/${s.id}`)} />;

  if (modelli !== 'pronti') {
    return (
      <View style={{ flex: 1, backgroundColor: colori.carta, padding: spazi.xl, paddingTop: insets.top + 56, gap: spazi.l }}>
        {modelli === 'controllo' ? <ActivityIndicator color={colori.penna} /> : <ScaricaModelli />}
        <Pressable onPress={() => router.back()} hitSlop={12} style={[st.chiudi, { top: insets.top + spazi.s }]} accessibilityRole="button" accessibilityLabel={it.prof.indietro}>
          <Icona name="close" size={28} color={colori.testoTenue} />
        </Pressable>
      </View>
    );
  }

  const registra = mic.stato === 'registra';
  const tuoTurno = fase === 'tocca-a-te' && mic.stato !== 'avvio';
  const messaggio = registra
    ? it.conversazione.sentendo
    : fase === 'preparo'
      ? it.conversazione.preparo
      : fase === 'parla-personaggio'
        ? it.conversazione.parla(s.nome)
        : fase === 'capisco'
          ? it.conversazione.capisco
          : fase === 'pensa'
            ? it.conversazione.pensa(s.nome)
            : mic.stato === 'avvio'
              ? it.parlato.avvio
              : mic.stato === 'errore'
                ? it.parlato.erroreMicrofono
                : nienteSentito
                  ? it.conversazione.nienteSentito
                  : errore
                    ? it.conversazione.errore
                    : it.conversazione.tocca;
  const problema = (fase === 'tocca-a-te' && (nienteSentito || !!errore)) || mic.stato === 'errore' || fase === 'errore';
  const occupato = fase === 'preparo' || fase === 'capisco' || fase === 'pensa' || mic.stato === 'avvio';

  const tocca = () => {
    if (registra) return void mic.ferma();
    if (!tuoTurno) return;
    useRoleplay.setState({ nienteSentito: false, errore: null });
    void mic.avvia(s.aiuti[scambi % s.aiuti.length].en);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colori.carta }}>
      <View style={[st.barra, { paddingTop: insets.top + spazi.s }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={it.prof.indietro} onPress={esci} hitSlop={12}>
          <Icona name="close" size={28} color={colori.penna} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={testo.sottotitolo} accessibilityRole="header" numberOfLines={2} maxFontSizeMultiplier={SCALA_BARRA}>
            {s.titolo}
          </Text>
          <Text style={testo.piccolo} maxFontSizeMultiplier={SCALA_BARRA}>
            {s.livello} · {s.nome}
          </Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={nascondi ? it.conversazione.mostraTesto : it.conversazione.nascondiTesto} onPress={() => setNascondi((n) => !n)} hitSlop={8}>
          <Icona name={nascondi ? 'eye-off-outline' : 'eye-outline'} size={24} color={colori.penna} />
        </Pressable>
        {scambi > 0 && (
          <Pressable accessibilityRole="button" onPress={termina} hitSlop={8} style={st.termina}>
            <Text maxFontSizeMultiplier={SCALA_BARRA} style={[testo.piccolo, { color: colori.penna, fontWeight: '700' }]}>
              {it.conversazione.termina}
            </Text>
          </Pressable>
        )}
      </View>

      <Obiettivi s={s} fatti={fatti} />

      <ScrollView ref={scorri} style={{ flex: 1 }} contentContainerStyle={st.lista} onContentSizeChange={() => scorri.current?.scrollToEnd({ animated: true })}>
        {SIMULATO && <Text style={[testo.piccolo, { color: colori.rosso }]}>{it.conversazione.simulato}</Text>}
        {battute.map((b) =>
          b.autore === 'studente' ? (
            <View key={b.id} style={st.studente} accessibilityLabel={`${it.conversazione.tu}: ${b.testo}`}>
              <Text style={testo.corpo} selectable>
                {b.testo}
              </Text>
            </View>
          ) : (
            <View key={b.id} style={st.personaggio}>
              <Mano size={22} colore={colori.penna}>
                {s.nome}
              </Mano>
              <View style={st.rigaBattuta}>
                <Text accessibilityLanguage="en-US" style={[testo.inglese, { flex: 1, fontSize: 20, lineHeight: 28 }]} selectable={!nascondi} accessibilityLabel={nascondi ? it.conversazione.testoNascosto : b.testo}>
                  {nascondi ? it.conversazione.testoNascosto : b.testo}
                </Text>
                <PulsanteAscolta testo={b.testo} voce={s.voce} />
              </View>
            </View>
          ),
        )}
      </ScrollView>

      <View style={[st.piede, { paddingBottom: Math.max(insets.bottom, spazi.m) }]}>
        {aiuti && (
          <View style={st.aiuti}>
            <Text style={[testo.piccolo, { fontWeight: '700' }]}>{it.conversazione.aiutiTitolo}</Text>
            {s.aiuti.map((a) => (
              <View key={a.en} style={st.rigaBattuta}>
                <View style={{ flex: 1 }}>
                  <Text style={[testo.corpo, { fontWeight: '600' }]}>{a.en}</Text>
                  <Text style={testo.piccolo}>{a.it}</Text>
                </View>
                <PulsanteAscolta testo={a.en} voce={s.voce === 'F1' ? 'M1' : 'F1'} />
              </View>
            ))}
          </View>
        )}
        <Text style={[testo.corpo, st.messaggio, problema && { color: colori.rosso }]} accessibilityLiveRegion="polite">
          {messaggio}
        </Text>
        {mic.stato === 'permesso-negato' ? (
          <View style={{ alignSelf: 'stretch', gap: spazi.s }}>
            <Text style={[testo.corpo, { fontWeight: '600', textAlign: 'center' }]}>{it.parlato.permessoNegato}</Text>
            <Pulsante titolo={it.parlato.apriImpostazioni} icona="settings-outline" onPress={apriImpostazioni} />
          </View>
        ) : (
          <View style={st.comandi}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={aiuti ? it.conversazione.chiudiAiuti : it.conversazione.nonSoCosaDire}
              onPress={() => setAiuti((a) => !a)}
              style={st.aiutoBtn}
              hitSlop={8}
            >
              <Icona name={aiuti ? 'chevron-down-circle-outline' : 'help-circle-outline'} size={30} color={colori.penna} />
            </Pressable>
            <Microfono registra={registra} volume={mic.volume} disabilitato={!registra && !tuoTurno} occupato={occupato} onPress={tocca} />
            <View style={{ width: 44 }} />
          </View>
        )}
        {MICROFONO_SIMULATO && !registra && <Text style={[testo.piccolo, { color: colori.rosso, textAlign: 'center' }]}>{it.parlato.simulato}</Text>}
      </View>
    </View>
  );
}

/** The scenario's goals, always in view: they tick themselves off as you speak. */
function Obiettivi({ s, fatti }: { s: Scenario; fatti: string[] }) {
  return (
    <View style={st.obiettivi} accessibilityRole="list" accessibilityLabel={it.conversazione.obiettiviTitolo}>
      {s.obiettivi.map((o) => {
        const fatto = fatti.includes(o.id);
        return (
          <View key={o.id} style={st.obiettivo} accessibilityLabel={`${o.compito}: ${fatto ? it.conversazione.obiettivoFatto : it.conversazione.obiettivoDaFare}`}>
            <Icona name={fatto ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={fatto ? colori.verde : colori.spento} />
            <Text style={[testo.piccolo, { flex: 1, color: fatto ? colori.verde : colori.testo, fontWeight: fatto ? '700' : '400' }]}>{o.compito}</Text>
          </View>
        );
      })}
    </View>
  );
}

function Microfono({ registra, volume, disabilitato, occupato, onPress }: { registra: boolean; volume: number; disabilitato: boolean; occupato: boolean; onPress: () => void }) {
  const [pulsa] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(pulsa, { toValue: registra ? volume : 0, duration: 100, useNativeDriver: true }).start();
  }, [volume, registra, pulsa]);
  return (
    <View style={st.cerchio}>
      <Animated.View
        pointerEvents="none"
        style={[st.alone, { transform: [{ scale: pulsa.interpolate({ inputRange: [0, 1], outputRange: [1, 1.45] }) }], opacity: registra ? 0.25 : 0 }]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={registra ? it.parlato.ferma : it.parlato.microfono}
        accessibilityHint={registra ? undefined : it.conversazione.tocca}
        accessibilityState={{ disabled: disabilitato, busy: occupato }}
        onPress={onPress}
        disabled={disabilitato}
        style={({ pressed }) => [st.mic, registra && st.micAcceso, disabilitato && !occupato && { backgroundColor: colori.spento }, pressed && { transform: [{ scale: 0.95 }] }]}
      >
        {occupato ? <ActivityIndicator size="large" color={colori.bianco} /> : <Icona name={registra ? 'stop' : 'mic'} size={42} color={colori.bianco} />}
      </Pressable>
    </View>
  );
}

/** The end: goals reached, sentences to review, points. */
function Riepilogo({ s, onRipeti }: { s: Scenario; onRipeti: () => void }) {
  const insets = useSafeAreaInsets();
  const { battute, fatti, scambi } = useRoleplay();
  const completa = useProgressi((p) => p.completaConversazione);
  const giorni = useProgressi((p) => p.serie);
  const [xp, setXp] = useState<number | null>(null);
  const salvato = useRef(false);

  useEffect(() => {
    if (salvato.current || scambi === 0) return;
    salvato.current = true;
    setXp(completa(s.id, fatti.length, s.obiettivi.length));
  }, [completa, fatti.length, s, scambi]);

  const suggerimenti = useMemo(() => suggerimentiStudente(battute), [battute]);
  const totale = s.obiettivi.length;
  const n = stelle(punteggioConversazione(fatti.length, totale));
  const titolo = it.conversazione.titoloFine[(fatti.length + scambi) % it.conversazione.titoloFine.length];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colori.carta }} contentContainerStyle={[st.riepilogo, { paddingTop: insets.top + spazi.xl, paddingBottom: insets.bottom + spazi.xl }]}>
      <View style={{ alignItems: 'center', gap: spazi.s }}>
        <Mano colore={colori.rosso} size={46} style={{ textAlign: 'center' }}>
          {scambi === 0 ? it.conversazione.finita : titolo}
        </Mano>
        {scambi > 0 && (
          <View style={{ flexDirection: 'row', gap: spazi.s }} accessibilityLabel={`${n} stelle su 3`}>
            {[1, 2, 3].map((k) => (
              <Icona key={k} name={k <= n ? 'star' : 'star-outline'} size={36} color={k <= n ? colori.rosso : colori.spento} />
            ))}
          </View>
        )}
      </View>

      <View style={{ gap: spazi.s }}>
        <Text style={testo.sottotitolo} accessibilityRole="header">
          {it.conversazione.obiettiviRaggiunti(fatti.length, totale)}
        </Text>
        {s.obiettivi.map((o) => {
          const fatto = fatti.includes(o.id);
          return (
            <View key={o.id} style={st.obiettivo} accessibilityLabel={`${o.compito}: ${fatto ? it.conversazione.obiettivoFatto : it.conversazione.obiettivoDaFare}`}>
              <Icona name={fatto ? 'checkmark-circle' : 'close-circle-outline'} size={22} color={fatto ? colori.verde : colori.spento} />
              <Text style={[testo.corpo, { flex: 1 }]}>{o.compito}</Text>
            </View>
          );
        })}
      </View>

      {scambi === 0 ? (
        <Text style={testo.corpo}>{it.conversazione.nessunaRisposta}</Text>
      ) : (
        <View style={{ flexDirection: 'row', gap: spazi.xl, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={st.numero}>{it.fine.xp(xp ?? 0)}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icona name="flame" size={22} color={colori.rosso} />
            <Text style={[testo.corpo, { fontWeight: '700' }]}>{it.fine.serie(serieDaMostrare(giorni, giornoLocale()))}</Text>
          </View>
        </View>
      )}
      <MedaglieNuove />

      {scambi > 0 && (
        <View style={{ gap: spazi.s }}>
          <Text style={testo.sottotitolo} accessibilityRole="header">
            {it.conversazione.daRivedere}
          </Text>
          {suggerimenti.length === 0 ? (
            <Text style={testo.piccolo}>{it.conversazione.nienteDaRivedere}</Text>
          ) : (
            <>
              <Text style={testo.piccolo}>{it.conversazione.daRivedereNota}</Text>
              {suggerimenti.map((g) => (
                <View key={g.frase} style={st.suggerimento}>
                  <Text style={[testo.corpo, { fontWeight: '600' }]}>{g.frase}</Text>
                  {g.errori.map((e) => (
                    <View key={e.originale} style={{ gap: 2 }}>
                      <Text style={testo.corpo}>
                        <Text style={{ color: colori.rosso, textDecorationLine: 'line-through' }}>{e.originale}</Text>
                        {'  →  '}
                        <Text style={{ color: colori.verde, fontWeight: '700' }}>{e.corretto}</Text>
                      </Text>
                      <Text style={testo.piccolo}>{e.spiegazione}</Text>
                    </View>
                  ))}
                </View>
              ))}
            </>
          )}
        </View>
      )}

      <View style={{ gap: spazi.s }}>
        <Pulsante titolo={it.conversazione.ripeti} variante="contorno" icona="refresh" onPress={onRipeti} />
        <Pulsante titolo={it.conversazione.fatto} onPress={() => router.back()} />
      </View>
    </ScrollView>
  );
}

const DIAMETRO = 84;

const st = StyleSheet.create({
  chiudi: { position: 'absolute', left: spazi.m, padding: 6 },
  barra: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.m,
    paddingHorizontal: spazi.l,
    paddingBottom: spazi.s,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colori.linea,
  },
  termina: { paddingVertical: 6, paddingHorizontal: spazi.s, borderRadius: raggi.piccolo, borderWidth: 1, borderColor: colori.penna },
  obiettivi: { gap: 4, paddingHorizontal: spazi.l, paddingVertical: spazi.s, backgroundColor: colori.bianco, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colori.linea },
  obiettivo: { flexDirection: 'row', alignItems: 'center', gap: spazi.s },
  lista: { padding: spazi.l, gap: spazi.l },
  personaggio: { gap: 2, paddingLeft: spazi.m, borderLeftWidth: 3, borderLeftColor: colori.margine },
  rigaBattuta: { flexDirection: 'row', alignItems: 'center', gap: spazi.s },
  studente: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    paddingVertical: spazi.s,
    paddingHorizontal: spazi.m,
    borderRadius: raggi.medio,
    borderBottomRightRadius: 4,
    backgroundColor: colori.pennaChiara,
  },
  piede: { alignItems: 'center', gap: spazi.s, paddingTop: spazi.s, paddingHorizontal: spazi.l, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colori.linea, backgroundColor: colori.carta },
  aiuti: { alignSelf: 'stretch', gap: spazi.s, padding: spazi.m, borderRadius: raggi.piccolo, backgroundColor: colori.bianco, borderWidth: 1, borderColor: colori.linea },
  messaggio: { textAlign: 'center', minHeight: 24 },
  comandi: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'stretch' },
  aiutoBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  cerchio: { width: DIAMETRO, height: DIAMETRO, alignItems: 'center', justifyContent: 'center' },
  alone: { position: 'absolute', width: DIAMETRO, height: DIAMETRO, borderRadius: DIAMETRO / 2, backgroundColor: colori.rosso },
  mic: { width: DIAMETRO, height: DIAMETRO, borderRadius: DIAMETRO / 2, backgroundColor: colori.penna, alignItems: 'center', justifyContent: 'center' },
  micAcceso: { backgroundColor: colori.rosso },
  riepilogo: { padding: spazi.xl, gap: spazi.xl },
  numero: { fontSize: 22, fontWeight: '800', color: colori.verde },
  suggerimento: { gap: spazi.xs, padding: spazi.m, borderRadius: raggi.piccolo, backgroundColor: colori.bianco, borderWidth: 1, borderColor: colori.linea },
});
