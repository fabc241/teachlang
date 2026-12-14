import { SCHEDE, TRACCE } from '../src/content';
import { frasiInglesi } from '../src/content/frasi';
import { estraiJson, oggettiCompleti } from '../src/ai/json';
import { REGOLE, erroriDalleRegole } from '../src/ai/regole';
import {
  applicaCorrezioni,
  contaParole,
  controllaCorrezione,
  leggiCorrezione,
  leggiSpiegazioni,
  pezziCorretti,
  testoCorrettoParziale,
  testoValido,
  trovaNelTesto,
  votoDaErrori,
} from '../src/ai/scrittura';
import type { Livello } from '../src/content';

type Atteso = { originale: string; deve: string[] };
type Caso = { id: number; livello: Livello; testo: string; errori: Atteso[]; facoltativi?: string[] };
const CASI: Caso[] = [...require('../tools/eval/testi-scrittura.json'), ...require('../tools/eval/testi-scrittura-2.json')];
/** The model's real answers on the Mac (tools/eval/scrittura-eval.ts): the app's checks run on them. */
const SALVATE: { caso: Caso; grezza: string }[] = [
  ...require('../tools/eval/results/scrittura-eval.json'),
  ...require('../tools/eval/results/scrittura-2-eval.json'),
];

const norm = (t: string) => t.toLowerCase().replace(/[‘’ʼ`´]/g, "'").replace(/\s+/g, ' ');
const sovrappone = (a: { inizio: number; fine: number }, b: { inizio: number; fine: number }) => a.inizio < b.fine && b.inizio < a.fine;

/** Expected errors found and corrected properly, and extra corrections (on correct text). */
function misura(caso: Caso, testoCorretto: string | null) {
  const c = controllaCorrezione(caso.testo, testoCorretto, SCHEDE, caso.livello);
  let giusti = 0;
  const attesi = caso.errori.map((a) => trovaNelTesto(caso.testo, a.originale)!);
  caso.errori.forEach((a, i) => {
    const e = c.errori.find((x) => sovrappone(x, attesi[i]));
    if (!e) return;
    const intorno = norm(applicaCorrezioni(caso.testo, [e]).slice(Math.max(0, e.inizio - 30), e.inizio + e.corretto.length + 30));
    if (a.deve.some((d) => intorno.includes(norm(d)))) giusti++;
  });
  const facoltativi = (caso.facoltativi ?? []).map((f) => trovaNelTesto(caso.testo, f)).filter((p) => p !== null);
  const inPiu = c.errori.filter((e) => !attesi.some((a) => sovrappone(e, a)) && !facoltativi.some((f) => sovrappone(e, f)));
  return { c, giusti, inPiu };
}

describe('regole della correzione', () => {
  test('nessun errore segnato nelle frasi giuste del corso', () => {
    const falsi = frasiInglesi('C2').filter((f) => erroriDalleRegole(f).length);
    expect(falsi).toEqual([]);
  });

  test('nessun errore negli esempi delle tracce', () => {
    for (const t of TRACCE) expect(erroriDalleRegole(t.esempio).map((e) => e.regola.id)).toEqual([]);
  });

  test('nessun errore segnato in frasi giuste fatte apposta per ingannare le regole', () => {
    // Correct sentences that look like B1 and B2 errors (would be happy, did you use to, since yesterday…).
    const GIUSTE = [
  "I'd tell him the truth.", 'We have swim lessons on Monday.', 'I have leave until Monday.', 'Have you ever been to London?',
  'I have had a cold since yesterday.', "I've lived here for ten years, and two years ago I got married.", 'I have booked a hotel for 2027.',
  "Haven't you finished already?", 'If you have time, I would recommend the museum.', 'If you have any questions, I would be happy to help.',
  'If I have time, I will call you.', 'This knife is used to cut bread.', 'Did you use to smoke?', "Where didn't you use to go?",
  'I enjoy travel and good food.', 'It was late, so a taxi was the best idea.', 'Rome, which is beautiful, is my favourite city.',
  'The man who lives next door is a doctor.', "I wonder whether she's coming.", "I'm Italian, aren't I?", "She's Italian, isn't she?",
  'Although the rain was heavy, we went out.', 'Although it was raining, we went out.', 'They accused him of lying.',
  'This letter was written from London.', 'The idea was build a school.', 'The house was sold in 2010.', 'It is said that he is rich.',
  'He has a slim build.', 'I had my hair cut.', 'I had my car washed.', "I'm used to it.", "Hurry up, or we'll miss the bus.",
  'Take an umbrella, unless you want to get wet.', "I'll come unless it rains.", 'It was so good.', 'She said that she was busy.',
  'He told me to wait.', 'I made a mistake.', 'Do mistakes matter?', 'I was asleep.', 'While the film was on, I fell asleep.',
  'I read while the kids slept.', 'I fell asleep while watching the film.', 'The book which I read was great.',
  'We have been friends since 2010.', 'He has worked there for two years.', 'I have done it.', 'Have you had lunch?',
  'I have just seen him.', 'Have you got a pen?', 'Has he come yet?', 'I have to go.', 'Say hi to my parents, that\'s all.',
  'I wish I had more time.', 'I enjoy go-karting.', 'Never mind, go home.', 'I look forward to it.', 'If I were you, I would go.',
  'When we arrived, the film had started.', 'She has left. She left two hours ago.', "I've been to Paris three times, the last time two years ago.",
  "I've been waiting since 9.", 'I have lived in Rome since 2010.', 'The things I had I spent.', 'Had I known, I would have come.',
  'I would have liked to come.', 'You should have seen it.', 'We will have dinner at eight.', "I'll have fish, please.",
  "I'm afraid that is not possible.", 'Would you mind opening the window?', 'The more you study, the more you learn.',
  'We took a three-hour flight.', 'He is a five-year-old boy.', 'It is no use complaining.', 'I can hardly see.',
  'She gazed at the stars for hours.', 'She glanced at her watch for a second.', 'Someone stole my phone.', 'He robbed a bank.',
  'You must comply with the rules.', 'There was a rise in prices.', 'I am writing to enquire about the course.',
  'The plan is expensive, but it is worth it.', 'It is expensive; however, it is worth it.', 'I do not agree with you.',
  'However it is done, it costs money.', 'The weather will affect the match.', 'It had a good effect on him.',
  "I don't smoke, and neither does my brother.", "She isn't a doctor, and neither is he.", 'I am not sure I agree.',
    'The children enjoy dance and music.', 'I went to bed while my wife was reading.', 'Marco, who is my brother, lives in Milan.',
  'My father, which is strange, never cooks.', 'I have never eaten sushi.', 'We have known each other since we were kids.',
  'She is used to working at night.', 'He got used to it.', 'It is a good film, so a lot of people watch it.',
  'They were said to be rich.', 'This bag belongs to my sister.', 'I had my car repaired yesterday.', 'Did you do the shopping?',
  'I did my homework.', 'They do a lot of sport.', 'Why do mistakes happen?',
  // C1: correct sentences close to C1 errors (inversion, emphasis, would rather, as if, need + -ing…).
  'What I need is a long holiday.', 'What I need are some new shoes.', 'Rarely does she complain.', 'Never have I seen this.',
  'She does speak French.', 'It does matter.', 'Did you see it?', "He didn't go.", "I'd rather go home.", "I'd rather you didn't smoke.",
  "I'd like it if you came.", "It's time to go.", "It's time we went home.", 'He talks as if he knew everything.',
  'He is likely to be late.', 'He will probably be late.', 'I knew he would be late.', 'She said she will call tomorrow.',
  'Having lunch with you was fun.', 'Having finished the work, I went home.', "Don't sing so loud.", "Don't bring anything.",
  'Not knowing the way, we got lost.', 'The car needs cleaning.', 'The grass needs to be cut.', 'There was heavy rain.',
  'Instead of going out, we stayed in.', 'Before you go, call me.', 'After work, I go to the gym.', 'She came up to me and smiled.',
  'She came up with a great idea.', 'We ran out of milk.', 'Thank you for your kindness.', 'Thank you for your help.',
  'It cost an arm and a leg.', 'It is impossible to park here.', 'It should have been done yesterday.',
    ];
    expect(GIUSTE.filter((f) => erroriDalleRegole(f).length)).toEqual([]);
  });

  test('le correzioni dopo have, be, wish non hanno la spiegazione del past simple', () => {
    const casi: [string, string, string][] = [
      ['If I had seen him, I would have tell him.', 'If I had seen him, I would have told him.', 'participio-modale'],
      ['I wish I have more time.', 'I wish I had more time.', 'wish'],
      ['It is say that he is very rich.', 'It is said that he is very rich.', 'passivo'],
      ['You should have call me.', 'You should have called me.', 'participio-modale'],
      ['When we arrived, the train has left.', 'When we arrived, the train had left.', 'past-perfect'],
      ['I wonder that she is coming.', 'I wonder if she is coming.', 'wonder-if'],
    ];
    for (const [testo, corretto, regola] of casi) {
      const c = controllaCorrezione(testo, corretto, SCHEDE, 'B2');
      expect(c.errori).toHaveLength(1);
      expect(c.errori[0].spiegazione).toBe(REGOLE.find((r) => r.id === regola)!.spiegazione);
    }
  });

  test('trova gli errori tipici', () => {
    const casi: [string, string][] = [
      ['I have 25 years.', 'eta'],
      ['She have a dog.', 'terza-persona'],
      ['I have two child.', 'plurale-numero'],
      ['I am a engineer.', 'a-an'],
    ];
    for (const [frase, regola] of casi) expect(erroriDalleRegole(frase).map((e) => e.regola.id)).toContain(regola);
  });
});

describe('correzione: controlli dell\'app', () => {
  test('sulle risposte salvate del modello: trova quasi tutti gli errori attesi e nessuna correzione in più', () => {
    let attesi = 0;
    let giusti = 0;
    const inPiu: string[] = [];
    for (const { caso, grezza } of SALVATE) {
      let corretto: string | null = null;
      try {
        corretto = leggiCorrezione(grezza);
      } catch {}
      const m = misura(caso, corretto);
      attesi += caso.errori.length;
      giusti += m.giusti;
      inPiu.push(...m.inPiu.map((e) => `${caso.id}: ${e.originale} → ${e.corretto}`));
    }
    expect(inPiu).toEqual([]);
    expect(giusti / attesi).toBeGreaterThanOrEqual(0.95);
  });

  test('solo regole (il modello non risponde): niente correzioni sbagliate', () => {
    for (const caso of CASI) {
      const m = misura(caso, null);
      expect(m.c.soloRegole).toBe(true);
      expect(m.inPiu.map((e) => `${caso.id}: ${e.originale}`)).toEqual([]);
    }
  });

  test('un testo riscritto dal modello non si usa (solo regole)', () => {
    const c = controllaCorrezione('I have 25 years and I like pizza very much.', 'Pizza is my favourite food and I am young.', SCHEDE, 'A1');
    expect(c.soloRegole).toBe(true);
    expect(c.errori.map((e) => e.originale)).toEqual(['I have 25 years']);
  });

  test('una regola e il modello che correggono lo stesso errore in due modi non si sommano', () => {
    // The rule covers the whole chunk: "during the film" stays, not "during the film was on".
    let c = controllaCorrezione('I fell asleep while the film.', 'I fell asleep while the film was on.', SCHEDE, 'B1');
    expect(c.testoCorretto).toBe('I fell asleep during the film.');
    // The model corrected the first part (if + past): the rule does not add "will".
    c = controllaCorrezione('If I see him, I would tell him.', 'If I saw him, I would tell him.', SCHEDE, 'B1');
    expect(c.testoCorretto).toBe('If I saw him, I would tell him.');
    c = controllaCorrezione('If I see him, I would tell him.', 'If I see him, I would tell him.', SCHEDE, 'B1');
    expect(c.testoCorretto).toBe('If I see him, I will tell him.');
  });

  test('le spiegazioni delle regole sono quelle verificate, quelle del modello sono segnate', () => {
    const c = controllaCorrezione('My sister have a cat.', 'My sister has a cat.', SCHEDE, 'A1');
    expect(c.errori).toHaveLength(1);
    expect(c.errori[0]).toMatchObject({ originale: 'have', corretto: 'has', fonte: 'regola' });
    expect(c.errori[0].spiegazione.length).toBeGreaterThan(10);
  });
});

describe('voto, testo e JSON', () => {
  test('voto dagli errori ogni 10 parole', () => {
    expect(votoDaErrori(0, 30)).toBe(10);
    expect(votoDaErrori(1, 20)).toBe(8);
    expect(votoDaErrori(2, 20)).toBe(7);
    expect(votoDaErrori(20, 20)).toBe(3);
  });

  test('pezzi e correzioni applicate', () => {
    const testo = 'I am a engineer.';
    const errori = [{ inizio: 5, fine: 6, corretto: 'an' }];
    expect(applicaCorrezioni(testo, errori)).toBe('I am an engineer.');
    expect(pezziCorretti(testo, errori)).toEqual([{ testo: 'I am ' }, { testo: 'a', errore: 0 }, { testo: ' engineer.' }]);
  });

  test('testo valido: abbastanza parole, in inglese', () => {
    expect(testoValido('Hello there')).toBe('corto');
    expect(testoValido('Ciao, mi chiamo Anna e sono di Roma.')).toBe('italiano');
    expect(testoValido('Hello, my name is Anna and I am from Rome.')).toBe('ok');
    expect(contaParole('  I am  - 25 ')).toBe(3);
  });

  test('JSON: oggetto in mezzo al testo, parziale in streaming, schema sbagliato', () => {
    expect(estraiJson('ecco: {"a": "}{"} fine')).toEqual({ a: '}{' });
    expect(oggettiCompleti('{"frasi":[{"en":"Hi."},{"en":"Ye', 'frasi')).toEqual([{ en: 'Hi.' }]);
    expect(testoCorrettoParziale('{"testoCorretto": "I am an eng')).toBe('I am an eng');
    expect(() => leggiCorrezione('{"testo": "x"}')).toThrow();
    expect(() => leggiSpiegazioni('{"spiegazioni": ["a"]}', 2)).toThrow();
  });
});
