import { accettataDalloStudente, accettateCompleta, distanza, normalizza, varianti, verifica } from '../src/engine/check';
import { nuovaSessione, primoColpo, rispondi } from '../src/engine/sessione';

describe('normalizza', () => {
  it('ignora maiuscole, punteggiatura e spazi in più', () => {
    expect(normalizza('  Hello,   my name IS Anna! ')).toBe('hello my name is anna');
  });
  it('ignora gli accenti', () => {
    expect(normalizza('Café, naïve, perché')).toBe('cafe naive perche');
  });
  it('uniforma gli apostrofi tipografici della tastiera iPhone', () => {
    expect(normalizza('I’m fine')).toBe("i'm fine");
  });
});

describe('verifica', () => {
  it('accetta la risposta esatta', () => {
    expect(verifica('I am Italian.', ['I am Italian'])).toMatchObject({ corretto: true, quasi: false });
  });
  it('maiuscole e punto finale non contano', () => {
    expect(verifica('i am italian', ['I am Italian.']).corretto).toBe(true);
  });
  it('contrazioni equivalenti nei due sensi', () => {
    expect(verifica("I'm Italian", ['I am Italian']).corretto).toBe(true);
    expect(verifica('I am Italian', ["I'm Italian"]).corretto).toBe(true);
    expect(verifica('She is not here', ["She isn't here"]).corretto).toBe(true);
    expect(verifica("She's not here", ["She isn't here"]).corretto).toBe(true);
    expect(verifica('They are from Spain', ["They're from Spain"]).corretto).toBe(true);
    expect(verifica("What's your name?", ['What is your name?']).corretto).toBe(true);
    expect(verifica('I can not swim', ["I can't swim"]).corretto).toBe(true);
  });
  it("he's vale sia he is sia he has", () => {
    expect(verifica("He's got a cat", ['He has got a cat']).corretto).toBe(true);
    expect(verifica("He's tired", ['He is tired']).corretto).toBe(true);
  });
  it('il genitivo sassone non viene sciolto', () => {
    expect(verifica("Anna's brother", ['Anna is brother']).corretto).toBe(false);
  });
  it('accetta le risposte alternative', () => {
    const r = verifica('Hi', ['Hello', 'Hi']);
    expect(r.corretto).toBe(true);
    expect(r.atteso).toBe('Hi');
  });
  it('accetta un errore di battitura in una parola lunga, segnalandolo', () => {
    const r = verifica('I am from Itlay', ['I am from Italy']);
    expect(r).toMatchObject({ corretto: true, quasi: true, atteso: 'I am from Italy' });
  });
  it('perdona le lettere scambiate anche nelle parole corte', () => {
    expect(verifica('Hello! How are yuo?', ['Hi! How are you?', 'Hello! How are you?'])).toMatchObject({ corretto: true, quasi: true, atteso: 'Hello! How are you?' });
    expect(verifica('teh keys', ['the keys']).quasi).toBe(true);
  });
  it('non perdona i plurali sbagliati', () => {
    expect(verifica('Two men and three womens', ['Two men and three women']).corretto).toBe(false);
    expect(verifica('three boxs', ['three boxes']).corretto).toBe(false);
  });
  it('se la risposta è sbagliata mostra la soluzione più vicina', () => {
    expect(verifica('Hello! How old are you?', ['Hi! How are you?', 'Hello! How are you?']).atteso).toBe('Hello! How are you?');
  });
  it('senza tolleranza (completa la frase) ogni lettera conta', () => {
    expect(verifica('meat', ['meet'], false).corretto).toBe(false);
    expect(verifica('meat', ['meet']).corretto).toBe(true);
  });
  it('non perdona gli errori grammaticali di una lettera', () => {
    expect(verifica('a apple', ['an apple']).corretto).toBe(false);
    expect(verifica('He is Marco and is sister', ['He is Marco and his sister']).corretto).toBe(false);
    expect(verifica('this books', ['these books']).corretto).toBe(false);
    expect(verifica('two womans', ['two women']).corretto).toBe(false);
  });
  it('non perdona due errori o parole mancanti', () => {
    expect(verifica('I from Italy', ['I am from Italy']).corretto).toBe(false);
    expect(verifica('Im form Itlay', ['I am from Italy']).corretto).toBe(false);
  });
  it('la risposta vuota è sbagliata', () => {
    expect(verifica('   ', ['Hello']).corretto).toBe(false);
  });
  it("l'errore tipico italiano resta sbagliato", () => {
    expect(verifica('I have 20 years', ["I'm 20", "I'm 20 years old"]).corretto).toBe(false);
  });
});

describe('completa la frase', () => {
  const accettate = accettateCompleta('I ___ Italian.', ['am']);
  it('basta la parola mancante', () => {
    expect(verifica('am', accettate).corretto).toBe(true);
  });
  it('va bene anche tutta la frase', () => {
    expect(verifica("I'm Italian", accettate).corretto).toBe(true);
  });
  it('la parola sbagliata resta sbagliata', () => {
    expect(verifica('is', accettate).corretto).toBe(false);
  });
});

describe('strumenti', () => {
  it('distanza conta anche le lettere scambiate come un solo errore', () => {
    expect(distanza('italy', 'itlay')).toBe(1);
    expect(distanza('teacher', 'teacher')).toBe(0);
  });
  it('varianti non esplode con molte contrazioni', () => {
    expect(varianti("he's she's it's what's that's where's who's").length).toBeLessThanOrEqual(64);
  });
});

describe('"La mia risposta era giusta"', () => {
  test('la risposta conta giusta, e resta la frase attesa', () => {
    const sbagliata = verifica('I have a sister named Anna', ['I have a sister called Anna.']);
    expect(sbagliata.corretto).toBe(false);
    const tua = accettataDalloStudente(sbagliata);
    expect(tua).toEqual({ corretto: true, quasi: false, atteso: 'I have a sister called Anna.', tua: true });
    // In the session it counts as right first time and does not go back to the end.
    const s = rispondi(nuovaSessione(2), tua.corretto);
    expect(s.coda).toEqual([1]);
    expect(primoColpo(s)).toBe(2);
  });
});
