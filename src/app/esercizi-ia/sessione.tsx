import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TIPI_IA, type EsercizioIA, type TipoIA } from '@/ai/eserciziIA';
import { registraTempi } from '@/ai/registro';
import { eAnnullato, generaEsercizi, type Avanzamento, type EserciziGenerati, type Operazione } from '@/ai/servizioIA';
import { useModelloIA } from '@/ai/statoIA';
import { CORSI } from '@/content';
import { primoColpo } from '@/engine/sessione';
import { it } from '@/i18n/it';
import { giornoLocale, serieDaMostrare } from '@/progress/logica';
import { useProgressi } from '@/progress/store';
import { Barra, Icona, Mano, Pulsante } from '@/ui/componenti';
import { SessioneEsercizi } from '@/ui/esercizi/SessioneEsercizi';
import { conferma } from '@/ui/Pagina';
import { ScaricaProf, StaPensando } from '@/ui/Prof';
import { colori, raggi, spazi, testo } from '@/ui/tema';
import { MedaglieNuove } from '@/ui/Medaglie';

type Fase =
  | { nome: 'genera'; avanzamento: Avanzamento | null }
  | { nome: 'esercizi'; generati: EserciziGenerati; giro: number }
  | { nome: 'fine'; generati: EserciziGenerati; giusti: number; totale: number; xp: number }
  | { nome: 'errore' };

const nuovo = (e: EserciziGenerati['esercizi'][number]): e is EsercizioIA => 'origine' in e;

export default function SessioneEserciziIA() {
  const params = useLocalSearchParams<{ unita: string; tipo: string }>();
  const unita = CORSI.flatMap((c) => c.unita).find((u) => u.id === params.unita);
  const livello = CORSI.find((c) => c.unita.some((u) => u.id === params.unita))?.livello ?? 'A1';
  const tipo: TipoIA = TIPI_IA.includes(params.tipo as TipoIA) ? (params.tipo as TipoIA) : 'misti';
  const insets = useSafeAreaInsets();
  const { disponibile } = useModelloIA();
  const completaEserciziIA = useProgressi((s) => s.completaEserciziIA);
  const giorni = useProgressi((s) => s.serie);
  const [fase, setFase] = useState<Fase>({ nome: 'genera', avanzamento: null });
  const [segnalate, setSegnalate] = useState<Set<string>>(new Set());
  const operazione = useRef<Operazione<unknown> | null>(null);
  const giro = useRef(0);
  /** The student closed it: the stopped generation is not an error. */
  const uscendo = useRef(false);
  const esci = () => {
    uscendo.current = true;
    operazione.current?.annulla();
    router.back();
  };

  const genera = useCallback(async () => {
    if (!unita) return;
    setFase({ nome: 'genera', avanzamento: null });
    setSegnalate(new Set());
    const inizio = Date.now();
    const op = generaEsercizi(unita, livello, tipo, (avanzamento) => setFase({ nome: 'genera', avanzamento }));
    operazione.current = op;
    try {
      const generati = await op.fatto;
      giro.current++;
      setFase({ nome: 'esercizi', generati, giro: giro.current });
      void registraTempi(
        {
          unita: unita.id,
          tipo,
          nuovi: generati.esercizi.length - generati.dalCorso,
          dalCorso: generati.dalCorso,
          scartate: generati.scartate.length,
          modelloMs: generati.ms,
          totaleMs: Date.now() - inizio,
        },
        'esercizi-ia-tempi.log',
      );
      // The sentences discarded by the checks: they help improve the checks (model text, not the student's).
      if (generati.scartate.length) void registraTempi({ unita: unita.id, scartate: JSON.stringify(generati.scartate) }, 'esercizi-ia-scartate.log');
    } catch (e) {
      // Also stopped when the app goes to the background (memory is freed): then one can try again.
      if (!(eAnnullato(e) && uscendo.current)) setFase({ nome: 'errore' });
    } finally {
      operazione.current = null;
    }
  }, [unita, livello, tipo]);

  useEffect(() => {
    if (disponibile && fase.nome === 'genera' && !operazione.current && giro.current === 0) void genera();
  }, [disponibile, fase.nome, genera]);
  useEffect(() => () => operazione.current?.annulla(), []);

  if (!unita) return <Redirect href="/esercizi-ia" />;

  const chiudi = (
    <Pressable
      onPress={esci}
      hitSlop={12}
      style={[st.chiudi, { top: insets.top + spazi.s }]}
      accessibilityRole="button"
      accessibilityLabel="Chiudi"
    >
      <Icona name="close" size={28} color={colori.testoTenue} />
    </Pressable>
  );

  if (!disponibile) {
    return (
      <View style={[st.pagina, { paddingTop: insets.top + 56 }]}>
        <Text style={[testo.piccolo, { fontWeight: '600' }]}>{it.eserciziIA.serveProf}</Text>
        <ScaricaProf />
        {chiudi}
      </View>
    );
  }

  if (fase.nome === 'genera' || fase.nome === 'errore') {
    const a = fase.nome === 'genera' ? fase.avanzamento : null;
    return (
      <View style={[st.pagina, { paddingTop: insets.top + 72 }]}>
        {fase.nome === 'genera' ? (
          <>
            <Mano size={30}>{it.eserciziIA.titolo}</Mano>
            <Text style={testo.piccolo}>
              {unita.titolo} · {it.eserciziIA.tipi[tipo]}
            </Text>
            <StaPensando />
            <Text style={testo.corpo}>{!a ? it.eserciziIA.caricamento : a.fase === 'frasi' ? it.eserciziIA.frasi : it.eserciziIA.controllo}</Text>
            {a && (
              <View style={{ gap: spazi.xs }}>
                <Barra valore={(a.fatte + (a.fase === 'controllo' ? 0.5 : 0)) / Math.max(1, a.totale)} />
                <Text style={testo.piccolo}>{it.eserciziIA.passo(a.fatte, a.totale)}</Text>
              </View>
            )}
            <Pulsante titolo={it.eserciziIA.annulla} variante="testo" onPress={esci} />
          </>
        ) : (
          <>
            <Mano colore={colori.rosso} size={26}>
              {it.eserciziIA.errore}
            </Mano>
            <Pulsante titolo={it.eserciziIA.riprova} icona="refresh" onPress={() => void genera()} />
          </>
        )}
        {chiudi}
      </View>
    );
  }

  if (fase.nome === 'esercizi') {
    return (
      <View style={{ flex: 1, backgroundColor: colori.carta }}>
        <SessioneEsercizi
          key={fase.giro}
          esercizi={fase.generati.esercizi}
          puoDireGiusta={(e) => e.tipo === 'traduci' && nuovo(e)}
          onDettaGiusta={(e, r) => {
            // The correct translations the app did not know: they help improve the alternatives.
            if (nuovo(e) && r && 'testo' in r)
              void registraTempi({ unita: unita.id, scheda: e.schedaId, en: e.origine.en, it: e.origine.it, studente: r.testo }, 'esercizi-ia-accettate.log');
          }}
          onEsci={() => conferma(it.eserciziIA.esci, it.eserciziIA.esciDettaglio, it.lezione.esciConferma, it.eserciziIA.resta, () => router.back(), true)}
          onFine={(s) => {
            const giusti = primoColpo(s);
            const xp = completaEserciziIA(giusti);
            setFase({ nome: 'fine', generati: fase.generati, giusti, totale: s.totale, xp });
          }}
        />
      </View>
    );
  }

  const { generati } = fase;
  const nuovi = generati.esercizi.filter(nuovo);
  const serie = serieDaMostrare(giorni, giornoLocale());
  const segnala = (e: EsercizioIA) => {
    if (segnalate.has(e.id)) return;
    setSegnalate((s) => new Set(s).add(e.id));
    void registraTempi({ unita: unita.id, scheda: e.schedaId, tipo: e.tipo, en: e.origine.en, it: e.origine.it }, 'esercizi-ia-segnalati.log');
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colori.carta }} contentContainerStyle={[st.fine, { paddingTop: insets.top + spazi.xxl, paddingBottom: insets.bottom + spazi.xl }]}>
      <Mano size={40} style={{ textAlign: 'center' }}>
        {it.eserciziIA.finito}
      </Mano>
      <Text style={[testo.corpo, { textAlign: 'center' }]}>{it.fine.primoColpo(fase.giusti, fase.totale)}</Text>
      <Text style={[testo.corpo, { textAlign: 'center', color: colori.verde, fontWeight: '700' }]}>
        {it.scrittura.xp(fase.xp)}
        {serie > 1 ? ` · ${serie} ${it.oggi.giorniDiFila(serie)}` : ''}
      </Text>
      {generati.dalCorso > 0 && <Text style={[testo.piccolo, { textAlign: 'center' }]}>{it.eserciziIA.dalCorso(generati.dalCorso)}</Text>}
      <MedaglieNuove />

      {nuovi.length > 0 && (
        <View style={{ gap: spazi.s }}>
          <Text style={[testo.piccolo, { fontWeight: '700' }]}>{it.eserciziIA.frasiUsate}</Text>
          <Text style={testo.piccolo}>{it.eserciziIA.segnalaDettaglio}</Text>
          {nuovi.map((e) => {
            const fatta = segnalate.has(e.id);
            return (
              <View key={e.id} style={st.frase}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[testo.corpo, { fontWeight: '700' }]} selectable>
                    {e.origine.en}
                  </Text>
                  <Text style={testo.piccolo} selectable>
                    {e.origine.it}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: fatta }}
                  onPress={() => segnala(e)}
                  hitSlop={8}
                  style={[st.segnala, fatta && { borderColor: colori.rosso }]}
                >
                  <Icona name={fatta ? 'flag' : 'flag-outline'} size={16} color={fatta ? colori.rosso : colori.testoTenue} />
                  <Text style={[testo.piccolo, { color: fatta ? colori.rosso : colori.testoTenue }]}>
                    {fatta ? it.eserciziIA.segnalata : it.eserciziIA.segnala}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      )}

      <View style={{ gap: spazi.s }}>
        <Pulsante titolo={it.eserciziIA.altri} icona="sparkles" onPress={() => void genera()} />
        <Pulsante titolo={it.eserciziIA.fatto} variante="testo" onPress={() => router.back()} />
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: colori.carta, padding: spazi.xl, gap: spazi.l },
  chiudi: { position: 'absolute', left: spazi.m, padding: 6 },
  fine: { padding: spazi.xl, gap: spazi.l },
  frase: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spazi.m,
    padding: spazi.m,
    borderRadius: raggi.piccolo,
    borderWidth: 1,
    borderColor: colori.linea,
    backgroundColor: colori.bianco,
  },
  segnala: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spazi.s,
    paddingVertical: 4,
    borderRadius: raggi.grande,
    borderWidth: 1,
    borderColor: colori.linea,
  },
});
