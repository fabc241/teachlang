import { SCHEDE } from '../src/content';
import {
  NESSUNA_SCHEDA,
  cercaSchede,
  conversazione,
  domandeSuggerite,
  errorePertinente,
  esempiPertinenti,
  messaggioConScheda,
  pezziTesto,
  promptProf,
  pulisci,
  schedaInTesto,
  schedaPerDomanda,
  controllaRisposta,
  traVirgolette,
} from '../src/ai/prof';
import type { Livello } from '../src/content';

const DUBBI: { id: number; livello: Livello; domanda: string }[] = require('../tools/eval/doubts.json');

// The right grammar card for each of the 20 doubts in the test bench (tools/eval/doubts.json).
const ATTESA: Record<number, string | null> = {
  1: 'a1-articoli',
  2: 'a2-present-simple',
  3: 'a1-this-that',
  4: 'a2-past-simple',
  5: 'a2-much-many',
  6: 'a2-some-any',
  7: 'a1-presentarsi',
  8: 'b1-since-for',
  9: 'b1-present-perfect',
  10: 'b1-make-do',
  11: 'b1-condizionali',
  12: 'b1-false-friends',
  13: 'b2-used-to',
  14: 'b1-articolo-the',
  15: 'b1-passivo',
  16: 'b2-wish',
  17: 'c1-inversione',
  18: 'c1-rather-prefer',
  19: 'c1-congiuntivo',
  20: null,
};

const migliore = (domanda: string, livello: Livello = 'B1') => cercaSchede(domanda, SCHEDE, livello)[0]?.scheda.id ?? null;

describe('ricerca della scheda', () => {
  test.each(DUBBI.map((d) => [d.id, d.domanda, d.livello] as const))('dubbio %i: %s', (id, domanda, livello) => {
    expect(migliore(domanda, livello)).toBe(ATTESA[id]);
  });

  test.each([
    ['come si usa will?', 'a2-futuro'],
    ['si dice in monday?', 'a2-preposizioni-tempo'],
    ['how much o how many?', 'a2-much-many'],
    ['vivo qui da tre anni, come si dice?', 'b1-since-for'],
    ['non capisco il present perfect', 'b1-present-perfect'],
    ['perché si dice I am e non I is', 'a1-to-be'],
    ['quando si usa la s alla fine dei verbi', 'a2-present-simple'],
    ['Si dice “much people”?', 'a2-much-many'],
    ['Come si dice "c’è"?', 'a2-there-is'],
  ])('senza virgolette o con virgolette tipografiche: %s', (domanda, attesa) => {
    expect(migliore(domanda)).toBe(attesa);
  });

  test.each(['Come si dice "cane" in inglese?', 'che tempo fa domani?', 'fammi un altro esempio', 'differenza tra il e lo'])(
    'nessuna scheda: %s',
    (domanda) => {
      expect(migliore(domanda)).toBeNull();
    },
  );

  test('domanda scritta in inglese: le parole comuni (the, is, what) da sole non scelgono la scheda', () => {
    expect(migliore("What is the past of 'go'?", 'B2')).toBe('a2-irregolari');
    expect(migliore('What is the past of go?', 'B2')).toBe('a2-irregolari');
    expect(migliore('What is the meaning of this word?', 'B1')).toBeNull();
    expect(migliore('How do you say it?', 'B1')).toBeNull();
    // Two common words from the same card together are enough; in quotes they count in full.
    expect(migliore('What is the difference between some and any?', 'A2')).toBe('a2-some-any');
    expect(migliore("Is it 'a' or 'an'?", 'A1')).toBe('a1-articoli');
    expect(migliore('When do I use "the"?', 'B1')).toBe('b1-articolo-the');
    expect(migliore('When should I use will?', 'A2')).toBe('a2-futuro');
  });

  test('domanda in italiano: le parole inglesi comuni contano come prima', () => {
    expect(migliore('quando si usa the?', 'B1')).toBe('b1-articolo-the');
    expect(migliore('differenza tra some e any', 'A2')).toBe('a2-some-any');
    expect(migliore('qual è il passato di go?', 'A2')).toBe('a2-irregolari');
  });

  test('virgolette semplici sì, apostrofi no', () => {
    expect(traVirgolette("What is the past of 'go'?")).toEqual(['go']);
    expect(traVirgolette("si dice 'much people'?")).toEqual(['much people']);
    expect(traVirgolette("cos'è l'inversione dopo never?")).toEqual([]);
    expect(traVirgolette("l'ho detto all'amico")).toEqual([]);
  });

  test('a parità di punteggio vince il livello più vicino a quello dello studente', () => {
    expect(migliore('quando metto the?', 'A1')).toBe('a1-articoli');
    expect(migliore('quando metto the?', 'B2')).toBe('b1-articolo-the');
  });

  test('ogni scheda ha chiavi e almeno una domanda suggerita che la ritrova', () => {
    const sbagliate = SCHEDE.flatMap((s) =>
      (s.domande ?? []).filter((d) => cercaSchede(d, SCHEDE, s.livello)[0]?.scheda.id !== s.id).map((d) => `${s.id}: ${d}`),
    );
    for (const s of SCHEDE) {
      expect(s.chiavi?.length).toBeGreaterThan(3);
      expect(s.domande?.length).toBeGreaterThan(0);
    }
    expect(sbagliate).toEqual([]);
  });

  test('gli id delle schede sono unici', () => {
    expect(new Set(SCHEDE.map((s) => s.id)).size).toBe(SCHEDE.length);
  });
});

describe('testo e messaggi', () => {
  test('pulisci toglie accenti, maiuscole e punteggiatura e raddrizza gli apostrofi', () => {
    expect(pulisci('Perché “I’d rather”?!')).toBe("perche i'd rather");
    expect(pulisci("C'è l'età")).toBe("c'e l'eta");
  });

  test('traVirgolette trova le parti citate', () => {
    expect(traVirgolette('Differenza tra "since" e «for»?')).toEqual(['since', 'for']);
    expect(traVirgolette('niente virgolette')).toEqual([]);
  });

  test('la scheda in testo non ha evidenziatore ed elenca esempi ed errori', () => {
    const s = SCHEDE.find((x) => x.id === 'b1-since-for')!;
    const t = schedaInTesto(s);
    expect(t).not.toContain('==');
    expect(t).toContain("I've known her for ten years. (La conosco da dieci anni.)");
    expect(t).toContain('Errore tipico: "I live here since 2020." è sbagliato, si dice "I\'ve lived here since 2020."');
    expect(messaggioConScheda(s, ' Da quanto? ')).toMatch(/^SCHEDA:\n[\s\S]+\n\nDOMANDA: Da quanto\?\n\(Rispondi/);
  });

  test('il prompt di sistema è uguale per tutto il livello (si mette in cache) e non contiene la scheda vera', () => {
    const p = promptProf('A2');
    expect(p).toBe(promptProf('A2'));
    expect(p).not.toBe(promptProf('B1'));
    expect(p.split(/\s+/).length).toBeLessThan(350);
    expect(p).not.toContain('SCHEDA:\n');
  });

  test('esempi ed errore: si scelgono quelli più vicini alla domanda, sempre presi dalla scheda', () => {
    const s = SCHEDE.find((x) => x.id === 'b1-since-for')!;
    const esempi = esempiPertinenti(s, 'Si dice "since 2015"?');
    expect(esempi).toHaveLength(3);
    expect(esempi.map((e) => e.en)).toContain("We've been married since 2015.");
    for (const e of esempi) expect(s.esempi).toContainEqual(e);
    expect(errorePertinente(s, 'Si dice "since two years"?')?.giusto).toBe('for two years');
    expect(errorePertinente(s, 'boh')).toBe(s.attenzione![0]);
    const senzaErrori = { ...s, attenzione: undefined };
    expect(errorePertinente(senzaErrori, 'boh')).toBeUndefined();
  });

  test('al modello va solo la parte della scheda che serve', () => {
    const s = SCHEDE.find((x) => x.id === 'a2-present-simple')!;
    const r = schedaPerDomanda(s, 'Perché "does she work" e non "does she works"?');
    expect(r.regola).toBe(s.regola);
    expect(r.punti).toHaveLength(2);
    expect(r.esempi).toEqual([]);
    expect(r.punti.some((p) => p.includes('does'))).toBe(true);
    expect(r.attenzione).toEqual([]);
    // No wrong sentence reaches the model: it would copy it as an example.
    const m = messaggioConScheda(SCHEDE.find((x) => x.id === 'a1-to-be-domande')!, 'Come si fanno le domande con "to be"?');
    expect(m).not.toContain('You are Italian?');
    expect(m).not.toContain('Errore tipico');
  });

  test('il controllo toglie le frasi che danno per giusta una forma sbagliata della scheda', () => {
    const s = SCHEDE.find((x) => x.id === 'a1-to-be-domande')!;
    const risposta =
      'Le domande con "to be" si fanno invertendo il verbo e il soggetto. Per esempio, "You are Italian?" significa "Sei italiano?". Si dice "Are you Italian?".';
    expect(controllaRisposta(risposta, s)).toBe('Le domande con "to be" si fanno invertendo il verbo e il soggetto. Si dice "Are you Italian?".');
    // Quoting it as wrong is fine; so is the correct affirmative sentence.
    const ok = 'Non si dice “you are italian?”, ma "Are you Italian?". La frase "You are Italian." è un\'affermazione.';
    expect(controllaRisposta(ok, s)).toBe(ok);
    expect(controllaRisposta('"Yes, I’m" va bene.', s)).toBe('');
    // Halfway through the answer the sentence stays hidden until the "wrong" arrives.
    expect(controllaRisposta('Attenzione: "You are Italian?"', s)).toContain('You are Italian?');
    expect(controllaRisposta('Per esempio "You are Italian?"', s)).toBe('');
    // If nothing is left, the card's rule is shown at the end.
    expect(controllaRisposta('Per esempio "You are Italian?" è una domanda.', s, true)).toMatch(/^Per negare aggiungi not/);
    const senzaErrori = { ...s, attenzione: undefined };
    expect(controllaRisposta('Per esempio "You are Italian?"', senzaErrori)).toBe('Per esempio "You are Italian?"');
  });

  test('la risposta senza scheda dice che il Prof risponde solo sull\'inglese', () => {
    expect(NESSUNA_SCHEDA).toMatch(/solo/);
    expect(NESSUNA_SCHEDA).toMatch(/inglese/);
  });
});

describe('conversazione', () => {
  const s1 = SCHEDE.find((x) => x.id === 'b1-since-for')!;
  const s2 = SCHEDE.find((x) => x.id === 'b1-make-do')!;

  test('nuovo argomento: si riparte con sistema + scheda', () => {
    const c = conversazione('B1', [], null, s1, 'since o for?');
    expect(c).toHaveLength(2);
    expect(c[0]).toEqual({ role: 'system', content: promptProf('B1') });
    expect(c[1].content).toContain('SCHEDA:');
  });

  test('stessa scheda: si continua senza ripetere la scheda', () => {
    const prima = [...conversazione('B1', [], null, s1, 'since o for?'), { role: 'assistant' as const, content: 'Risposta' }];
    const c = conversazione('B1', prima, s1.id, s1, 'un altro esempio?');
    expect(c).toHaveLength(4);
    expect(c.slice(0, 3)).toEqual(prima);
    expect(c[3]).toEqual({ role: 'user', content: 'un altro esempio?' });
  });

  test('scheda diversa o livello cambiato: si riparte', () => {
    const prima = [...conversazione('B1', [], null, s1, 'since o for?'), { role: 'assistant' as const, content: 'R' }];
    expect(conversazione('B1', prima, s1.id, s2, 'make o do?')).toHaveLength(2);
    expect(conversazione('A2', prima, s1.id, s1, 'ancora?')).toHaveLength(2);
  });

  test('si tengono al massimo 3 scambi, sempre con il primo messaggio (che porta la scheda)', () => {
    let storia = conversazione('B1', [], null, s1, 'd0');
    for (let i = 1; i <= 6; i++) {
      storia = conversazione('B1', [...storia, { role: 'assistant', content: `r${i - 1}` }], s1.id, s1, `d${i}`);
    }
    expect(storia[1].content).toContain('SCHEDA:');
    expect(storia.filter((m) => m.role === 'user')).toHaveLength(3);
    expect(storia.at(-1)).toEqual({ role: 'user', content: 'd6' });
  });
});

describe('domande suggerite e testo del modello', () => {
  test('suggerisce domande del livello e di quello prima, senza doppioni', () => {
    const d = domandeSuggerite(SCHEDE, 'A2', 4);
    expect(d).toHaveLength(4);
    expect(new Set(d.map((x) => x.domanda)).size).toBe(4);
    for (const x of d) expect(['A1', 'A2']).toContain(SCHEDE.find((s) => s.id === x.schedaId)!.livello);
  });

  test('pezziTesto segna il grassetto e toglie i titoli', () => {
    expect(pezziTesto('## Regola\nSi usa **since** con un momento.')).toEqual([
      { testo: 'Regola\nSi usa ', grassetto: false },
      { testo: 'since', grassetto: true },
      { testo: ' con un momento.', grassetto: false },
    ]);
    expect(pezziTesto('- uno\n* due')).toEqual([{ testo: '• uno\n• due', grassetto: false }]);
  });
});
