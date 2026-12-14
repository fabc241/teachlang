import { MICROFONO, campione, livello, nuovoAscolto, type Ascolto, type Fine } from '../src/ai/microfono-logica';
import { SOGLIA_GIUSTO, paroleNormali, valutaRisposta } from '../src/ai/scoring';
import { ASCOLTI, PARLATI, consegna } from '../src/content';
import type { Esercizio, LeggiAdAltaVoce, RispondiAVoce } from '../src/content/tipi';
import { conMicrofono, pezziEsercizio } from '../src/engine/audio';
import { nuovaSessione, primoColpo, riprovaSubito, rispondi } from '../src/engine/sessione';
import { rispostaPronta, soluzione, valuta } from '../src/engine/valuta';
import { PROGRESSI_INIZIALI, registraParlato } from '../src/progress/logica';

const esercizi = PARLATI.flatMap((p) => p.esercizi);
const leggi = esercizi.filter((e): e is LeggiAdAltaVoce & { id: string } => e.tipo === 'leggi');
const domande = esercizi.filter((e): e is RispondiAVoce & { id: string } => e.tipo === 'rispondi');

describe('contenuti del Parlato', () => {
  it('ci sono serie per le unità del corso, con frasi da leggere e domande', () => {
    expect(PARLATI.length).toBeGreaterThanOrEqual(4);
    for (const p of PARLATI) {
      expect(p.esercizi.some((e) => e.tipo === 'leggi')).toBe(true);
      expect(p.esercizi.some((e) => e.tipo === 'rispondi')).toBe(true);
      expect(p.esercizi.every(conMicrofono)).toBe(true);
    }
  });

  it('id unici, anche rispetto all\'ascolto', () => {
    const ids = [...PARLATI.map((p) => p.id), ...esercizi.map((e) => e.id), ...ASCOLTI.map((a) => a.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('ogni frase da leggere ha la traduzione, niente segnaposto né parentesi', () => {
    for (const e of leggi) {
      expect(e.traduzione.trim()).not.toBe('');
      expect(e.testo).not.toMatch(/[*#()/_]/);
      expect(paroleNormali(e.testo).length).toBeGreaterThan(0);
    }
  });

  it('ogni domanda ha traduzione e suggerimento in italiano, e accetta il suo esempio', () => {
    for (const e of domande) {
      expect(e.traduzione.trim()).not.toBe('');
      expect(e.suggerimento.trim()).not.toBe('');
      expect(e.esempio).not.toMatch(/[*#]/);
      const p = valutaRisposta(e.risposte, { testo: e.esempio });
      expect([e.id, p.punteggio]).toEqual([e.id, 100]);
    }
  });

  it('le risposte accettate usano * e # solo come parola a sé', () => {
    for (const e of domande)
      for (const r of e.risposte) {
        for (const parola of r.split(' ')) if (/[*#]/.test(parola)) expect(parola.replace(/[.,!?]+$/, '')).toMatch(/^[*#]$/);
      }
  });

  it('una risposta fuori tema non passa', () => {
    for (const e of domande) {
      const p = valutaRisposta(e.risposte, { testo: 'I like pizza very much.' });
      expect([e.id, p.punteggio >= SOGLIA_GIUSTO]).toEqual([e.id, false]);
    }
  });

  it('ogni esercizio ha una consegna e qualcosa da far leggere alla voce', () => {
    for (const e of esercizi) {
      expect(consegna(e)).toMatch(/voce/);
      expect(pezziEsercizio(e).length).toBeGreaterThan(0);
    }
  });
});

describe('verifica degli esercizi di parlato', () => {
  const frase: Esercizio = { id: 'x', tipo: 'leggi', testo: 'How old are you?', traduzione: 'Quanti anni hai?' };
  const domanda: Esercizio = {
    id: 'y',
    tipo: 'rispondi',
    domanda: "What's your name?",
    traduzione: 'Come ti chiami?',
    suggerimento: "Di' come ti chiami.",
    risposte: ['My name is *.', "I'm *."],
    esempio: 'My name is Anna.',
  };

  it('leggi: giusto sopra la soglia, con il dettaglio delle parole', () => {
    const giusta = valuta(frase, { parlato: { testo: 'How old are you?' } });
    expect(giusta).toMatchObject({ corretto: true, atteso: 'How old are you?' });
    expect(giusta.parlato?.punteggio).toBe(100);
    const meta = valuta(frase, { parlato: { testo: 'How are you?' } });
    expect(meta.corretto).toBe(false);
    expect(meta.parlato?.parole[1]).toMatchObject({ testo: 'old', stato: 'mancante' });
  });

  it('rispondi: giusta mostra quello che ha detto lo studente, sbagliata l\'esempio', () => {
    expect(valuta(domanda, { parlato: { testo: 'My name is Sarah.' } })).toMatchObject({ corretto: true, atteso: 'My name is Sarah.' });
    expect(valuta(domanda, { parlato: { testo: 'Yes, please.' } })).toMatchObject({ corretto: false, atteso: 'My name is Anna.' });
  });

  it('la soluzione da mostrare', () => {
    expect(soluzione(frase)).toBe('How old are you?');
    expect(soluzione(domanda)).toBe('My name is Anna.');
  });

  it('una registrazione vuota non è una risposta', () => {
    expect(rispostaPronta({ parlato: { testo: '  ' } })).toBe(false);
    expect(rispostaPronta({ parlato: { testo: 'Hi' } })).toBe(true);
  });
});

describe('riprova subito (parlato)', () => {
  it('conta l\'errore ma lascia l\'esercizio in cima alla coda', () => {
    let s = nuovaSessione(3);
    s = riprovaSubito(s);
    expect(s.coda).toEqual([0, 1, 2]);
    expect(s.errori).toBe(1);
    expect(s.sbagliati).toEqual([0]);
    s = riprovaSubito(s);
    expect(s.sbagliati).toEqual([0]);
    s = rispondi(s, true);
    expect(s.coda).toEqual([1, 2]);
    s = rispondi(rispondi(s, true), true);
    expect(primoColpo(s)).toBe(2);
  });
});

describe('progressi del parlato', () => {
  it('una serie finita dà punti come una lezione', () => {
    const { progressi, xp } = registraParlato(PROGRESSI_INIZIALI, { lezioneId: 'a1-par-1', primoColpo: 9, totale: 9, errori: 0 }, '2026-12-10');
    expect(xp).toBe(15);
    expect(progressi.parlati['a1-par-1']).toMatchObject({ migliorPunteggio: 100, volte: 1 });
    expect(progressi.ascolti).toEqual({});
  });
});

describe('fine automatica della registrazione', () => {
  /** Simulates the microphone volume every 100 ms; returns when and why it stops. */
  function registra(volume: (t: number) => number): { t: number; fine: Fine } {
    let a: Ascolto = nuovoAscolto(0);
    for (let t = 0; t <= 20_000; t += 100) {
      const r = campione(a, t, volume(t));
      a = r.a;
      if (r.fine) return { t, fine: r.fine };
    }
    throw new Error('non si è fermata');
  }

  it('si ferma 2 secondi dopo la fine della frase', () => {
    const r = registra((t) => (t > 600 && t < 2600 ? -20 : -58));
    expect(r.fine).toBe('silenzio');
    expect(r.t).toBeGreaterThanOrEqual(2500 + MICROFONO.silenzioFinaleMs);
    expect(r.t).toBeLessThanOrEqual(2700 + MICROFONO.silenzioFinaleMs);
  });

  it('una pausa breve a metà frase non la ferma', () => {
    const r = registra((t) => ((t > 500 && t < 2000) || (t > 3200 && t < 4500) ? -22 : -58));
    expect(r.fine).toBe('silenzio');
    expect(r.t).toBeGreaterThan(4500);
  });

  it('in una stanza rumorosa conta solo la voce sopra il rumore', () => {
    const r = registra((t) => (t > 1000 && t < 3000 ? -12 : -32));
    expect(r.fine).toBe('silenzio');
    expect(r.t).toBeGreaterThan(3000);
  });

  it('senza voce si ferma dopo 8 secondi; parlando sempre, dopo 15', () => {
    expect(registra(() => -58)).toEqual({ t: MICROFONO.senzaVoceMs, fine: 'nessuna-voce' });
    expect(registra(() => -15)).toEqual({ t: MICROFONO.massimoMs, fine: 'massimo' });
  });

  it('il volume per le barre va da 0 a 1', () => {
    expect(livello(undefined)).toBe(0);
    expect(livello(-160)).toBe(0);
    expect(livello(0)).toBe(1);
    expect(livello(-30)).toBeGreaterThan(0.4);
  });
});
