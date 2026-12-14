// Content check: every exercise has its instructions in Italian and valid answers, no duplicates,
// the hand-written Italian and English pass the automatic checks, the placement test is complete.
// Used by the test (__tests__/valida.test.ts) and by the `npm run valida` script, which prints the summary.

import { lessicoItaliano, problemaItaliano } from '../ai/italiano';
import { erroriDalleRegole } from '../ai/regole';
import { accettateCompleta, normalizza, verifica } from '../engine/check';
import { frasiInglesi, testiItaliani } from './frasi';
import { DOMANDE_INGRESSO } from './ingresso';
import { ASCOLTI, CACCIA, CORSI, LEZIONI, ORDINE_LIVELLI, PARLATI, SCHEDE, SCIOGLILINGUA, TRACCE, UNITA, consegna, schedaPerId, unitaPerId } from './index';
import type { Esercizio } from './tipi';

export type Problema = { dove: string; cosa: string };

const MIN_ESERCIZI_LEZIONE = 6;
const MIN_TIPI_LEZIONE = 3;
const MIN_DOMANDE_INGRESSO_PER_LIVELLO = 8;

/** The words of a sentence, without punctuation and capitals, in alphabetical order. */
const sacchetto = (frase: string) => normalizza(frase).split(' ').filter(Boolean).sort().join(' ');

/** What makes an exercise unique: two exercises with the same key are duplicates. */
function chiave(e: Esercizio): string {
  switch (e.tipo) {
    case 'scelta':
      return `scelta|${normalizza(e.domanda)}|${e.opzioni.map(normalizza).sort().join('/')}`;
    case 'completa':
      return `completa|${normalizza(e.frase)}|${e.risposte.map(normalizza).join('/')}`;
    case 'traduci':
      return `traduci|${normalizza(e.testo)}`;
    case 'riordina':
      return `riordina|${normalizza(e.soluzione)}`;
    case 'dettato':
      return `dettato|${normalizza(e.testo)}`;
    case 'ascolta':
      return `ascolta|${typeof e.audio === 'string' ? normalizza(e.audio) : e.audio.map((r) => normalizza(r.en)).join('/')}|${normalizza(e.domanda ?? '')}`;
    case 'leggi':
      return `leggi|${normalizza(e.testo)}`;
    case 'rispondi':
      return `rispondi|${normalizza(e.domanda)}`;
  }
}

/** The problems of a single exercise (missing answers or answers the check does not accept). */
export function problemiEsercizio(e: Esercizio): string[] {
  const p: string[] = [];
  if (consegna(e).trim().length < 4) p.push('manca la consegna in italiano');
  switch (e.tipo) {
    case 'scelta':
    case 'ascolta':
      if (e.opzioni.length < 2) p.push('meno di 2 opzioni');
      if (!(e.corretta >= 0 && e.corretta < e.opzioni.length)) p.push('la risposta giusta non è tra le opzioni');
      // Exact comparison: some questions are precisely about capital letters.
      if (new Set(e.opzioni.map((o) => o.trim())).size !== e.opzioni.length) p.push('due opzioni uguali');
      break;
    case 'completa': {
      if (e.frase.split('___').length !== 2) p.push('la frase deve avere un solo ___');
      if (e.risposte.length === 0) p.push('nessuna risposta');
      const accettate = accettateCompleta(e.frase, e.risposte);
      for (const r of e.risposte) if (!verifica(r, accettate).corretto) p.push(`la verifica non accetta "${r}"`);
      break;
    }
    case 'traduci':
      if (e.risposte.length === 0) p.push('nessuna risposta');
      if (/___/.test(e.testo)) p.push('il testo da tradurre ha ___');
      if (new Set(e.risposte.map(normalizza)).size !== e.risposte.length) p.push('due risposte uguali');
      break;
    case 'riordina': {
      const parole = e.soluzione.split(' ');
      if (parole.length < 3) p.push('meno di 3 parole da riordinare');
      for (const x of e.extra ?? []) if (parole.map(normalizza).includes(normalizza(x))) p.push(`la parola in più "${x}" è nella soluzione`);
      for (const a of e.alternative ?? []) if (sacchetto(a) !== sacchetto(e.soluzione)) p.push(`l'alternativa "${a}" non usa le stesse parole`);
      if (!e.traduzione) p.push('manca la traduzione');
      break;
    }
    case 'dettato':
      if (!e.testo.trim()) p.push('manca il testo');
      if (!e.traduzione) p.push('manca la traduzione');
      break;
    case 'leggi':
      if (!e.testo.trim()) p.push('manca il testo');
      break;
    case 'rispondi':
      if (e.risposte.length === 0) p.push('nessuna risposta');
      if (!e.esempio.trim()) p.push('manca la risposta d\'esempio');
      break;
  }
  return p;
}

export function validaContenuti(): Problema[] {
  const problemi: Problema[] = [];
  const segna = (dove: string, cosa: string) => problemi.push({ dove, cosa });

  // ── Unique ids ──
  const ids = [
    ...UNITA.map((u) => u.id),
    ...LEZIONI.map((l) => l.id),
    ...LEZIONI.flatMap((l) => l.esercizi.map((e) => e.id)),
    ...SCHEDE.map((s) => s.id),
    ...[...ASCOLTI, ...PARLATI].flatMap((s) => [s.id, ...s.esercizi.map((e) => e.id)]),
    ...TRACCE.map((t) => t.id),
    ...CACCIA.map((c) => c.id),
    ...SCIOGLILINGUA.map((s) => s.id),
    ...DOMANDE_INGRESSO.map((d) => d.id),
  ];
  const visti = new Set<string>();
  for (const id of ids) {
    if (visti.has(id)) segna(id, 'id usato due volte');
    visti.add(id);
  }

  // ── Course: units and lessons ──
  for (const c of CORSI) {
    if (c.unita.length === 0) segna(c.livello, 'livello senza unità');
    c.unita.forEach((u, i) => {
      if (u.numero !== i + 1) segna(u.id, `numero ${u.numero}, ma è l'unità ${i + 1} del livello`);
      if (u.lezioni.length < 2) segna(u.id, 'meno di 2 lezioni');
    });
  }
  for (const l of LEZIONI) {
    if (!schedaPerId(l.schedaId)) segna(l.id, `la scheda "${l.schedaId}" non esiste`);
    else if (schedaPerId(l.schedaId)!.livello !== l.corso.livello) segna(l.id, `la scheda "${l.schedaId}" è di un altro livello`);
    if (l.esercizi.length < MIN_ESERCIZI_LEZIONE) segna(l.id, `meno di ${MIN_ESERCIZI_LEZIONE} esercizi`);
    if (new Set(l.esercizi.map((e) => e.tipo)).size < MIN_TIPI_LEZIONE) segna(l.id, `meno di ${MIN_TIPI_LEZIONE} tipi di esercizio`);
  }

  // ── Exercises: valid answers and no duplicates ──
  const tuttiGliEsercizi = [...LEZIONI.flatMap((l) => l.esercizi), ...[...ASCOLTI, ...PARLATI].flatMap((s) => s.esercizi)];
  for (const e of tuttiGliEsercizi) for (const cosa of problemiEsercizio(e)) segna(e.id, cosa);
  const perChiave = new Map<string, string>();
  for (const e of tuttiGliEsercizi) {
    const k = chiave(e);
    const altro = perChiave.get(k);
    // Several questions on the same dialogue are fine: the key also contains the question.
    if (altro) segna(e.id, `doppione di ${altro}`);
    else perChiave.set(k, e.id);
  }
  for (const s of [...ASCOLTI, ...PARLATI, ...TRACCE]) {
    const u = unitaPerId(s.unitaId);
    if (!u) segna(s.id, `l'unità "${s.unitaId}" non esiste`);
    else if (u.corso.livello !== s.livello) segna(s.id, `è ${s.livello} ma l'unità ${s.unitaId} è ${u.corso.livello}`);
  }
  // Every course unit also has something to do in Practice.
  for (const u of UNITA) {
    if (!ASCOLTI.some((a) => a.unitaId === u.id)) segna(u.id, 'nessuna serie di Ascolto');
    if (!PARLATI.some((p) => p.unitaId === u.id)) segna(u.id, 'nessuna serie di Parlato');
    if (!TRACCE.some((t) => t.unitaId === u.id)) segna(u.id, 'nessuna traccia di Scrittura');
  }

  // ── Hand-written Italian and English ──
  const lessico = lessicoItaliano();
  for (const t of testiItaliani()) {
    const p = problemaItaliano(t, lessico);
    if (p) segna(`italiano: "${t}"`, p);
  }
  for (const f of frasiInglesi()) {
    for (const e of erroriDalleRegole(f)) segna(`inglese: "${f}"`, `le regole della correzione segnano un errore (${e.regola.id})`);
  }

  // ── Placement test ──
  for (const l of ORDINE_LIVELLI) {
    const n = DOMANDE_INGRESSO.filter((d) => d.livello === l).length;
    if (n < MIN_DOMANDE_INGRESSO_PER_LIVELLO) segna(`ingresso ${l}`, `${n} domande, ne servono almeno ${MIN_DOMANDE_INGRESSO_PER_LIVELLO}`);
  }
  const domande = new Set<string>();
  for (const d of DOMANDE_INGRESSO) {
    if (d.opzioni.length < 3) segna(d.id, 'meno di 3 opzioni');
    if (!(d.corretta >= 0 && d.corretta < d.opzioni.length)) segna(d.id, 'la risposta giusta non è tra le opzioni');
    if (new Set(d.opzioni.map(normalizza)).size !== d.opzioni.length) segna(d.id, 'due opzioni uguali');
    if (d.domanda.split('___').length > 2) segna(d.id, 'più di un ___');
    if (!d.argomento) segna(d.id, "manca l'argomento");
    const k = normalizza(d.domanda);
    if (domande.has(k)) segna(d.id, 'domanda ripetuta');
    domande.add(k);
  }

  return problemi;
}

/** How much content there is per level: units, lessons, exercises, grammar cards. */
export function riepilogo() {
  return ORDINE_LIVELLI.map((livello) => {
    const corso = CORSI.find((c) => c.livello === livello);
    const lezioni = LEZIONI.filter((l) => l.corso.livello === livello);
    return {
      livello,
      unita: corso?.unita.length ?? 0,
      lezioni: lezioni.length,
      esercizi: lezioni.reduce((n, l) => n + l.esercizi.length, 0),
      schede: SCHEDE.filter((s) => s.livello === livello).length,
      domandeIngresso: DOMANDE_INGRESSO.filter((d) => d.livello === livello).length,
      ascolti: ASCOLTI.filter((a) => a.livello === livello).length,
      parlati: PARLATI.filter((p) => p.livello === livello).length,
      tracce: TRACCE.filter((t) => t.livello === livello).length,
    };
  });
}
