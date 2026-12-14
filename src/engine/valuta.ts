import { SOGLIA_GIUSTO, fraseValutata, valutaParlato, valutaRisposta, type Sentito } from '../ai/scoring';
import type { Esercizio } from '../content/tipi';
import { accettateCompleta, verifica, type Esito } from './check';

/** `parlato`: what Whisper heard (speaking exercises). */
export type Risposta = { indice: number } | { testo: string } | { parole: string[] } | { parlato: Sentito };

/** Correct reference to show for each exercise type. */
export function soluzione(e: Esercizio): string {
  switch (e.tipo) {
    case 'scelta':
      return e.opzioni[e.corretta];
    case 'completa':
      return e.frase.replace('___', e.risposte[0]);
    case 'traduci':
      return e.risposte[0];
    case 'riordina':
      return e.soluzione;
    case 'dettato':
      return e.testo;
    case 'ascolta':
      return e.opzioni[e.corretta];
    case 'leggi':
      return e.testo;
    case 'rispondi':
      return e.esempio;
  }
}

export function valuta(e: Esercizio, r: Risposta): Esito {
  switch (e.tipo) {
    case 'scelta':
    case 'ascolta': {
      const ok = 'indice' in r && r.indice === e.corretta;
      return { corretto: ok, quasi: false, atteso: soluzione(e) };
    }
    case 'completa': {
      const accettate = accettateCompleta(e.frase, e.risposte);
      const esito = verifica('testo' in r ? r.testo : '', accettate, false);
      // We always show the whole sentence, with the answer the student got (almost) right.
      const i = Math.max(0, accettate.indexOf(esito.atteso)) % e.risposte.length;
      return { ...esito, atteso: e.frase.replace('___', e.risposte[i]) };
    }
    case 'traduci':
      return verifica('testo' in r ? r.testo : '', e.risposte);
    case 'riordina': {
      const testo = 'parole' in r ? r.parole.join(' ') : '';
      const esito = verifica(testo, [e.soluzione, ...(e.alternative ?? [])]);
      return { ...esito, quasi: false, corretto: esito.corretto && !esito.quasi };
    }
    case 'dettato':
      // Like translations: words count, not capitals and punctuation; a typo
      // in a long word is "almost right".
      return verifica('testo' in r ? r.testo : '', [e.testo, ...(e.alternative ?? [])]);
    case 'leggi': {
      const p = valutaParlato(e.testo, 'parlato' in r ? r.parlato : { testo: '' });
      return { corretto: p.punteggio >= SOGLIA_GIUSTO, quasi: false, atteso: e.testo, parlato: p };
    }
    case 'rispondi': {
      const p = valutaRisposta(e.risposte, 'parlato' in r ? r.parlato : { testo: '' });
      const corretto = p.punteggio >= SOGLIA_GIUSTO;
      // Right: the answer as the student said it ("My name is Sarah."); wrong: the example.
      return { corretto, quasi: false, atteso: corretto ? fraseValutata(p) : e.esempio, parlato: p };
    }
  }
}

export function rispostaPronta(r: Risposta | null): boolean {
  if (!r) return false;
  if ('indice' in r) return r.indice >= 0;
  if ('testo' in r) return r.testo.trim().length > 0;
  if ('parlato' in r) return r.parlato.testo.trim().length > 0;
  return r.parole.length > 0;
}
