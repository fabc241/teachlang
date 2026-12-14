import { CACCIA, LEZIONI, SCIOGLILINGUA, VOCABOLARIO, schedaPerId } from '../src/content';
import { frasiInglesi } from '../src/content/frasi';
import { erroriDalleRegole } from '../src/ai/regole';
import { valutaParlato } from '../src/ai/scoring';
import {
  COPPIE_MEMORY,
  MAX_ERRORI,
  adattaImpiccato,
  copriMemory,
  fraseCorretta,
  frasiLampo,
  giraMemory,
  giroAscolto,
  giroCaccia,
  giroScioglilingua,
  lampoGiusta,
  memoryFinito,
  nuovoMemory,
  paroleDisponibili,
  pezziCaccia,
  punteggioAscolto,
  punteggioCaccia,
  punteggioImpiccato,
  punteggioLampo,
  punteggioMemory,
  puntiAscolto,
  sceltaParole,
  statoImpiccato,
  tessereLampo,
  unitaRaggiunte,
} from '../src/giochi/logica';

/** Repeatable pseudo-random numbers. */
function casuale(seme = 1) {
  let s = seme;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const tutteFatte = Object.fromEntries(LEZIONI.map((l) => [l.id, true]));
const tuttiSuperati = Object.fromEntries(LEZIONI.map((l) => [l.unita.id, { superato: true }]));

describe('contenuti dei giochi', () => {
  // The words that appear in the course's correct sentences (and in the words of the grammar cards).
  const paroleCorso = new Set(frasiInglesi().flatMap((f) => f.toLowerCase().match(/[a-z]+/g) ?? []));

  it.each(VOCABOLARIO.map((v) => [v.en, v] as const))('la parola "%s" è già nel corso', (_en, v) => {
    expect(paroleCorso.has(v.en.toLowerCase())).toBe(true);
    expect(v.it.length).toBeLessThanOrEqual(20);
    expect(LEZIONI.some((l) => l.unita.id === v.unitaId)).toBe(true);
  });

  it('nessuna parola doppia', () => {
    const en = VOCABOLARIO.map((v) => v.en.toLowerCase());
    expect(new Set(en).size).toBe(en.length);
  });

  it('ogni unità ha abbastanza parole per tutti i giochi', () => {
    for (const unita of new Set(VOCABOLARIO.map((v) => v.unitaId))) {
      const parole = VOCABOLARIO.filter((v) => v.unitaId === unita);
      expect(sceltaParole(parole, COPPIE_MEMORY).length).toBe(COPPIE_MEMORY);
      expect(parole.filter(adattaImpiccato).length).toBeGreaterThanOrEqual(10);
    }
  });

  it.each(CACCIA.map((e) => [e.id, e] as const))('Caccia all\'errore %s: un solo errore, e la frase giusta è giusta', (_id, e) => {
    expect(pezziCaccia(e).filter((p) => p.errore)).toHaveLength(1);
    expect(pezziCaccia(e).filter((p) => p.vale)).toHaveLength(e.ancheGiusta ? 2 : 1);
    expect(e.sbagliata).not.toBe(e.corretta);
    const giusta = fraseCorretta(e);
    expect(giusta).not.toBe(e.frase);
    // The correction rules find no errors in the correct sentence.
    expect(erroriDalleRegole(giusta)).toEqual([]);
    if (e.schedaId) expect(schedaPerId(e.schedaId)).toBeDefined();
    expect(e.spiegazione.length).toBeGreaterThan(10);
  });

  it('le regole della correzione riconoscono la maggior parte degli errori A1 della Caccia', () => {
    // The rules (Phase 5) cover the most common A1 errors; the A2 ones are found by the Prof during correction.
    const a1 = CACCIA.filter((e) => e.unitaId.startsWith('a1-'));
    const trovati = a1.filter((e) => erroriDalleRegole(e.frase).length > 0);
    expect(trovati.length / a1.length).toBeGreaterThanOrEqual(0.5);
  });

  it('le regole della correzione riconoscono tutti gli errori C1 della Caccia', () => {
    // Measured on 2026-12-12: on its own the Prof found 13 out of 20 and explained half of the corrections badly.
    const frasi = CACCIA.filter((e) => e.unitaId.startsWith('c1-'));
    expect(frasi.filter((e) => erroriDalleRegole(e.frase).length === 0).map((e) => e.frase)).toEqual([]);
  });

  it('le regole della correzione riconoscono tutti gli errori C2 della Caccia', () => {
    const frasi = CACCIA.filter((e) => e.unitaId.startsWith('c2-'));
    expect(frasi.filter((e) => erroriDalleRegole(e.frase).length === 0).map((e) => e.frase)).toEqual([]);
  });

  it('le regole della correzione riconoscono la maggior parte degli errori B1 e B2 della Caccia', () => {
    // Typical B1 and B2 errors that are safe to turn into rules; the others (already/yet, parents/relatives…) are found by the Prof.
    for (const livello of ['b1-', 'b2-']) {
      const frasi = CACCIA.filter((e) => e.unitaId.startsWith(livello));
      const trovati = frasi.filter((e) => erroriDalleRegole(e.frase).length > 0);
      expect(trovati.length / frasi.length).toBeGreaterThanOrEqual(0.8);
    }
  });

  it.each(SCIOGLILINGUA.map((s) => [s.id, s] as const))('lo scioglilingua %s, detto bene, vale 100', (_id, s) => {
    expect(valutaParlato(s.en, { testo: s.en }).punteggio).toBe(100);
    expect(s.consiglio.length).toBeGreaterThan(20);
  });

  it('id unici', () => {
    const ids = [...CACCIA.map((e) => e.id), ...SCIOGLILINGUA.map((s) => s.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('parole del livello', () => {
  it('all\'inizio si gioca con l\'unità 1', () => {
    expect(unitaRaggiunte({ lezioni: {}, livello: 'A1' })).toEqual(['a1-u1']);
    expect(new Set(paroleDisponibili({ lezioni: {}, livello: 'A1' }).map((v) => v.unitaId))).toEqual(new Set(['a1-u1']));
  });
  it('superato il test dell\'unità 1 arrivano le parole dell\'unità 2', () => {
    const u1 = Object.fromEntries(LEZIONI.filter((l) => l.unita.id === 'a1-u1').map((l) => [l.id, true]));
    expect(unitaRaggiunte({ lezioni: u1, livello: 'A1' })).toEqual(['a1-u1']);
    expect(unitaRaggiunte({ lezioni: u1, testUnita: { 'a1-u1': { superato: true } }, livello: 'A1' })).toEqual(['a1-u1', 'a1-u2']);
  });
  it('le unità di un livello più alto arrivano solo con quel livello', () => {
    const testUnita = { 'a1-u1': { superato: true }, 'a1-u2': { superato: true } };
    expect(unitaRaggiunte({ lezioni: {}, testUnita, livello: 'A1' })).toEqual(['a1-u1', 'a1-u2']);
    expect(unitaRaggiunte({ lezioni: {}, testUnita, livello: 'A2' })).toEqual(['a1-u1', 'a1-u2', 'a2-u1']);
  });
  it('le traduzioni scelte sono tutte diverse (mai "casa" e "casa (la propria)")', () => {
    for (let seme = 1; seme < 50; seme++) {
      const scelte = sceltaParole(VOCABOLARIO, 6, casuale(seme)).map((v) => v.it.replace(/\s*\(.*\)$/, ''));
      expect(new Set(scelte).size).toBe(6);
    }
  });
});

describe('Memory', () => {
  it('12 carte, 6 coppie inglese–italiano', () => {
    const s = nuovoMemory(VOCABOLARIO, casuale());
    expect(s.carte).toHaveLength(12);
    for (let c = 0; c < COPPIE_MEMORY; c++) expect(s.carte.filter((x) => x.coppia === c).map((x) => x.lato).sort()).toEqual(['en', 'it']);
  });

  it('una coppia giusta resta scoperta, una sbagliata si copre', () => {
    let s = nuovoMemory(VOCABOLARIO, casuale(3));
    const [a, b] = s.carte.filter((c) => c.coppia === 0);
    const altra = s.carte.find((c) => c.coppia === 1)!;
    s = giraMemory(giraMemory(s, a.id), altra.id);
    expect(s.girate).toHaveLength(2);
    expect(s.mosse).toBe(1);
    expect(giraMemory(s, b.id)).toBe(s); // with two cards turned over, a third cannot be turned
    s = copriMemory(s);
    s = giraMemory(giraMemory(s, a.id), b.id);
    expect(s.trovate).toEqual([0]);
    expect(s.girate).toEqual([]);
    expect(giraMemory(s, a.id)).toBe(s); // a matched card does not flip back
  });

  it('si finisce trovando tutte le coppie; punteggio dalle mosse', () => {
    let s = nuovoMemory(VOCABOLARIO, casuale(7));
    for (let c = 0; c < COPPIE_MEMORY; c++) {
      const [a, b] = s.carte.filter((x) => x.coppia === c);
      s = giraMemory(giraMemory(s, a.id), b.id);
    }
    expect(memoryFinito(s)).toBe(true);
    expect(s.mosse).toBe(6);
    expect(punteggioMemory(6)).toBe(100);
    expect(punteggioMemory(8)).toBe(100);
    expect(punteggioMemory(11)).toBe(70);
    expect(punteggioMemory(40)).toBe(10);
  });
});

describe('Impiccato', () => {
  it('mostra le lettere trovate e conta gli errori', () => {
    const s = statoImpiccato('Italy', ['i', 'a', 'z']);
    expect(s.lettere).toEqual(['I', null, 'a', null, null]);
    expect(s.errori).toEqual(['z']);
    expect(s.vinta).toBe(false);
  });
  it('vinta con tutte le lettere, persa al sesto errore', () => {
    expect(statoImpiccato('egg', ['e', 'g']).vinta).toBe(true);
    const persa = statoImpiccato('egg', 'abcdfh'.split(''));
    expect(persa.errori).toHaveLength(MAX_ERRORI);
    expect(persa.persa).toBe(true);
  });
  it('solo parole semplici', () => {
    expect(adattaImpiccato({ en: 'hello', it: '', unitaId: '' })).toBe(true);
    expect(adattaImpiccato({ en: 'see you', it: '', unitaId: '' })).toBe(false);
    expect(adattaImpiccato({ en: 'hi', it: '', unitaId: '' })).toBe(false);
  });
  it('punteggio', () => {
    expect(punteggioImpiccato([{ vinta: true, errori: 0 }, { vinta: true, errori: 0 }, { vinta: true, errori: 0 }])).toBe(100);
    expect(punteggioImpiccato([{ vinta: true, errori: 2 }, { vinta: false, errori: 6 }, { vinta: true, errori: 0 }])).toBe(60);
  });
});

describe('Frase lampo', () => {
  const frasi = frasiLampo({ lezioni: tutteFatte, testUnita: tuttiSuperati, livello: 'A1' });
  it('ci sono abbastanza frasi, tutte da 3 a 8 parole', () => {
    expect(frasi.length).toBeGreaterThanOrEqual(30);
    for (const f of frasi) {
      expect(f.en.split(' ').length).toBeGreaterThanOrEqual(3);
      expect(f.en.split(' ').length).toBeLessThanOrEqual(8);
      expect(f.it.length).toBeGreaterThan(0);
    }
  });
  it('all\'inizio solo le frasi dell\'unità 1', () => {
    expect(frasiLampo({ lezioni: {}, livello: 'A1' }).length).toBeGreaterThanOrEqual(12);
    expect(frasiLampo({ lezioni: {}, livello: 'A1' }).length).toBeLessThan(frasi.length);
  });
  it('le tessere non sono mai già in ordine, e rimesse in ordine sono giuste', () => {
    for (const f of frasi) {
      const t = tessereLampo(f, casuale(f.en.length));
      expect(t.map((x) => x.parola).join(' ')).not.toBe(f.en);
      expect(lampoGiusta(f, [...t].sort((a, b) => a.id - b.id).map((x) => x.parola))).toBe(true);
      expect(lampoGiusta(f, t.map((x) => x.parola))).toBe(false);
    }
  });
  it('vale anche un ordine alternativo accettato', () => {
    expect(lampoGiusta({ en: "Thanks, I'm fine.", it: '', alternative: ["I'm fine, thanks."] }, ["I'm", 'fine,', 'thanks.'])).toBe(true);
  });
  it('5 frasi = 100', () => {
    expect(punteggioLampo(0)).toBe(0);
    expect(punteggioLampo(3)).toBe(60);
    expect(punteggioLampo(7)).toBe(100);
  });
});

describe('Ascolto veloce', () => {
  it('8 parole, 4 traduzioni diverse, quella giusta c\'è', () => {
    const giro = giroAscolto(VOCABOLARIO, 8, casuale(5));
    expect(giro).toHaveLength(8);
    expect(new Set(giro.map((d) => d.parola.en)).size).toBe(8);
    for (const d of giro) {
      expect(d.opzioni).toHaveLength(4);
      expect(new Set(d.opzioni).size).toBe(4);
      expect(d.opzioni[d.corretta]).toBe(d.parola.it);
    }
  });
  it('più veloce = più punti', () => {
    expect(puntiAscolto(false, 500)).toBe(0);
    expect(puntiAscolto(true, 1500)).toBe(10);
    expect(puntiAscolto(true, 2500)).toBe(9);
    expect(puntiAscolto(true, 4500)).toBe(7);
    expect(puntiAscolto(true, 30000)).toBe(5);
    expect(punteggioAscolto(80, 8)).toBe(100);
  });
});

describe('Caccia all\'errore', () => {
  it('la frase giusta tiene la punteggiatura', () => {
    const e = CACCIA.find((x) => x.sbagliata === 'Italy')!;
    expect(fraseCorretta(e)).toBe("I'm from Rome. I'm Italian.");
  });
  it('in "We is in London" vale anche toccare "We" (He is in London)', () => {
    const e = CACCIA.find((x) => x.frase === 'We is in London.')!;
    expect(pezziCaccia(e).map((p) => p.vale)).toEqual([true, true, false, false]);
  });
  it('8 frasi delle unità raggiunte', () => {
    const giro = giroCaccia({ lezioni: {}, livello: 'A1' }, 8, casuale(2));
    expect(giro).toHaveLength(8);
    expect(giro.every((e) => e.unitaId === 'a1-u1')).toBe(true);
    expect(punteggioCaccia(6, 8)).toBe(75);
  });
});

describe('Scioglilingua', () => {
  it('3 scioglilingua diversi a partita', () => {
    const giro = giroScioglilingua('A1', 3, casuale(4));
    expect(giro).toHaveLength(3);
    expect(new Set(giro.map((s) => s.id)).size).toBe(3);
  });
});
