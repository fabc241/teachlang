import {
  SOGLIA_GIUSTO,
  fraseValutata,
  nienteSentito,
  numeroInLettere,
  paroleDaToken,
  paroleNormali,
  pulisciTrascrizione,
  simili,
  valutaParlato,
  valutaRisposta,
} from '../src/ai/scoring';

const stati = (attesa: string, sentito: string) => valutaParlato(attesa, { testo: sentito }).parole.map((p) => `${p.testo}:${p.stato}`);

describe('Parole normali (come le confronta il punteggio)', () => {
  it('scioglie le contrazioni', () => {
    expect(paroleNormali("I'm Tom.")).toEqual(['i', 'am', 'tom']);
    expect(paroleNormali("She isn't at home")).toEqual(['she', 'is', 'not', 'at', 'home']);
    expect(paroleNormali("We can't, they won't")).toEqual(['we', 'can', 'not', 'they', 'will', 'not']);
    expect(paroleNormali("What's your name? It's Anna's bag")).toEqual(['what', 'is', 'your', 'name', 'it', 'is', 'annas', 'bag']);
  });

  it('scrive i numeri in lettere, come li dice la voce', () => {
    expect(paroleNormali("I'm 25.")).toEqual(['i', 'am', 'twenty', 'five']);
    expect(paroleNormali('twenty-five')).toEqual(['twenty', 'five']);
    expect(numeroInLettere(0)).toBe('zero');
    expect(numeroInLettere(13)).toBe('thirteen');
    expect(numeroInLettere(60)).toBe('sixty');
    expect(numeroInLettere(105)).toBe('one hundred five');
    expect(numeroInLettere(1990)).toBe('nineteen ninety');
    expect(numeroInLettere(2005)).toBe('two thousand five');
    expect(numeroInLettere(2024)).toBe('twenty twenty four');
  });

  it('unifica le grafie diverse', () => {
    expect(paroleNormali('Okay, Mister Hill')).toEqual(['ok', 'mr', 'hill']);
  });

  it('toglie le note di Whisper', () => {
    expect(pulisciTrascrizione('[BLANK_AUDIO]')).toBe('');
    expect(pulisciTrascrizione(' Hello. (coughs) [Music] My name is Anna.')).toBe('Hello. My name is Anna.');
    expect(nienteSentito({ testo: ' [BLANK_AUDIO] ' })).toBe(true);
    expect(nienteSentito({ testo: '...' })).toBe(true);
    expect(nienteSentito({ testo: 'Hi' })).toBe(false);
  });
});

describe('Parole simili (pronuncia sbagliata della stessa parola)', () => {
  it('riconosce singolare/plurale e una lettera diversa', () => {
    expect(simili('book', 'books')).toBe(true);
    expect(simili('three', 'tree')).toBe(true);
    expect(simili('beautiful', 'beatiful')).toBe(true);
  });
  it('non confonde le parole grammaticali corte', () => {
    expect(simili('is', 'i')).toBe(false);
    expect(simili('he', 'she')).toBe(false);
    expect(simili('a', 'an')).toBe(false);
    expect(simili('this', 'these')).toBe(false);
  });
});

describe('Leggi ad alta voce: punteggio parola per parola', () => {
  it('frase detta tutta: 100, tutto verde', () => {
    const p = valutaParlato('How old are you?', { testo: ' How old are you?' });
    expect(p.punteggio).toBe(100);
    expect(p.parole.every((x) => x.stato === 'giusta')).toBe(true);
    expect(fraseValutata(p)).toBe('How old are you?');
  });

  it('non contano maiuscole, punteggiatura, contrazioni e numeri in cifre', () => {
    expect(valutaParlato("I'm twenty-five years old.", { testo: 'I am 25 years old' }).punteggio).toBe(100);
    expect(valutaParlato('I am from Italy.', { testo: "I'm from Italy." }).punteggio).toBe(100);
  });

  it('segna la parola mancante', () => {
    expect(stati('How old are you?', 'How are you?')).toEqual(['How:giusta', 'old:mancante', 'are:giusta', 'you?:giusta']);
    expect(valutaParlato('How old are you?', { testo: 'How are you?' }).punteggio).toBe(75);
  });

  it('segna la parola sbagliata e dice cosa ha sentito', () => {
    const p = valutaParlato('This is my sister.', { testo: 'This is my sitter.' });
    expect(p.parole[3]).toMatchObject({ testo: 'sister.', stato: 'quasi', sentita: 'sitter' });
    const q = valutaParlato('Where are you from?', { testo: 'Were are you from?' });
    expect(q.parole[0]).toMatchObject({ stato: 'quasi', sentita: 'were' });
    const r = valutaParlato('She is a nurse.', { testo: 'She is a doctor.' });
    expect(r.parole[3]).toMatchObject({ stato: 'sbagliata', sentita: 'doctor' });
  });

  it('una contrazione detta a metà è "quasi"', () => {
    expect(stati("I'm Luca.", 'I Luca.')).toEqual(["I'm:quasi", 'Luca.:giusta']);
  });

  it('le parole composte valgono scritte in tutti i modi (mouth-watering / mouthwatering)', () => {
    expect(valutaParlato('Mouth-watering. I could hardly stop eating.', { testo: 'Mouthwatering. I could hardly stop eating.' }).punteggio).toBe(100);
    expect(valutaParlato('Send me an email.', { testo: 'Send me an e-mail.' }).punteggio).toBe(100);
    expect(valutaParlato('Send me an e-mail.', { testo: 'Send me an email.' }).punteggio).toBe(100);
    expect(valutaParlato('I go there every day.', { testo: 'I go there everyday.' }).punteggio).toBe(100);
    expect(valutaParlato('She is my mother-in-law.', { testo: 'She is my motherinlaw.' }).punteggio).toBe(100);
    expect(stati('A well-known actor.', 'A wellknown actor.')).toEqual(['A:giusta', 'well-known:giusta', 'actor.:giusta']);
  });

  it('le parole composte non nascondono una parola mancante', () => {
    expect(valutaParlato('A well-known actor.', { testo: 'A known actor.' }).punteggio).toBeLessThan(85);
    expect(valutaParlato('I go there every day.', { testo: 'I go there every.' }).punteggio).toBeLessThan(100);
  });

  it('le parole in più non tolgono punti', () => {
    const p = valutaParlato('Nice to meet you.', { testo: 'Uh, nice to meet you, yes.' });
    expect(p.punteggio).toBe(100);
  });

  it('frase quasi tutta sbagliata: punteggio basso', () => {
    const p = valutaParlato('Good morning, my name is Emma.', { testo: 'Hello everybody.' });
    expect(p.punteggio).toBeLessThan(30);
    expect(p.parole.filter((x) => x.stato === 'mancante' || x.stato === 'sbagliata').length).toBeGreaterThanOrEqual(5);
  });

  it('niente sentito: tutto mancante, 0', () => {
    const p = valutaParlato('Hello!', { testo: '' });
    expect(p.punteggio).toBe(0);
    expect(p.parole[0].stato).toBe('mancante');
  });

  it('la punteggiatura isolata non conta', () => {
    const p = valutaParlato('Hello – goodbye!', { testo: 'Hello goodbye' });
    expect(p.punteggio).toBe(100);
    expect(p.totale).toBe(2);
    expect(p.parole[1]).toMatchObject({ testo: '–', segno: true });
  });

  it('una parola sentita con poca sicurezza diventa "quasi"', () => {
    const parole = paroleDaToken([
      { text: '[_BEG_]', probability: 1 },
      { text: ' My', probability: 0.98 },
      { text: ' bro', probability: 0.9 },
      { text: 'ther', probability: 0.2 },
      { text: ' is', probability: 0.95 },
      { text: ' tall', probability: 0.9 },
      { text: '.', probability: 0.9 },
    ]);
    expect(parole.map((p) => p.testo)).toEqual(['My', 'brother', 'is', 'tall.']);
    expect(parole[1].probabilita).toBe(0.2);
    const p = valutaParlato('My brother is tall.', { testo: 'My brother is tall.', parole });
    expect(p.parole.map((x) => x.stato)).toEqual(['giusta', 'quasi', 'giusta', 'giusta']);
    expect(p.punteggio).toBe(88);
  });

  it('soglia: una parola su quattro mancante non basta, una su dieci sì', () => {
    expect(valutaParlato('How old are you?', { testo: 'How are you?' }).punteggio).toBeLessThan(SOGLIA_GIUSTO);
    expect(
      valutaParlato('My mother is sixty and my father is sixty five.', { testo: 'My mother is sixty and father is sixty five.' }).punteggio,
    ).toBeGreaterThanOrEqual(SOGLIA_GIUSTO);
  });
});

describe('Rispondi a voce: risposte con *', () => {
  const accettate = ['My name is *.', "I'm *.", '*.'];

  it('il * prende il nome detto dallo studente', () => {
    const p = valutaRisposta(['My name is *.', "I'm *."], { testo: 'My name is Sarah.' });
    expect(p.punteggio).toBe(100);
    expect(p.risposta).toBe('My name is *.');
    expect(fraseValutata(p)).toBe('My name is Sarah.');
  });

  it('accetta anche la forma breve', () => {
    expect(valutaRisposta(accettate, { testo: "I'm Marco." }).punteggio).toBe(100);
  });

  it('il * da solo non accetta il silenzio', () => {
    expect(valutaRisposta(['*.'], { testo: '' }).punteggio).toBe(0);
  });

  it('una risposta sbagliata ha un punteggio basso', () => {
    const p = valutaRisposta(["I'm * years old.", "I'm *."], { testo: 'I live in Rome.' });
    expect(p.punteggio).toBeLessThan(SOGLIA_GIUSTO);
  });

  it('il # accetta solo un numero', () => {
    const accettate = ["I'm # years old.", "I'm #."];
    expect(valutaRisposta(accettate, { testo: "I'm 25." }).punteggio).toBe(100);
    expect(fraseValutata(valutaRisposta(accettate, { testo: "I'm twenty-five." }))).toBe("I'm twenty-five.");
    expect(valutaRisposta(accettate, { testo: "I'm Sarah." }).punteggio).toBeLessThan(SOGLIA_GIUSTO);
  });

  it('un numero va bene detto in cifre o in lettere', () => {
    expect(valutaRisposta(["I'm * years old.", "I'm *."], { testo: "I'm 30 years old." }).punteggio).toBe(100);
  });

  it('una parola del modello mancante abbassa il punteggio', () => {
    const p = valutaRisposta(["Yes, I am.", "No, I'm not."], { testo: 'Yes, I.' });
    expect(p.risposta).toBe('Yes, I am.');
    expect(p.parole.find((x) => x.testo === 'am.')?.stato).toBe('mancante');
  });
});
