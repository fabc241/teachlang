import { CORSI } from '../src/content';
import { testiItaliani } from '../src/content/frasi';
import {
  alternativeBuone,
  costruisciEsercizi,
  eserciziDiRiserva,
  esercizioDaFrase,
  frasiGia,
  frasiSbagliate,
  leggiAlternative,
  leggiFrasi,
  motivoScarto,
  paroleSostituite,
  puntiDellaFrase,
  ritraduzioneTorna,
  tipiPer,
  vocabolario,
  type Frase,
} from '../src/ai/eserciziIA';
import { altreForme, lessicoItaliano, problemaItaliano } from '../src/ai/italiano';
import { verifica } from '../src/engine/check';

/** "Random" numbers that are always the same: the tests do not change from one run to the next. */
function casuale(seme = 1) {
  let s = seme;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const FRASI: Frase[] = [
  { en: 'My brother is a nurse.', it: 'Mio fratello è infermiere.', schedaId: 'a1-possessivi' },
  { en: 'These apples are very good.', it: 'Queste mele sono molto buone.', schedaId: 'a1-this-that' },
  { en: 'I have two new books.', it: 'Ho due libri nuovi.', schedaId: 'a1-plurale' },
  { en: 'Anna is with her sister.', it: 'Anna è con sua sorella.', schedaId: 'a1-possessivi' },
  { en: 'Where are you from?', it: 'Di dove sei?', schedaId: 'a1-nazionalita' },
  { en: 'That is an old phone.', it: 'Quello è un telefono vecchio.', schedaId: 'a1-this-that' },
];

describe("italiano del modello", () => {
  const lessico = lessicoItaliano();

  test('nessun problema nei testi italiani del corso', () => {
    const segnalati = testiItaliani().filter((t) => problemaItaliano(t, lessico));
    expect(segnalati).toEqual([]);
  });

  test('trova gli errori visti nelle frasi del modello', () => {
    const sbagliate = [
      'Questo penna è la mia preferita.',
      'Quelli libri sono nuovi.',
      'Ci è una infermiera nel ospedale.',
      'Ci sono molti persone qui.',
      'Il uomo e la donna stanno qui.',
      'Il mio fratello vive in una casa.',
      'Quel sono scarpe sono vecchie.',
      'Sono cinque anni.',
      'Sono da Francia.',
      'Lei è fredda.',
      'Questa libbra è mia.',
      'Ho tuo libro.',
      'Quello telefono è vecchio.',
      'Quelli cappelli sono nuovi.',
      'Grazie per la tua aiuto.',
      'Ho tre scatole in mia camera.',
      'Questo è la mia nuova penna.',
      'Mi sorella vive a Roma.',
      'La infermiera è qui.',
    ];
    for (const f of sbagliate) expect([f, problemaItaliano(f, lessico)]).toEqual([f, expect.any(String)]);
  });

  test('accetta italiano giusto', () => {
    const giuste = [
      'Ci sono tre libri sul tavolo.',
      'Queste scarpe sono vecchie.',
      'Lei è mia sorella.',
      'Ho freddo.',
      'Mio padre ha cinquanta anni.',
      'Sono di Roma.',
      'Il mio telefono è vecchio.',
      "Ho un'ora.",
      'Quello studente è bravo.',
      'Queste sono le mie scarpe.',
      "Ho trent'anni.",
      'Non è facile studiare qui.',
    ];
    for (const f of giuste) expect([f, problemaItaliano(f, lessico)]).toEqual([f, null]);
  });

  test('altre forme di una parola', () => {
    expect(altreForme('stanco')).toEqual(expect.arrayContaining(['stanca', 'stanchi', 'stanche']));
    expect(altreForme('stanchi')).toEqual(expect.arrayContaining(['stanco', 'stanca']));
    expect(altreForme('bar')).toEqual([]);
  });
});

describe('controlli sulle frasi del modello', () => {
  const voc = vocabolario('A1');
  const gia = frasiGia('A1');

  test('scarta frasi con errori, troppo corte, nuove o già nel corso', () => {
    expect(motivoScarto({ en: 'She have a dog.', it: 'Lei ha un cane.' }, voc, gia)).toMatch(/^errore/);
    expect(motivoScarto({ en: 'Hi, goodbye.', it: 'Ciao, addio.' }, voc, gia)).toBe('lunghezza');
    expect(motivoScarto({ en: 'The astronaut repairs the satellite.', it: "L'astronauta ripara il satellite." }, voc, gia)).toMatch(/parole (italiane )?nuove/);
    expect(motivoScarto({ en: 'This pen is my favourite.', it: 'Questo penna è la mia preferita.' }, voc, gia)).toMatch(/^italiano sbagliato/);
    const delCorso = [...gia][0];
    expect(motivoScarto({ en: delCorso.charAt(0).toUpperCase() + delCorso.slice(1) + '.', it: 'x y z' }, voc, gia)).not.toBeNull();
  });

  test('le contrazioni contano due parole', () => {
    expect(motivoScarto({ en: "I'm tired.", it: 'Sono stanco.' }, voc, new Set())).toBeNull();
  });

  test('ritraduzione: torna se è la stessa frase (contrazioni a parte)', () => {
    expect(ritraduzioneTorna("I'm tired.", 'I am tired.')).toBe(true);
    expect(ritraduzioneTorna('She is happy.', 'He is happy.')).toBe(false);
  });

  test('legge il JSON delle frasi', () => {
    expect(leggiFrasi('{"frasi":[{"en":"I am here.","it":"Sono qui."}]}')).toEqual([{ en: 'I am here.', it: 'Sono qui.' }]);
    expect(() => leggiFrasi('{"frasi":[]}')).toThrow();
  });
});

describe('esercizi costruiti dalle frasi', () => {
  test('completa: rimettendo la risposta torna la frase', () => {
    for (const f of FRASI) {
      const e = esercizioDaFrase(f, 'completa', casuale());
      if (!e || e.tipo !== 'completa') continue;
      expect(e.frase.replace('___', e.risposte[0])).toBe(f.en);
      expect(e.traduzione).toBe(f.it);
    }
  });

  test('scelta: una sola opzione giusta, le altre sbagliate', () => {
    for (const f of FRASI) {
      const e = esercizioDaFrase(f, 'scelta', casuale());
      if (!e || e.tipo !== 'scelta') continue;
      expect(e.opzioni[e.corretta]).toBe(f.en);
      expect(new Set(e.opzioni).size).toBe(e.opzioni.length);
      e.opzioni.forEach((o, i) => {
        if (i !== e.corretta) expect(verifica(o, [f.en]).corretto).toBe(false);
      });
    }
  });

  test('frasi sbagliate credibili: errori tipici prima, "am" solo con I', () => {
    expect(frasiSbagliate('These apples are very good.')?.frasi).toEqual(['This apples are very good.', 'These apples is very good.']);
    expect(frasiSbagliate("I'm 25 years old.")?.frasi).toEqual(['I have 25 years.', 'I have 25 years old.']);
    expect(frasiSbagliate('I have two new books.')?.frasi[0]).toBe('I have two new book.');
    for (const f of FRASI) for (const s of frasiSbagliate(f.en)?.frasi ?? []) expect(s).not.toMatch(/\b(?<!I )am\b/);
  });

  test('his/her solo se si capisce chi possiede', () => {
    expect(puntiDellaFrase('Anna is with her sister.').some((p) => p.parola === 'her')).toBe(true);
    expect(puntiDellaFrase('This is her book.').some((p) => p.parola === 'her')).toBe(false);
  });

  test('misti: un tipo per esercizio; se mancano frasi, si dice quali tipi', () => {
    expect(tipiPer('misti', 6)).toEqual(['scelta', 'completa', 'traduci', 'riordina', 'scelta', 'completa']);
    const { esercizi, mancano } = costruisciEsercizi(FRASI, tipiPer('misti', 6), casuale());
    expect(esercizi.length + mancano.length).toBe(6);
    expect(esercizi.every((e) => e.origine.en && e.schedaId)).toBe(true);
    const pochi = costruisciEsercizi(FRASI.slice(0, 2), tipiPer('traduci', 6), casuale());
    expect(pochi.esercizi).toHaveLength(2);
    expect(pochi.mancano).toEqual(['traduci', 'traduci', 'traduci', 'traduci']);
  });

  test('riserva dal corso: esercizi dello stesso tipo, senza doppioni', () => {
    const unita = CORSI[0].unita[0];
    const riserva = eserciziDiRiserva(unita, ['traduci', 'traduci', 'scelta'], casuale());
    expect(riserva).toHaveLength(3);
    expect(new Set(riserva.map((e) => e.id)).size).toBe(3);
  });
});

describe('traduci: altre traduzioni giuste', () => {
  test('parole sostituite tra due frasi (contrazioni e maiuscole a parte)', () => {
    expect(paroleSostituite('I have a sister called Anna.', 'I have a sister named Anna.')).toEqual([['called', 'named']]);
    expect(paroleSostituite("I'm tired.", 'I am tired.')).toEqual([]);
    expect(paroleSostituite('I have a sister.', 'I have got a sister.')).toBeNull();
  });

  test('tiene solo i sinonimi: niente errori, parole di grammatica, frasi riscritte o doppioni', () => {
    const en = 'I have a sister called Anna.';
    expect(
      alternativeBuone(en, [
        'I have a sister named Anna.', // synonym: yes
        'I am having a sister called Anna.', // the rules do not catch it, but it changes grammar words: no
        'I have the sister called Anna.', // a → the: no
        'She has a sister called Anna.', // different subject: no
        'I have got a sister called Anna.', // one extra word: no (better safe)
        'My sister is called Anna and I love her very much.', // rewritten: no
        'I have a sister called Anna.', // identical: no
        'I have a sister named Anna!', // duplicate with different punctuation
      ]),
    ).toEqual(['I have a sister named Anna.']);
    expect(alternativeBuone('We watched a film last night.', ['We watched a movie last night.', 'We saw a movie last night.'])).toEqual([
      'We watched a movie last night.',
      'We saw a movie last night.',
    ]);
  });

  test('con le alternative la risposta dello studente è giusta', () => {
    const en = 'I have a sister called Anna.';
    const risposte = [en, ...alternativeBuone(en, ['I have a sister named Anna.'])];
    expect(verifica('I have a sister named Anna', risposte).corretto).toBe(true);
    expect(verifica('I have a brother named Anna', risposte).corretto).toBe(false);
  });

  test('legge il JSON delle alternative (anche liste vuote)', () => {
    expect(leggiAlternative('{"alternative": [["I have a sister named Anna."], []]}', 2)).toEqual([['I have a sister named Anna.'], []]);
    expect(() => leggiAlternative('{"alternative": [[]]}', 2)).toThrow();
  });
});
