// Automatic test of every AI feature, level by level, on the phone (for development,
// it does not appear in the menus). Three different cases per feature and per level:
//   scuolainglese://prova-livelli?parte=prof|scrittura|esercizi|ascolto|riproduzione|memoria|velocita|conversazione[&livello=B1]
// Results in Documents/livelli-<parte>.log (one JSON line per case).

import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Text } from '@/ui/Testo';
import { File, Paths } from 'expo-file-system';
import { useKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { domandeSuggerite } from '@/ai/prof';
import { registraTempi } from '@/ai/registro';
import { controllaModelli, useRoleplay } from '@/ai/statoRoleplay';
import { trovaNelTesto } from '@/ai/scrittura';
import { SOGLIA_GIUSTO, valutaParlato } from '@/ai/scoring';
import { correggiTesto, generaEsercizi } from '@/ai/servizioIA';
import { profInUso, profNonInUso, useProf } from '@/ai/statoProf';
import { esciDalParlato, useParlato } from '@/ai/statoParlato';
import { useVoce } from '@/ai/statoVoce';
import { audioDellaFrase, liberaVoce, parla, preparaAudio } from '@/ai/voce';
import { caricaModelloIA, chiediTesto, liberaProf, risorseDiSistema } from '@/ai/qvac';
import { LIMITE_BATTUTA, LIMITE_VOCE } from '@/ai/limiteTempo';
import { VELOCITA } from '@/ai/voce-logica';
import { caricaWhisper, liberaWhisper, trascrivi } from '@/ai/whisper';
import type { TipoIA } from '@/ai/eserciziIA';
import { ASCOLTI, CORSI, SCENARI, SCHEDE, ORDINE_LIVELLI, type Livello } from '@/content';
import { pezziEsercizio } from '@/engine/audio';
import { soloSeProveAttive } from '@/ui/prove';
import { colori, spazi, testo } from '@/ui/tema';

const taglia = (s: string, n = 400) => (s.length > n ? s.slice(0, n) + '…' : s);

// ── Test cases ──

const PROF: Record<Livello, [string, string]> = {
  A1: ['quando si usa a e quando an?', 'che tempo fa a Roma oggi?'],
  A2: ['come si fa il comparativo degli aggettivi?', 'fammi un altro esempio'],
  B1: ['come si usa il condizionale con if?', 'ciao'],
  B2: ['quando si usa il passivo?', "What is the past of 'go'?"],
  C1: ["cos'è l'inversione dopo never e rarely?", 'perché?'],
  C2: ["come si usa il congiuntivo in inglese, tipo 'I suggest that he be'?", "come si dice 'mi manchi' in inglese?"],
};

type Testo = { testo: string; errori: string[] };
const TESTI: Record<Livello, Testo[]> = {
  A1: [
    { testo: "My sister have two cats. She don't like dogs. We lives in Milan.", errori: ['have', "don't", 'lives'] },
    { testo: 'I am 30 years old. I like play football. There is three books on the table.', errori: ['like play', 'There is three'] },
    { testo: 'Hello, my name is Marco. I am from Naples and I live with my brother. We have a small dog.', errori: [] },
  ],
  A2: [
    { testo: 'Yesterday I go to the cinema with my friends. We watched a film very funny. After, we have eaten a pizza.', errori: ['go', 'a film very funny', 'have eaten'] },
    { testo: "I am more tall than my brother. Last summer we didn't went to the sea because it was raining.", errori: ['more tall', "didn't went"] },
    { testo: 'Last weekend I visited my grandparents. They live in a small village near the mountains, and we went for a long walk.', errori: [] },
  ],
  B1: [
    { testo: 'If I will have more time, I would learn Spanish. I am living here since 2019 and I am used to wake up early.', errori: ['will have', 'am living here since', 'used to wake'] },
    { testo: 'The book that I have read it was very interesting. She asked me where did I go.', errori: ['read it', 'where did I go'] },
    { testo: 'I have been studying English for three years, and I think my listening has improved a lot since I started watching films in English.', errori: [] },
  ],
  B2: [
    { testo: 'If I had studied harder, I would pass the exam. I wish I can speak Chinese. Despite of the rain, we went out.', errori: ['would pass', 'can speak', 'Despite of'] },
    { testo: 'The report must be finish by Friday. Hardly I had arrived when the phone rang.', errori: ['be finish', 'Hardly I had'] },
    { testo: 'Had I known about the delay, I would have taken an earlier train. The meeting has been postponed until next week.', errori: [] },
  ],
  C1: [
    { testo: "Not only she is talented, but she is also hardworking. It's high time we leave. Were I you, I will accept the offer.", errori: ['Not only she is', 'we leave', 'I will accept'] },
    { testo: "Under no circumstances you should open this door. I'd rather you don't tell anyone.", errori: ['you should', "don't tell"] },
    { testo: 'Little did we know that the project would take another two years. Had it not been for her help, we would never have finished it.', errori: [] },
  ],
  C2: [
    { testo: 'Scarcely had we sat down when the lights go out. So severe the storm was that the roads were closed.', errori: ['go out', 'So severe the storm was'] },
    { testo: 'The evidence suggest that the hypothesis is flawed. Should you needing any help, do not hesitate to call me.', errori: ['suggest', 'needing'] },
    { testo: 'Were the proposal to be rejected, the committee would have to reconsider its entire strategy. Not until the results were published did anyone realise the scale of the problem.', errori: [] },
  ],
};

const TIPI_PER_CASO: TipoIA[] = ['misti', 'completa', 'traduci'];

const STUDENTE_DIFFICILE = ['Yes.', "Sorry, I don't understand.", 'I like football.', 'Can you repeat, please?', 'OK.', 'Me no know.', 'Thank you.', 'Goodbye.'];

// ── Parts ──

type Scrivi = (r: string) => void;
type Ctx = { livelli: Livello[]; scrivi: Scrivi; setStato: (s: string) => void; fermato: () => boolean; prima?: string };

const attendi = async (cond: () => boolean, ms = 240_000) => {
  const fine = Date.now() + ms;
  while (!cond()) {
    if (Date.now() > fine) throw new Error('tempo scaduto');
    await new Promise((r) => setTimeout(r, 150));
  }
};

async function parteProf({ livelli, scrivi, setStato, fermato }: Ctx) {
  profInUso();
  await useProf.getState().controlla();
  if (useProf.getState().fase === 'da-scaricare') throw new Error('Prof non scaricato');
  for (const [i, livello] of livelli.entries()) {
    useProf.getState().nuovaChat();
    const suggerita = domandeSuggerite(SCHEDE, livello, 4, i)[0]?.domanda ?? '(nessuna domanda suggerita)';
    const domande = [suggerita, ...PROF[livello]];
    for (const [caso, domanda] of domande.entries()) {
      if (fermato()) return;
      setStato(`Prof ${livello} caso ${caso + 1}…`);
      const t = Date.now();
      const prima = useProf.getState().battute.length;
      await useProf.getState().chiedi(domanda, livello);
      const b = useProf.getState().battute.slice(prima).find((x) => x.autore === 'prof');
      const ms = Date.now() - t;
      scrivi(`Prof ${livello}.${caso + 1} «${domanda}» → ${b?.stato} ${b?.schedaId ?? (b?.senzaScheda ? 'senza scheda' : '-')} ${(ms / 1000).toFixed(1)} s`);
      await registraTempi(
        { livello, caso: caso + 1, domanda, stato: b?.stato ?? 'nessuna', scheda: b?.schedaId ?? '', senzaScheda: b?.senzaScheda ? 1 : 0, ms, risposta: taglia(b?.testo ?? '', 600), esempi: (b?.esempi ?? []).map((e) => e.en).join(' | ') },
        'livelli-prof.log',
      );
    }
  }
}

async function parteScrittura({ livelli, scrivi, setStato, fermato }: Ctx) {
  profInUso();
  for (const livello of livelli) {
    for (const [caso, t] of TESTI[livello].entries()) {
      if (fermato()) return;
      setStato(`Scrittura ${livello} caso ${caso + 1}…`);
      const { correzione: c, tempi } = await correggiTesto(t.testo, livello, undefined, () => undefined).fatto;
      const trovati = t.errori.filter((o) => {
        const pos = trovaNelTesto(t.testo, o);
        return pos && c.errori.some((e) => e.inizio < pos.fine && pos.inizio < e.fine);
      });
      const extra = c.errori.filter((e) => !t.errori.some((o) => {
        const pos = trovaNelTesto(t.testo, o);
        return pos && e.inizio < pos.fine && pos.inizio < e.fine;
      }));
      scrivi(`Scrittura ${livello}.${caso + 1}: ${trovati.length}/${t.errori.length} trovati, ${extra.length} in più, voto ${c.voto}, ${(tempi.totale / 1000).toFixed(1)} s${c.soloRegole ? ' (solo regole)' : ''}`);
      await registraTempi(
        {
          livello, caso: caso + 1, attesi: t.errori.length, trovati: trovati.length, inPiu: extra.length, voto: c.voto, soloRegole: c.soloRegole ? 1 : 0, ms: tempi.totale,
          correzioni: c.errori.map((e) => `${e.originale} → ${e.corretto} [${e.spiegazione.slice(0, 160)}]`).join(' || '),
          testoCorretto: c.testoCorretto, consiglio: taglia(c.consiglio, 200),
        },
        'livelli-scrittura.log',
      );
    }
  }
}

async function parteEsercizi({ livelli, scrivi, setStato, fermato }: Ctx) {
  profInUso();
  for (const livello of livelli) {
    const unita = CORSI.find((c) => c.livello === livello)!.unita;
    const scelte = [unita[0], unita[Math.floor(unita.length / 2)], unita[unita.length - 1]];
    for (const [caso, u] of scelte.entries()) {
      if (fermato()) return;
      const tipo = TIPI_PER_CASO[caso];
      setStato(`Esercizi IA ${livello} caso ${caso + 1} (${u.id}, ${tipo})…`);
      const t = Date.now();
      const g = await generaEsercizi(u, livello, tipo, () => undefined).fatto;
      const ms = Date.now() - t;
      const nuovi = g.esercizi.length - g.dalCorso;
      scrivi(`Esercizi ${livello}.${caso + 1} ${u.id} ${tipo}: ${nuovi} nuovi + ${g.dalCorso} dal corso, ${g.scartate.length} scartate, ${(ms / 1000).toFixed(1)} s`);
      await registraTempi(
        {
          livello, caso: caso + 1, unita: u.id, tipo, nuovi, dalCorso: g.dalCorso, scartate: g.scartate.length, ms,
          esercizi: g.esercizi.slice(0, nuovi).map((e) => JSON.stringify(e)).join(' || ').slice(0, 2500),
          motiviScarto: g.scartate.map((s) => `${s.en} (${s.motivo})`).join(' | ').slice(0, 800),
        },
        'livelli-esercizi.log',
      );
    }
  }
}

async function parteAscolto({ livelli, scrivi, setStato, fermato }: Ctx) {
  await useParlato.getState().controlla();
  await useVoce.getState().controlla();
  for (const livello of livelli) {
    const serie = ASCOLTI.filter((a) => a.livello === livello).slice(0, 3);
    for (const [caso, s] of serie.entries()) {
      let pezzi = 0;
      const male: string[] = [];
      let msVoce = 0;
      // Like the app: first the audio for the set is prepared, grouped by voice (two loads, not one per sentence).
      const t0 = Date.now();
      await preparaAudio(s.esercizi.flatMap(pezziEsercizio), VELOCITA.normale.voce);
      msVoce += Date.now() - t0;
      for (const e of s.esercizi) {
        for (const p of pezziEsercizio(e)) {
          if (fermato()) return;
          setStato(`Ascolto ${livello} ${s.id} ${e.id}…`);
          const t = Date.now();
          const uri = await audioDellaFrase(p, VELOCITA.normale.voce);
          msVoce += Date.now() - t;
          const sentito = await trascrivi(uri);
          const v = valutaParlato(p.testo, sentito);
          pezzi++;
          if (v.punteggio < SOGLIA_GIUSTO) male.push(`${e.id}: «${p.testo}» → «${sentito.testo}» (${v.punteggio})`);
        }
      }
      scrivi(`Ascolto ${livello}.${caso + 1} ${s.id}: ${pezzi - male.length}/${pezzi} frasi capite, voce ${(msVoce / 1000).toFixed(1)} s`);
      await registraTempi({ livello, caso: caso + 1, serie: s.id, pezzi, male: male.length, msVoce, dettagli: male.join(' || ').slice(0, 2500) }, 'livelli-ascolto.log');
    }
  }
  esciDalParlato();
}

/** Listening sets from the 4th onward played with `parla`, as when tapping "listen" with no audio ready. */
async function parteRiproduzione({ livelli, scrivi, setStato, fermato }: Ctx) {
  await useVoce.getState().controlla();
  for (const livello of livelli) {
    for (const [caso, s] of ASCOLTI.filter((a) => a.livello === livello).slice(3).entries()) {
      const tot = { esercizi: 0, frasi: 0, generati: 0, caricamentoMs: 0, generazioneMs: 0, attesaMaxMs: 0, errori: 0 };
      const inizio = Date.now();
      for (const e of s.esercizi) {
        if (fermato()) return;
        setStato(`Riproduzione ${livello} ${s.id} ${e.id}…`);
        const pezzi = pezziEsercizio(e);
        try {
          const t = await parla(pezzi, { velocita: VELOCITA.normale }).fatto;
          tot.generati += t.generati;
          tot.caricamentoMs += t.caricamentoMs;
          tot.generazioneMs += t.generazioneMs;
          tot.attesaMaxMs = Math.max(tot.attesaMaxMs, t.attesaMs);
        } catch {
          tot.errori++;
        }
        tot.esercizi++;
        tot.frasi += pezzi.length;
      }
      scrivi(`Riproduzione ${livello}.${caso + 1} ${s.id}: ${tot.generati} frasi generate, caricamento voce ${(tot.caricamentoMs / 1000).toFixed(1)} s, errori ${tot.errori}`);
      await registraTempi({ livello, caso: caso + 1, serie: s.id, ...tot, totaleMs: Date.now() - inizio }, 'livelli-riproduzione.log');
    }
  }
}

async function parteConversazione({ livelli, scrivi, setStato, fermato, prima }: Ctx) {
  // prima=limiti-corti: every line is "too slow", to see the fallback line and the skipped voice.
  const corti = prima === 'limiti-corti';
  if (corti) {
    LIMITE_BATTUTA.primaParolaMs = 50;
    LIMITE_BATTUTA.totaleMs = 100;
    LIMITE_VOCE.totaleMs = 50;
  }
  await controllaModelli();
  for (const livello of livelli) {
    const scenari = SCENARI.filter((s) => s.livello === livello);
    const casi: { id: string; frasi: string[]; nome: string }[] = [
      { id: scenari[0].id, nome: 'aiuti', frasi: scenari[0].aiuti.map((a) => a.en) },
      scenari[1]
        ? { id: scenari[1].id, nome: 'aiuti', frasi: scenari[1].aiuti.map((a) => a.en) }
        : { id: scenari[0].id, nome: 'aiuti al contrario', frasi: [...scenari[0].aiuti].reverse().map((a) => a.en) },
      { id: scenari[0].id, nome: 'studente in difficoltà', frasi: STUDENTE_DIFFICILE },
    ];
    for (const [caso, c] of casi.entries()) {
      if (fermato()) return;
      const s = scenari.find((x) => x.id === c.id)!;
      setStato(`Conversazione ${livello} caso ${caso + 1} (${c.id})…`);
      const t0 = Date.now();
      void useRoleplay.getState().inizia(c.id);
      await attendi(() => ['tocca-a-te', 'errore'].includes(useRoleplay.getState().fase));
      const frasi = [...c.frasi, 'Thank you very much.', 'Thank you.', 'Thank you.', 'Thank you.'];
      const scambi: string[] = [];
      for (const [n, frase] of frasi.entries()) {
        if (fermato() || useRoleplay.getState().fase !== 'tocca-a-te') break;
        // Same voice as the character: in the real app the student speaks into the microphone, the voice does not change.
        const uri = await audioDellaFrase({ testo: frase, voce: s.voce }, VELOCITA.normale.voce);
        const copia = new File(Paths.cache, `liv-prova-${n}.wav`);
        if (copia.exists) copia.delete();
        new File(uri).copy(copia);
        const t = Date.now();
        const prima = useRoleplay.getState().battute.length;
        void useRoleplay.getState().rispondi(copia.uri);
        await attendi(() => ['tocca-a-te', 'finita', 'errore'].includes(useRoleplay.getState().fase) && (useRoleplay.getState().battute.length > prima || useRoleplay.getState().nienteSentito || useRoleplay.getState().fase === 'errore'));
        const b = useRoleplay.getState().battute.slice(prima);
        scambi.push(`«${frase}» heard «${b[0]?.testo ?? '(niente)'}» → «${b[1]?.testo ?? ''}»${(b[1] as { ripiego?: boolean } | undefined)?.ripiego ? ' [RIPIEGO]' : ''} ${((Date.now() - t) / 1000).toFixed(1)}s`);
      }
      const r = useRoleplay.getState();
      const ripieghi = r.battute.filter((b) => (b as { ripiego?: boolean }).ripiego).length;
      scrivi(`Conversazione ${livello}.${caso + 1} ${c.id} (${c.nome}): ${r.fatti.length}/${s.obiettivi.length} obiettivi, ${r.scambi} scambi, ${ripieghi} ripieghi, fase ${r.fase}${r.errore ? ' ERRORE ' + r.errore : ''}, ${Math.round((Date.now() - t0) / 1000)} s`);
      await registraTempi(
        { livello, caso: caso + 1, scenario: c.id, nome: c.nome, obiettivi: r.fatti.length, totObiettivi: s.obiettivi.length, scambi: r.scambi, ripieghi, fase: r.fase, errore: r.errore ?? '', ms: Date.now() - t0, dialogo: scambi.join(' || ').slice(0, 3000) },
        'livelli-conversazione.log',
      );
      useRoleplay.getState().esci();
    }
  }
}

// ── Memory: how much the app uses after each load/release of a model (to find who does not give it back) ──

const MB = 1024 * 1024;
const valore = (x: unknown): number | undefined =>
  typeof x === 'number' ? x : x && typeof x === 'object' && typeof (x as { value?: unknown }).value === 'number' ? (x as { value: number }).value : undefined;

async function memoria(): Promise<{ usataMb?: number; liberaMb?: number; grezza?: string }> {
  try {
    const r = (await risorseDiSistema()) as { sample?: { memory?: unknown } };
    const m = valore((r.sample as { value?: unknown } | undefined)?.value) === undefined ? r.sample : (r.sample as { value: unknown }).value;
    const mem = (m as { memory?: { value?: Record<string, unknown> } & Record<string, unknown> } | undefined)?.memory;
    const campi = (mem && 'value' in mem && mem.value && typeof mem.value === 'object' ? mem.value : mem) as Record<string, unknown> | undefined;
    const usata = valore(campi?.processUsedBytes);
    const libera = valore(campi?.processAvailableBytes);
    return {
      usataMb: usata === undefined ? undefined : Math.round(usata / MB),
      liberaMb: libera === undefined ? undefined : Math.round(libera / MB),
      ...(usata === undefined && { grezza: JSON.stringify(r).slice(0, 1500) }),
    };
  } catch (e) {
    return { grezza: e instanceof Error ? e.message : String(e) };
  }
}

async function parteMemoria({ scrivi, setStato, fermato }: Ctx) {
  const log = 'livelli-memoria.log';
  const segna = async (fase: string, i: number) => {
    const m = await memoria();
    scrivi(`${fase} ${i}: usata ${m.usataMb ?? '?'} MB, libera ${m.liberaMb ?? '?'} MB`);
    await registraTempi({ fase, i, ...m }, log);
  };
  await useParlato.getState().controlla();
  await useVoce.getState().controlla();
  await segna('inizio', 0);
  // A test audio for Whisper (then the voice leaves memory).
  const prova = await audioDellaFrase({ testo: 'Hello, I would like a coffee, please.', voce: 'F1' }, VELOCITA.normale.voce);
  await liberaVoce();
  await segna('dopo-voce-prova', 0);
  // 1. Whisper: load, transcribe, release. As on every conversation turn.
  for (let i = 1; i <= 12 && !fermato(); i++) {
    setStato(`Whisper ${i}…`);
    await caricaWhisper();
    await trascrivi(prova);
    await liberaWhisper();
    await segna('whisper', i);
  }
  // 2. Voice: load, generate a new sentence, release.
  for (let i = 1; i <= 12 && !fermato(); i++) {
    setStato(`Voce ${i}…`);
    const uri = await audioDellaFrase({ testo: `This is test sentence number ${i} for the memory check.`, voce: i % 2 ? 'F1' : 'M1' }, VELOCITA.normale.voce);
    await liberaVoce();
    new File(uri).delete();
    await segna('voce', i);
  }
  // 3. The large model: one answer at a time, without releasing it (as in the conversation).
  await caricaModelloIA();
  await segna('modello-caricato', 0);
  for (let i = 1; i <= 8 && !fermato(); i++) {
    setStato(`Modello ${i}…`);
    await chiediTesto([{ role: 'system', content: 'You are a friendly barista. Answer in one short sentence.' }, { role: 'user', content: `Can I have a coffee number ${i}, please?` }], { temperatura: 0.3, predict: 60 }).fatto;
    await segna('modello', i);
  }
  // 4. The whole turn, as in the conversation: Whisper, release everything, model, voice.
  for (let i = 1; i <= 8 && !fermato(); i++) {
    setStato(`Turno ${i}…`);
    await caricaWhisper();
    await trascrivi(prova);
    await Promise.all([liberaWhisper(), liberaVoce()]);
    await chiediTesto([{ role: 'system', content: 'You are a friendly barista. Answer in one short sentence.' }, { role: 'user', content: `Turn ${i}: a tea, please.` }], { temperatura: 0.3, predict: 60 }).fatto;
    const uri = await audioDellaFrase({ testo: `Here is your tea number ${i}.`, voce: 'F1' }, VELOCITA.normale.voce);
    new File(uri).delete();
    await segna('turno', i);
  }
  await liberaProf();
  await Promise.all([liberaWhisper(), liberaVoce()]);
  await segna('tutto-libero', 0);
  esciDalParlato();
}

/** The large model's speed right after the app opens: same answers, with the free memory alongside. */
async function parteVelocita({ scrivi, setStato, fermato, prima }: Ctx) {
  const log = 'livelli-velocita.log';
  const m0 = await memoria();
  await registraTempi({ fase: 'inizio', prima: prima ?? 'niente', ...m0 }, log);
  // Before the model, load and release Whisper or the voice 12 times (to see which one slows it down).
  if (prima === 'whisper' || prima === 'voce') {
    await useParlato.getState().controlla();
    await useVoce.getState().controlla();
    const prova = await audioDellaFrase({ testo: 'Hello, I would like a coffee, please.', voce: 'F1' }, VELOCITA.normale.voce);
    await liberaVoce();
    for (let i = 1; i <= 12 && !fermato(); i++) {
      setStato(`${prima} ${i}…`);
      if (prima === 'whisper') {
        await caricaWhisper();
        await trascrivi(prova);
        await liberaWhisper();
      } else {
        const uri = await audioDellaFrase({ testo: `This is test sentence number ${i} for the speed check.`, voce: 'F1' }, VELOCITA.normale.voce);
        await liberaVoce();
        new File(uri).delete();
      }
    }
    await registraTempi({ fase: `dopo-${prima}`, ...(await memoria()) }, log);
  }
  const t = Date.now();
  await caricaModelloIA();
  const m1 = await memoria();
  await registraTempi({ fase: 'caricato', ms: Date.now() - t, ...m1 }, log);
  for (let i = 1; i <= 6 && !fermato(); i++) {
    setStato(`Risposta ${i}…`);
    const r = await chiediTesto([{ role: 'system', content: 'You are a friendly barista. Answer in one short sentence.' }, { role: 'user', content: `Can I have a coffee number ${i}, please?` }], { temperatura: 0.3, predict: 60 }).fatto;
    const m = await memoria();
    scrivi(`Risposta ${i}: ${(r.ms / 1000).toFixed(1)} s, ${r.tokenAlSecondo?.toFixed(1) ?? '?'} token/s, libera ${m.liberaMb ?? '?'} MB`);
    await registraTempi({ fase: 'risposta', i, ms: r.ms, tokenAlSecondo: r.tokenAlSecondo, ...m }, log);
  }
}

/** Stopping a model answer early (while it reads the prompt) or late: do the following requests work? */
async function parteAnnulla({ scrivi }: Ctx) {
  const log = 'livelli-annulla.log';
  const conLimite = async <T,>(nome: string, p: Promise<T>, ms = 60_000) => {
    const t = Date.now();
    const r = await Promise.race([p.then(() => 'ok').catch((e: unknown) => `errore: ${e instanceof Error ? e.message : String(e)}`), new Promise<string>((ok) => setTimeout(() => ok('BLOCCATO'), ms))]);
    scrivi(`${nome}: ${r} (${Date.now() - t} ms)`);
    await registraTempi({ passo: nome, esito: r, ms: Date.now() - t }, log);
    return r;
  };
  await useParlato.getState().controlla();
  await useVoce.getState().controlla();
  const prova = await audioDellaFrase({ testo: 'Hello, I would like a coffee, please.', voce: 'F1' }, VELOCITA.normale.voce);
  await caricaModelloIA();
  const lungo = Array.from({ length: 40 }, (_, i) => `Line ${i}: the customer asks about coffee, tea and cakes.`).join(' ');
  const domanda = (n: number) => [{ role: 'system' as const, content: `You are a barista. ${lungo}` }, { role: 'user' as const, content: `Coffee number ${n}, please.` }];
  for (const [nome, dopoMs] of [['12s', 12_000], ['3s', 3000], ['800ms', 800], ['100ms', 100], ['subito', 0]] as const) {
    const op = chiediTesto(domanda(dopoMs), { predict: dopoMs >= 12_000 ? 400 : 60 });
    op.fatto.catch(() => undefined);
    await new Promise((r) => setTimeout(r, dopoMs));
    op.annulla();
    await conLimite(`annullata ${nome}: la stessa finisce`, op.fatto, 30_000);
    await conLimite(`dopo ${nome}: nuova risposta`, chiediTesto(domanda(1), { predict: 20 }).fatto);
    await conLimite(`dopo ${nome}: whisper`, trascrivi(prova));
    await conLimite(`dopo ${nome}: voce`, audioDellaFrase({ testo: `Check ${nome} voice.`, voce: 'F1' }, VELOCITA.normale.voce).then((u) => new File(u).delete()));
    await conLimite(`dopo ${nome}: libera`, Promise.all([liberaWhisper(), liberaVoce()]));
  }
}

const PARTI = { prof: parteProf, scrittura: parteScrittura, esercizi: parteEsercizi, ascolto: parteAscolto, riproduzione: parteRiproduzione, memoria: parteMemoria, velocita: parteVelocita, annulla: parteAnnulla, conversazione: parteConversazione };

export default soloSeProveAttive(ProvaLivelli);

function ProvaLivelli() {
  useKeepAwake();
  const insets = useSafeAreaInsets();
  const { parte, livello, prima } = useLocalSearchParams<{ parte?: string; livello?: string; prima?: string }>();
  const [righe, setRighe] = useState<string[]>([]);
  const [stato, setStato] = useState('Preparo…');

  useEffect(() => {
    let fermo = false;
    const nome = (parte ?? 'prof') as keyof typeof PARTI;
    const livelli = livello ? (livello.split(',') as Livello[]) : [...ORDINE_LIVELLI];
    const log = `livelli-${nome}.log`;
    const inizio = Date.now();
    void (async () => {
      const f = PARTI[nome];
      if (!f) throw new Error(`parte sconosciuta: ${nome}`);
      await registraTempi({ inizio: 1, parte: nome, livelli: livelli.join(',') }, log);
      await f({ livelli, scrivi: (r) => setRighe((x) => [...x, r]), setStato, fermato: () => fermo, prima });
      setStato(`Finito in ${Math.round((Date.now() - inizio) / 1000)} s`);
      await registraTempi({ fine: 1, parte: nome, totaleMs: Date.now() - inizio }, log);
    })().catch((e) => {
      const msg = e instanceof Error ? e.message : String(e);
      setStato(`Errore: ${msg}`);
      void registraTempi({ erroreProva: msg, parte: nome }, log);
    });
    return () => {
      fermo = true;
      profNonInUso();
      useRoleplay.getState().esci();
    };
  }, [parte, livello, prima]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colori.carta }} contentContainerStyle={{ padding: spazi.l, paddingTop: insets.top + spazi.l, gap: spazi.s }}>
      <Text style={testo.sottotitolo}>Prova per livello: {parte}</Text>
      <Text style={testo.corpo}>{stato}</Text>
      {righe.map((r, i) => (
        <View key={i} style={{ borderBottomWidth: 1, borderBottomColor: colori.linea, paddingVertical: 4 }}>
          <Text style={testo.piccolo}>{r}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
