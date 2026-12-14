import { CORSI } from '../src/content';
import { problemiEsercizio, riepilogo, validaContenuti } from '../src/content/valida';

describe('controllo dei contenuti (npm run valida)', () => {
  it('nessun problema nei contenuti', () => {
    expect(validaContenuti()).toEqual([]);
  });

  it('il corso A2 ha 5 unità', () => {
    expect(CORSI.find((c) => c.livello === 'A2')?.unita).toHaveLength(5);
    expect(riepilogo().find((r) => r.livello === 'A2')?.lezioni).toBeGreaterThanOrEqual(15);
  });

  it('il corso B1 ha 5 unità, con Ascolto, Parlato e Scrittura', () => {
    expect(CORSI.find((c) => c.livello === 'B1')?.unita).toHaveLength(5);
    const b1 = riepilogo().find((r) => r.livello === 'B1')!;
    expect(b1.lezioni).toBeGreaterThanOrEqual(15);
    expect(b1).toMatchObject({ ascolti: 5, parlati: 5, tracce: 10 });
  });

  it('il corso B2 ha 5 unità, con Ascolto, Parlato e Scrittura', () => {
    expect(CORSI.find((c) => c.livello === 'B2')?.unita).toHaveLength(5);
    const b2 = riepilogo().find((r) => r.livello === 'B2')!;
    expect(b2.lezioni).toBeGreaterThanOrEqual(15);
    expect(b2).toMatchObject({ ascolti: 5, parlati: 5, tracce: 10 });
  });

  it('il corso C1 ha 5 unità, con Ascolto, Parlato e Scrittura', () => {
    expect(CORSI.find((c) => c.livello === 'C1')?.unita).toHaveLength(5);
    const c1 = riepilogo().find((r) => r.livello === 'C1')!;
    expect(c1.lezioni).toBeGreaterThanOrEqual(15);
    expect(c1).toMatchObject({ ascolti: 5, parlati: 5, tracce: 10 });
  });

  it('il corso C2 ha 5 unità, con Ascolto, Parlato e Scrittura', () => {
    expect(CORSI.find((c) => c.livello === 'C2')?.unita).toHaveLength(5);
    const c2 = riepilogo().find((r) => r.livello === 'C2')!;
    expect(c2.lezioni).toBeGreaterThanOrEqual(15);
    expect(c2).toMatchObject({ ascolti: 5, parlati: 5, tracce: 10 });
  });

  it('trova gli esercizi sbagliati', () => {
    expect(problemiEsercizio({ id: 'x', tipo: 'scelta', domanda: 'a', opzioni: ['a', 'a'], corretta: 2 })).toEqual([
      'la risposta giusta non è tra le opzioni',
      'due opzioni uguali',
    ]);
    expect(problemiEsercizio({ id: 'x', tipo: 'completa', frase: 'I ___ ___.', risposte: [] })).toEqual(['la frase deve avere un solo ___', 'nessuna risposta']);
    expect(problemiEsercizio({ id: 'x', tipo: 'riordina', soluzione: 'I am here.', extra: ['am'], alternative: ['Here I is.'], traduzione: 'Sono qui.' })).toEqual([
      'la parola in più "am" è nella soluzione',
      'l\'alternativa "Here I is." non usa le stesse parole',
    ]);
    expect(problemiEsercizio({ id: 'x', tipo: 'traduci', consegna: '', testo: 'Ciao.', risposte: ['Hi.', 'hi!'] })).toEqual([
      'manca la consegna in italiano',
      'due risposte uguali',
    ]);
  });
});
