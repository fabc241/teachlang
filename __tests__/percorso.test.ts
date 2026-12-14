import {
  DOMANDE_TEST_UNITA,
  LEZIONI,
  ORDINE_LIVELLI,
  UNITA,
  eserciziTestUnita,
  lezioneAperta,
  prossimoPasso,
  testAperto,
  unitaPerId,
  unitaRaggiunta,
} from '../src/content';
import { DOMANDE_INGRESSO } from '../src/content/ingresso';
import { DOMANDE_TEST_INGRESSO, livelloProssimo, livelloStimato, prossimaDomanda, type RispostaIngresso } from '../src/engine/ingresso';
import { nuovaSessione, primoColpo, rispondiUnaVolta } from '../src/engine/sessione';
import { PROGRESSI_INIZIALI } from '../src/progress/logica';
import { aggiornaMedaglie } from '../src/progress/medaglie';
import { applicaIngresso, registraTestUnita } from '../src/progress/percorso';
import type { Livello } from '../src/content';

/** "Random" numbers that are always the same: the tests do not change from one run to the next. */
function casuale(seme = 1) {
  let s = seme;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const lezioniDi = (unitaId: string) => Object.fromEntries(LEZIONI.filter((l) => l.unita.id === unitaId).map((l) => [l.id, true]));
const OGGI = '2026-12-10';

describe('percorso: lezioni e test di fine unità', () => {
  it('all\'inizio è aperta solo la prima lezione', () => {
    const a = { lezioni: {} };
    expect(LEZIONI.filter((l) => lezioneAperta(l.id, a)).map((l) => l.id)).toEqual(['a1-u1-l1']);
    expect(prossimoPasso(a)).toMatchObject({ tipo: 'lezione', lezione: { id: 'a1-u1-l1' } });
  });

  it('finite le lezioni dell\'unità, il prossimo passo è il test; l\'unità dopo resta chiusa', () => {
    const a = { lezioni: lezioniDi('a1-u1') };
    expect(prossimoPasso(a)).toMatchObject({ tipo: 'test', unita: { id: 'a1-u1' } });
    expect(lezioneAperta('a1-u2-l1', a)).toBe(false);
    expect(unitaRaggiunta('a1-u2', a)).toBe(false);
  });

  it('il test superato apre l\'unità dopo', () => {
    const a = { lezioni: lezioniDi('a1-u1'), testUnita: { 'a1-u1': { superato: true } } };
    expect(lezioneAperta('a1-u2-l1', a)).toBe(true);
    expect(lezioneAperta('a1-u2-l2', a)).toBe(false);
    expect(prossimoPasso(a)).toMatchObject({ tipo: 'lezione', lezione: { id: 'a1-u2-l1' } });
  });

  it('il test si può fare subito per saltare un\'unità: si apre tutta e si passa alla dopo', () => {
    const a = { lezioni: {}, testUnita: { 'a1-u1': { superato: true } } };
    expect(testAperto('a1-u1', { lezioni: {} })).toBe(true);
    expect(testAperto('a1-u2', { lezioni: {} })).toBe(false);
    expect(unitaPerId('a1-u1')!.lezioni.every((l) => lezioneAperta(l.id, a))).toBe(true);
    expect(prossimoPasso(a)).toMatchObject({ tipo: 'lezione', lezione: { id: 'a1-u2-l1' } });
  });

  it('chi aveva già fatto lezioni dell\'unità 2 prima dei test le ritrova aperte', () => {
    const lezioni = { ...lezioniDi('a1-u1'), 'a1-u2-l1': true };
    expect(lezioneAperta('a1-u2-l1', { lezioni })).toBe(true);
    expect(lezioneAperta('a1-u2-l2', { lezioni })).toBe(true);
    // The path, however, asks for the unit 1 test first.
    expect(prossimoPasso({ lezioni })).toMatchObject({ tipo: 'test', unita: { id: 'a1-u1' } });
  });

  it('dopo l\'ultima unità A1 si passa all\'A2', () => {
    const testUnita = { 'a1-u1': { superato: true }, 'a1-u2': { superato: true } };
    expect(prossimoPasso({ lezioni: {}, testUnita })).toMatchObject({ tipo: 'lezione', lezione: { id: 'a2-u1-l1' } });
  });

  it('dopo l\'ultima unità A2 si passa al B1', () => {
    const testUnita = Object.fromEntries(UNITA.filter((u) => u.corso.livello !== 'B1').map((u) => [u.id, { superato: true }]));
    expect(prossimoPasso({ lezioni: {}, testUnita })).toMatchObject({ tipo: 'lezione', lezione: { id: 'b1-u1-l1' } });
  });

  it('dopo l\'ultima unità B1 si passa al B2', () => {
    const testUnita = Object.fromEntries(UNITA.filter((u) => u.corso.livello !== 'B2').map((u) => [u.id, { superato: true }]));
    expect(prossimoPasso({ lezioni: {}, testUnita })).toMatchObject({ tipo: 'lezione', lezione: { id: 'b2-u1-l1' } });
  });

  it('dopo l\'ultima unità B2 si passa al C1', () => {
    const testUnita = Object.fromEntries(UNITA.filter((u) => u.corso.livello !== 'C1').map((u) => [u.id, { superato: true }]));
    expect(prossimoPasso({ lezioni: {}, testUnita })).toMatchObject({ tipo: 'lezione', lezione: { id: 'c1-u1-l1' } });
  });

  it('dopo l\'ultima unità C1 si passa al C2', () => {
    const testUnita = Object.fromEntries(UNITA.filter((u) => u.corso.livello !== 'C2').map((u) => [u.id, { superato: true }]));
    expect(prossimoPasso({ lezioni: {}, testUnita })).toMatchObject({ tipo: 'lezione', lezione: { id: 'c2-u1-l1' } });
  });

  it('tutto superato: nessun passo', () => {
    const testUnita = Object.fromEntries(UNITA.map((u) => [u.id, { superato: true }]));
    expect(prossimoPasso({ lezioni: {}, testUnita })).toBeNull();
  });
});

describe('domande del test di fine unità', () => {
  it.each(UNITA.map((u) => [u.id, u] as const))('%s: 10 domande diverse, da ogni lezione', (_id, u) => {
    const scelte = eserciziTestUnita(u, casuale(u.posizione + 1));
    expect(scelte).toHaveLength(Math.min(DOMANDE_TEST_UNITA, u.lezioni.reduce((n, l) => n + l.esercizi.length, 0)));
    expect(new Set(scelte.map((e) => e.id)).size).toBe(scelte.length);
    for (const l of u.lezioni) expect(scelte.some((e) => e.id.startsWith(`${l.id}-`))).toBe(true);
  });

  it('nel test un esercizio sbagliato non torna', () => {
    let s = nuovaSessione(3);
    s = rispondiUnaVolta(s, false);
    s = rispondiUnaVolta(s, true);
    s = rispondiUnaVolta(s, true);
    expect(s.coda).toEqual([]);
    expect(primoColpo(s)).toBe(2);
  });
});

describe('registrare il test di fine unità', () => {
  it('7 su 10 è superato: 20 punti la prima volta, poi 5', () => {
    const r = registraTestUnita(PROGRESSI_INIZIALI, 'a1-u1', 7, 10, OGGI);
    expect(r.superato).toBe(true);
    expect(r.xp).toBe(20);
    expect(r.progressi.testUnita['a1-u1']).toMatchObject({ superato: true, migliorPunteggio: 70, volte: 1 });
    expect(registraTestUnita(r.progressi, 'a1-u1', 10, 10, OGGI).xp).toBe(5);
  });

  it('6 su 10 non basta, ma un test già superato resta superato', () => {
    const no = registraTestUnita(PROGRESSI_INIZIALI, 'a1-u1', 6, 10, OGGI);
    expect(no.superato).toBe(false);
    expect(no.progressi.testUnita['a1-u1'].superato).toBe(false);
    const si = registraTestUnita(no.progressi, 'a1-u1', 9, 10, OGGI);
    expect(si.xp).toBe(20);
    const ancora = registraTestUnita(si.progressi, 'a1-u1', 2, 10, OGGI);
    expect(ancora.progressi.testUnita['a1-u1']).toMatchObject({ superato: true, migliorPunteggio: 90, volte: 3 });
  });

  it('superata l\'ultima unità A1 il livello diventa A2 (non scende mai)', () => {
    expect(registraTestUnita(PROGRESSI_INIZIALI, 'a1-u2', 8, 10, OGGI).progressi.livello).toBe('A2');
    expect(registraTestUnita(PROGRESSI_INIZIALI, 'a1-u1', 8, 10, OGGI).progressi.livello).toBe('A1');
    expect(registraTestUnita({ ...PROGRESSI_INIZIALI, livello: 'B1' }, 'a1-u2', 8, 10, OGGI).progressi.livello).toBe('B1');
    expect(registraTestUnita(PROGRESSI_INIZIALI, 'a1-u2', 5, 10, OGGI).progressi.livello).toBe('A1');
    expect(registraTestUnita({ ...PROGRESSI_INIZIALI, livello: 'A2' }, 'a2-u5', 7, 10, OGGI).progressi.livello).toBe('B1');
    expect(registraTestUnita({ ...PROGRESSI_INIZIALI, livello: 'B1' }, 'b1-u5', 7, 10, OGGI).progressi.livello).toBe('B2');
    expect(registraTestUnita({ ...PROGRESSI_INIZIALI, livello: 'B2' }, 'b2-u5', 7, 10, OGGI).progressi.livello).toBe('C1');
    expect(registraTestUnita({ ...PROGRESSI_INIZIALI, livello: 'C1' }, 'c1-u5', 7, 10, OGGI).progressi.livello).toBe('C2');
  });

  it('chi risulta B1 al test d\'ingresso parte dalla prima lezione B1', () => {
    const p = applicaIngresso(PROGRESSI_INIZIALI, 'B1', OGGI);
    expect(p.livello).toBe('B1');
    expect(p.testUnita['a2-u5']).toMatchObject({ superato: true });
    expect(p.testUnita['b1-u1']).toBeUndefined();
    expect(prossimoPasso(p)).toMatchObject({ tipo: 'lezione', lezione: { id: 'b1-u1-l1' } });
  });

  it('chi risulta B2 al test d\'ingresso parte dalla prima lezione B2', () => {
    const p = applicaIngresso(PROGRESSI_INIZIALI, 'B2', OGGI);
    expect(p.livello).toBe('B2');
    expect(p.testUnita['b1-u5']).toMatchObject({ superato: true });
    expect(p.testUnita['b2-u1']).toBeUndefined();
    expect(prossimoPasso(p)).toMatchObject({ tipo: 'lezione', lezione: { id: 'b2-u1-l1' } });
  });

  it('chi risulta C1 al test d\'ingresso parte dalla prima lezione C1', () => {
    const p = applicaIngresso(PROGRESSI_INIZIALI, 'C1', OGGI);
    expect(p.livello).toBe('C1');
    expect(p.testUnita['b2-u5']).toMatchObject({ superato: true });
    expect(p.testUnita['c1-u1']).toBeUndefined();
    expect(prossimoPasso(p)).toMatchObject({ tipo: 'lezione', lezione: { id: 'c1-u1-l1' } });
  });

  it('chi risulta C2 al test d\'ingresso parte dalla prima lezione C2', () => {
    const p = applicaIngresso(PROGRESSI_INIZIALI, 'C2', OGGI);
    expect(p.livello).toBe('C2');
    expect(p.testUnita['c1-u5']).toMatchObject({ superato: true });
    expect(p.testUnita['c2-u1']).toBeUndefined();
    expect(prossimoPasso(p)).toMatchObject({ tipo: 'lezione', lezione: { id: 'c2-u1-l1' } });
  });

  it('medaglia "Promosso!" al primo test superato, non per le unità saltate col test d\'ingresso', () => {
    const saltate = applicaIngresso(PROGRESSI_INIZIALI, 'A2', OGGI);
    expect(aggiornaMedaglie(saltate, OGGI).nuove).not.toContain('test-1');
    const r = registraTestUnita(saltate, 'a2-u1', 8, 10, OGGI);
    expect(aggiornaMedaglie(r.progressi, OGGI).nuove).toContain('test-1');
  });
});

describe('test d\'ingresso', () => {
  /** Simulates a student who knows everything up to level `sa` and nothing above. */
  function simula(sa: Livello | null, seme = 1): RispostaIngresso[] {
    const max = sa ? ORDINE_LIVELLI.indexOf(sa) : -1;
    const risposte: RispostaIngresso[] = [];
    const caso = casuale(seme);
    for (let d = prossimaDomanda(risposte, DOMANDE_INGRESSO, caso); d; d = prossimaDomanda(risposte, DOMANDE_INGRESSO, caso)) {
      risposte.push({ id: d.id, livello: d.livello, giusta: ORDINE_LIVELLI.indexOf(d.livello) <= max });
    }
    return risposte;
  }

  it('15 domande, mai la stessa due volte, si parte dall\'A2', () => {
    const r = simula('B1');
    expect(r).toHaveLength(DOMANDE_TEST_INGRESSO);
    expect(new Set(r.map((x) => x.id)).size).toBe(r.length);
    expect(r[0].livello).toBe('A2');
  });

  it('giusta → livello sopra, sbagliata → livello sotto, senza uscire da A1–C2', () => {
    expect(livelloProssimo([{ id: 'x', livello: 'B1', giusta: true }])).toBe('B2');
    expect(livelloProssimo([{ id: 'x', livello: 'B1', giusta: false }])).toBe('A2');
    expect(livelloProssimo([{ id: 'x', livello: 'C2', giusta: true }])).toBe('C2');
    expect(livelloProssimo([{ id: 'x', livello: 'A1', giusta: false }])).toBe('A1');
  });

  it.each([null, 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const)('chi sa fino a %s ottiene quel livello', (sa) => {
    for (let seme = 1; seme <= 5; seme++) expect(livelloStimato(simula(sa, seme))).toBe(sa ?? 'A1');
  });

  it('serve il 60% con almeno 2 domande', () => {
    const r = (livello: Livello, giusta: boolean): RispostaIngresso => ({ id: `${livello}${Math.random()}`, livello, giusta });
    expect(livelloStimato([r('B2', true)])).toBe('A1');
    expect(livelloStimato([r('A2', true), r('A2', true), r('B1', true), r('B1', false)])).toBe('A2');
    expect(livelloStimato([r('A2', true), r('A2', true), r('B1', true), r('B1', true), r('B1', false)])).toBe('B1');
  });

  it('applica il risultato: le unità sotto il livello diventano superate, il livello cambia', () => {
    const p = applicaIngresso({ ...PROGRESSI_INIZIALI, lezioni: { 'a1-u1-l1': { migliorPunteggio: 100, volte: 1, ultimaVolta: OGGI } } }, 'A2', OGGI);
    expect(p.livello).toBe('A2');
    expect(p.ingresso).toEqual({ livello: 'A2', giorno: OGGI });
    expect(p.benvenutoVisto).toBe(true);
    expect(p.testUnita['a1-u1']).toMatchObject({ superato: true, dalTestIngresso: true });
    expect(p.testUnita['a2-u1']).toBeUndefined();
    expect(prossimoPasso(p)).toMatchObject({ tipo: 'lezione', lezione: { id: 'a2-u1-l1' } });
    // Completed lessons stay completed.
    expect(p.lezioni['a1-u1-l1']).toBeDefined();
  });

  it('un test già superato non diventa "saltato", e rifare il test non toglie niente', () => {
    const r = registraTestUnita(PROGRESSI_INIZIALI, 'a1-u1', 9, 10, OGGI).progressi;
    const p = applicaIngresso(r, 'A2', OGGI);
    expect(p.testUnita['a1-u1'].dalTestIngresso).toBeUndefined();
    expect(applicaIngresso(p, 'A1', OGGI).testUnita['a1-u2'].superato).toBe(true);
  });
});
