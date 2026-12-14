// Text correction and new exercises, with the model on the phone (Phase 5).
// Only the flow of calls lives here: prompts, checks and exercise building are in scrittura.ts
// and eserciziIA.ts (tested on the Mac with tools/eval). Every JSON answer gets a second attempt;
// if the model is no use, the correction uses the rules only and the exercises come from the course.

import { SCHEDE } from '../content/index';
import type { Esercizio, Livello, Traccia, Unita } from '../content/tipi';
import { normalizza } from '../engine/check';
import { mescola } from '../engine/sessione';
import {
  QUANTI_ESERCIZI,
  PROMPT_ALTERNATIVE,
  PROMPT_FRASI,
  PROMPT_RITRADUZIONE,
  alternativeBuone,
  costruisciEsercizi,
  eserciziDiRiserva,
  frasiGia,
  leggiAlternative,
  leggiFrasi,
  leggiRitraduzione,
  messaggioAlternative,
  messaggioFrasi,
  messaggioRitraduzione,
  motivoScarto,
  paroleDaUsare,
  ritraduzioneTorna,
  schedeUnita,
  schemaAlternative,
  schemaFrasi,
  schemaRitraduzione,
  tipiPer,
  vocabolario,
  type EsercizioIA,
  type Frase,
  type TipoIA,
} from './eserciziIA';
import { caricaModelloIA, chiediJson, type OpzioniJson } from './qvac';
import {
  SCHEMA_CORREZIONE,
  controllaCorrezione,
  daSpiegare,
  leggiCorrezione,
  leggiSpiegazioni,
  messaggioCorrezione,
  messaggioSpiegazioni,
  promptCorrezione,
  promptSpiegazioni,
  schemaSpiegazioni,
  testoCorrettoParziale,
  type Correzione,
} from './scrittura';

/** A long operation that can be stopped (when leaving the screen). */
export type Operazione<T> = { fatto: Promise<T>; annulla: () => void };

class Annullato extends Error {}

/** Asks the model for JSON and reads it with `leggi`; a second attempt if it is invalid. */
function chiediConRiprova<T>(
  stato: { annullato: boolean; ferma?: () => void },
  sistema: string,
  messaggio: string,
  schema: object,
  leggi: (grezza: string) => T,
  opzioni?: OpzioniJson,
  onTesto?: (grezza: string) => void,
): Promise<{ valore: T | null; ms: number }> {
  return (async () => {
    let ms = 0;
    for (let tentativo = 1; tentativo <= 2; tentativo++) {
      if (stato.annullato) throw new Annullato();
      const op = chiediJson(sistema, messaggio, schema, opzioni, onTesto);
      stato.ferma = op.annulla;
      const r = await op.fatto;
      ms += r.ms;
      try {
        return { valore: leggi(r.grezza), ms };
      } catch {
        // Invalid JSON (should not happen with the schema): retry once.
      }
    }
    return { valore: null, ms };
  })();
}

/** Milliseconds: model answer, explanations (second pass) and everything, loading included. */
export type Tempi = { correzione: number; spiegazioni: number; totale: number };

/**
 * Corrects the student's text. `onParziale` receives the corrected text as the model writes it.
 * If the model does not answer properly, the correction uses the rules only (Correzione.soloRegole).
 */
export function correggiTesto(
  testo: string,
  livello: Livello,
  traccia: Pick<Traccia, 'titolo' | 'consegna'> | undefined,
  onParziale: (parziale: string) => void,
): Operazione<{ correzione: Correzione; tempi: Tempi }> {
  const stato: { annullato: boolean; ferma?: () => void } = { annullato: false };
  const fatto = (async () => {
    const inizio = Date.now();
    await caricaModelloIA();
    const r = await chiediConRiprova(
      stato,
      promptCorrezione(livello),
      messaggioCorrezione(testo, traccia),
      SCHEMA_CORREZIONE,
      leggiCorrezione,
      { temperatura: 0, predict: 500 },
      (g) => onParziale(testoCorrettoParziale(g)),
    );
    const correzione = controllaCorrezione(testo, r.valore, SCHEDE, livello);
    // Second pass: a short explanation for the corrections no rule knows.
    const senza = daSpiegare(correzione);
    let msSpiegazioni = 0;
    if (senza.length) {
      const s = await chiediConRiprova(
        stato,
        promptSpiegazioni(livello),
        messaggioSpiegazioni(testo, senza),
        schemaSpiegazioni(senza.length),
        (g) => leggiSpiegazioni(g, senza.length),
        { temperatura: 0, predict: 400 },
      );
      msSpiegazioni = s.ms;
      senza.forEach((e, i) => (e.spiegazione = s.valore?.[i] ?? ''));
    }
    return { correzione, tempi: { correzione: r.ms, spiegazioni: msSpiegazioni, totale: Date.now() - inizio } };
  })();
  return {
    fatto,
    annulla: () => {
      stato.annullato = true;
      stato.ferma?.();
    },
  };
}

export type Avanzamento = { fase: 'frasi' | 'controllo'; fatte: number; totale: number };
export type EserciziGenerati = {
  /** The new ones (EsercizioIA) first, then those taken from the course. */
  esercizi: (Esercizio | EsercizioIA)[];
  /** How many exercises come from the course because the model's sentences were not enough. */
  dalCorso: number;
  ms: number;
  /** Sentences written by the model and discarded by the checks (for the log). */
  scartate: { en: string; it: string; motivo: string }[];
};

const FRASI_PER_SCHEDA = 4;

/**
 * In "translate" exercises made by the model, also accept other correct translations (synonyms).
 * If the model does not answer, they stay as they are (only the original sentence). Returns the ms spent.
 */
async function aggiungiAlternative(stato: { annullato: boolean; ferma?: () => void }, esercizi: EsercizioIA[]): Promise<number> {
  const traduci = esercizi.filter((e): e is EsercizioIA & { tipo: 'traduci' } => e.tipo === 'traduci');
  if (!traduci.length) return 0;
  const frasi = traduci.map((e) => e.origine);
  const r = await chiediConRiprova(stato, PROMPT_ALTERNATIVE, messaggioAlternative(frasi), schemaAlternative(frasi.length), (g) => leggiAlternative(g, frasi.length), {
    temperatura: 0.3,
    // Two short sentences per exercise: little is needed, and the student is waiting.
    predict: 20 + 40 * frasi.length,
  });
  traduci.forEach((e, k) => {
    const altre = alternativeBuone(e.origine.en, r.valore?.[k] ?? []);
    if (altre.length) e.risposte = [e.origine.en, ...altre];
  });
  return r.ms;
}

/**
 * New exercises on the unit: the model writes simple sentences, the app checks them (rules, known words,
 * Italian, back-translation) and builds the exercises. If there are not enough, it fills up with course ones.
 */
export function generaEsercizi(
  unita: Unita,
  livello: Livello,
  tipo: TipoIA,
  onAvanzamento: (a: Avanzamento) => void,
): Operazione<EserciziGenerati> {
  const stato: { annullato: boolean; ferma?: () => void } = { annullato: false };
  const fatto = (async (): Promise<EserciziGenerati> => {
    await caricaModelloIA();
    const voc = vocabolario(livello);
    const gia = frasiGia(livello);
    const schede = mescola(schedeUnita(unita, SCHEDE));
    const tipi = tipiPer(tipo, QUANTI_ESERCIZI);
    const buone: Frase[] = [];
    const scartate: EserciziGenerati['scartate'] = [];
    let ms = 0;
    const totale = Math.min(4, schede.length);
    let fatte = 0;
    // Two grammar cards per round; a second round (two more cards) if there are not enough exercises.
    for (let giro = 0; giro < 2; giro++) {
      const diQuestoGiro = schede.slice(giro * 2, giro * 2 + 2);
      if (!diQuestoGiro.length) break;
      for (const scheda of diQuestoGiro) {
        onAvanzamento({ fase: 'frasi', fatte, totale });
        const r = await chiediConRiprova(
          stato,
          PROMPT_FRASI,
          messaggioFrasi(scheda, livello, paroleDaUsare([scheda]), FRASI_PER_SCHEDA),
          schemaFrasi(FRASI_PER_SCHEDA),
          leggiFrasi,
          { temperatura: 0.7, predict: 600 },
        );
        ms += r.ms;
        const passano: Frase[] = [];
        for (const f of r.valore ?? []) {
          const motivo = motivoScarto(f, voc, gia);
          if (motivo) scartate.push({ ...f, motivo });
          else {
            gia.add(normalizza(f.en));
            passano.push({ ...f, schedaId: scheda.id });
          }
        }
        if (passano.length) {
          onAvanzamento({ fase: 'controllo', fatte, totale });
          const rit = await chiediConRiprova(
            stato,
            PROMPT_RITRADUZIONE,
            messaggioRitraduzione(passano),
            schemaRitraduzione(passano.length),
            (g) => leggiRitraduzione(g, passano.length),
            { temperatura: 0, predict: 400 },
          );
          ms += rit.ms;
          passano.forEach((f, k) => {
            const ritradotta = rit.valore?.[k];
            if (ritradotta && ritraduzioneTorna(f.en, ritradotta)) buone.push(f);
            else scartate.push({ en: f.en, it: f.it, motivo: `la ritraduzione non torna (${ritradotta ?? '—'})` });
          });
        }
        fatte++;
      }
      const { esercizi, mancano } = costruisciEsercizi(buone, tipi);
      if (!mancano.length || giro === 1 || schede.length <= 2) {
        ms += await aggiungiAlternative(stato, esercizi);
        const riserva = eserciziDiRiserva(unita, mancano);
        return { esercizi: [...esercizi, ...riserva], dalCorso: riserva.length, ms, scartate };
      }
    }
    const riserva = eserciziDiRiserva(unita, tipi);
    return { esercizi: riserva, dalCorso: riserva.length, ms, scartate };
  })();
  return {
    fatto,
    annulla: () => {
      stato.annullato = true;
      stato.ferma?.();
    },
  };
}

export const eAnnullato = (e: unknown) => e instanceof Annullato || (e instanceof Error && e.message === 'annullato');
