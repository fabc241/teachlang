import { LEZIONI, SCHEDE, consegna, schedaPerId } from '../src/content';
import { accettateCompleta, normalizza, verifica } from '../src/engine/check';

// Automatic checks on the Course content: every exercise must be solvable
// and have its instructions in Italian.

const tutti = LEZIONI.flatMap((l) => l.esercizi.map((e) => ({ lezione: l.id, e })));

describe('contenuti del Corso', () => {
  it('ogni lezione ha una scheda esistente e almeno 6 esercizi', () => {
    for (const l of LEZIONI) {
      expect(schedaPerId(l.schedaId)).toBeDefined();
      expect(l.esercizi.length).toBeGreaterThanOrEqual(6);
    }
  });

  it('ogni lezione usa almeno 3 tipi di esercizio diversi', () => {
    for (const l of LEZIONI) expect(new Set(l.esercizi.map((e) => e.tipo)).size).toBeGreaterThanOrEqual(3);
  });

  it('id unici', () => {
    const ids = [...LEZIONI.map((l) => l.id), ...tutti.map((t) => t.e.id), ...SCHEDE.map((s) => s.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(tutti.map((t) => [t.e.id, t.e] as const))('%s è valido', (_id, e) => {
    expect(consegna(e).length).toBeGreaterThan(3);
    switch (e.tipo) {
      case 'scelta':
        expect(e.opzioni.length).toBeGreaterThanOrEqual(2);
        expect(e.corretta).toBeGreaterThanOrEqual(0);
        expect(e.corretta).toBeLessThan(e.opzioni.length);
        // Exact comparison: some questions are precisely about capital letters.
        expect(new Set(e.opzioni.map((o) => o.trim())).size).toBe(e.opzioni.length);
        break;
      case 'completa': {
        expect(e.frase.split('___').length).toBe(2);
        expect(e.risposte.length).toBeGreaterThan(0);
        const accettate = accettateCompleta(e.frase, e.risposte);
        for (const r of e.risposte) expect(verifica(r, accettate).corretto).toBe(true);
        break;
      }
      case 'traduci':
        expect(e.risposte.length).toBeGreaterThan(0);
        expect(e.testo).not.toMatch(/___/);
        break;
      case 'riordina': {
        const parole = e.soluzione.split(' ');
        expect(parole.length).toBeGreaterThanOrEqual(3);
        for (const x of e.extra ?? []) expect(parole.map(normalizza)).not.toContain(normalizza(x));
        break;
      }
    }
  });

  it('le schede hanno esempi tradotti e niente evidenziatori aperti', () => {
    for (const s of SCHEDE) {
      expect(s.esempi.length).toBeGreaterThanOrEqual(3);
      for (const es of s.esempi) expect(es.it.length).toBeGreaterThan(0);
      for (const t of [s.regola, ...s.punti]) expect((t.match(/==/g) ?? []).length % 2).toBe(0);
    }
  });
});
