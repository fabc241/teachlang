import { lezionePerId } from '../src/content';
import type { Esercizio } from '../src/content/tipi';
import { valuta } from '../src/engine/valuta';

const completa: Esercizio = { id: 'x1', tipo: 'completa', frase: 'I ___ tired.', risposte: ['am'] };
const riordina: Esercizio = { id: 'x2', tipo: 'riordina', soluzione: 'Are you Italian?', traduzione: 'Sei italiano?' };
const scelta: Esercizio = { id: 'x3', tipo: 'scelta', domanda: '?', opzioni: ['a', 'an'], corretta: 1 };

describe('valuta', () => {
  it('scelta multipla', () => {
    expect(valuta(scelta, { indice: 1 }).corretto).toBe(true);
    expect(valuta(scelta, { indice: 0 })).toMatchObject({ corretto: false, atteso: 'an' });
  });
  it('completa mostra sempre la frase intera come soluzione', () => {
    expect(valuta(completa, { testo: 'is' })).toMatchObject({ corretto: false, atteso: 'I am tired.' });
    expect(valuta(completa, { testo: "I'm tired" })).toMatchObject({ corretto: true, atteso: 'I am tired.' });
  });
  it('riordina: conta solo l\'ordine giusto', () => {
    expect(valuta(riordina, { parole: ['Are', 'you', 'Italian?'] }).corretto).toBe(true);
    expect(valuta(riordina, { parole: ['You', 'are', 'Italian?'] }).corretto).toBe(false);
  });
  it('riordina con distrattore lasciato fuori', () => {
    const e = lezionePerId('a1-u2-l4')!.esercizi.find((x) => x.tipo === 'riordina')!;
    expect(valuta(e, { parole: 'Paolo and his wife are from Rome.'.split(' ') }).corretto).toBe(true);
    expect(valuta(e, { parole: 'Paolo and her wife are from Rome.'.split(' ') }).corretto).toBe(false);
  });
});
