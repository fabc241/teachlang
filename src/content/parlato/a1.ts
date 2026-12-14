import type { Esercizio, Parlato } from '../tipi';

// Speaking A1 — one set for each half of units 1 and 2, with the words and grammar of the lessons.
// Each set: six sentences to read aloud and three questions to answer aloud.
//
// In the accepted answers: * = any word (a name), # = a number.
// Contractions and full forms count the same (I'm = I am), numbers also in digits.
// To fix a sentence just edit it here.

type SenzaId<T> = T extends unknown ? Omit<T, 'id'> : never;

function parlato(id: string, dati: Omit<Parlato, 'id' | 'esercizi' | 'livello'>, esercizi: SenzaId<Esercizio>[]): Parlato {
  return { id, livello: 'A1', ...dati, esercizi: esercizi.map((e, i) => ({ ...e, id: `${id}-e${i + 1}` }) as Esercizio) };
}

const DI_SI = 'Rispondi di sì.';
const DI_NO = 'Rispondi di no.';

export const PARLATI_A1: Parlato[] = [
  parlato(
    'a1-par-1',
    { titolo: 'Piacere!', descrizione: 'Saluta, di\' come ti chiami e quanti anni hai.', unitaId: 'a1-u1' },
    [
      { tipo: 'leggi', testo: 'Good morning!', traduzione: 'Buongiorno!' },
      { tipo: 'leggi', testo: 'Hello, my name is Anna.', traduzione: 'Ciao, mi chiamo Anna.' },
      { tipo: 'leggi', testo: 'Nice to meet you.', traduzione: 'Piacere di conoscerti.' },
      { tipo: 'leggi', testo: 'How old are you?', traduzione: 'Quanti anni hai?' },
      { tipo: 'leggi', testo: "I'm twenty-five years old.", traduzione: 'Ho venticinque anni.' },
      { tipo: 'leggi', testo: 'See you tomorrow!', traduzione: 'A domani!' },
      {
        tipo: 'rispondi',
        domanda: "What's your name?",
        traduzione: 'Come ti chiami?',
        suggerimento: 'Di\' come ti chiami.',
        risposte: ['My name is *.', "I'm *.", "It's *."],
        esempio: 'My name is Anna.',
      },
      {
        tipo: 'rispondi',
        domanda: 'How old are you?',
        traduzione: 'Quanti anni hai?',
        suggerimento: 'Di\' quanti anni hai.',
        risposte: ["I'm # years old.", "I'm #.", 'I am # years old.'],
        esempio: "I'm twenty-five years old.",
        spiegazione: 'In inglese l\'età si dice con il verbo essere: I\'m 25, non "I have 25 years".',
      },
      {
        tipo: 'rispondi',
        domanda: 'Hi! How are you?',
        traduzione: 'Ciao! Come stai?',
        suggerimento: 'Rispondi che stai bene e ringrazia.',
        risposte: ["I'm fine, thank you.", "I'm fine, thanks.", 'Fine, thanks.', 'Fine, thank you.', "I'm good, thanks.", "I'm very well, thank you."],
        esempio: "I'm fine, thank you.",
      },
    ],
  ),
  parlato(
    'a1-par-2',
    { titolo: 'Di dove sei?', descrizione: 'Il verbo essere: di\' chi sei e da dove vieni.', unitaId: 'a1-u1' },
    [
      { tipo: 'leggi', testo: "I'm from Italy.", traduzione: 'Vengo dall\'Italia.' },
      { tipo: 'leggi', testo: 'We are students.', traduzione: 'Siamo studenti.' },
      { tipo: 'leggi', testo: "He isn't at home.", traduzione: 'Non è a casa.' },
      { tipo: 'leggi', testo: 'Are you tired?', traduzione: 'Sei stanco?' },
      { tipo: 'leggi', testo: 'They are from Spain.', traduzione: 'Vengono dalla Spagna.' },
      { tipo: 'leggi', testo: 'Is it expensive?', traduzione: 'È caro?' },
      {
        tipo: 'rispondi',
        domanda: 'Where are you from?',
        traduzione: 'Di dove sei?',
        suggerimento: 'Di\' che vieni dall\'Italia.',
        risposte: ["I'm from Italy.", "I'm Italian.", 'From Italy.'],
        esempio: "I'm from Italy.",
      },
      {
        tipo: 'rispondi',
        domanda: 'Are you a student?',
        traduzione: 'Sei uno studente?',
        suggerimento: `${DI_SI} Usa la risposta breve.`,
        risposte: ['Yes, I am.', "Yes, I'm a student.", 'Yes, I am a student.'],
        esempio: 'Yes, I am.',
        spiegazione: 'Alla domanda con il verbo essere si risponde con la forma breve: "Yes, I am." (non "Yes, I\'m").',
      },
      {
        tipo: 'rispondi',
        domanda: 'Are you English?',
        traduzione: 'Sei inglese?',
        suggerimento: `${DI_NO} Poi di\' che sei italiano.`,
        risposte: ["No, I'm not. I'm Italian.", "No, I'm Italian."],
        esempio: "No, I'm not. I'm Italian.",
      },
    ],
  ),
  parlato(
    'a1-par-3',
    { titolo: 'Cose e persone', descrizione: 'A, an, il plurale, this e that.', unitaId: 'a1-u2' },
    [
      { tipo: 'leggi', testo: 'An apple and an egg.', traduzione: 'Una mela e un uovo.' },
      { tipo: 'leggi', testo: "She's a doctor.", traduzione: 'È medico.' },
      { tipo: 'leggi', testo: 'Two children and three women.', traduzione: 'Due bambini e tre donne.' },
      { tipo: 'leggi', testo: 'This is my phone.', traduzione: 'Questo è il mio telefono.' },
      { tipo: 'leggi', testo: 'Those shoes are beautiful.', traduzione: 'Quelle scarpe sono bellissime.' },
      { tipo: 'leggi', testo: 'These books are new.', traduzione: 'Questi libri sono nuovi.' },
      {
        tipo: 'rispondi',
        domanda: "What's this?",
        traduzione: 'Che cos\'è questo?',
        suggerimento: 'Di\' che è una penna.',
        risposte: ["It's a pen.", 'This is a pen.', 'A pen.'],
        esempio: "It's a pen.",
      },
      {
        tipo: 'rispondi',
        domanda: 'Is that your bag?',
        traduzione: 'Quella è la tua borsa?',
        suggerimento: DI_SI,
        risposte: ['Yes, it is.', "Yes, it's my bag.", "Yes, that's my bag."],
        esempio: 'Yes, it is.',
      },
      {
        tipo: 'rispondi',
        domanda: 'Are these your keys?',
        traduzione: 'Queste sono le tue chiavi?',
        suggerimento: DI_NO,
        risposte: ["No, they aren't.", "No, they're not.", "No, they aren't my keys."],
        esempio: "No, they aren't.",
        spiegazione: 'Keys è plurale: nella risposta breve si usa they, non it.',
      },
    ],
  ),
  parlato(
    'a1-par-4',
    { titolo: 'La mia famiglia', descrizione: 'My, his, her, our, their: parla della tua famiglia.', unitaId: 'a1-u2' },
    [
      { tipo: 'leggi', testo: 'This is my family.', traduzione: 'Questa è la mia famiglia.' },
      { tipo: 'leggi', testo: 'My sister is a nurse.', traduzione: 'Mia sorella fa l\'infermiera.' },
      { tipo: 'leggi', testo: 'His name is Marco.', traduzione: 'Lui si chiama Marco.' },
      { tipo: 'leggi', testo: 'Her brother is twenty.', traduzione: 'Suo fratello (di lei) ha vent\'anni.' },
      { tipo: 'leggi', testo: 'Our parents are at home.', traduzione: 'I nostri genitori sono a casa.' },
      { tipo: 'leggi', testo: 'Their daughter is six.', traduzione: 'La loro figlia ha sei anni.' },
      {
        tipo: 'rispondi',
        domanda: "What's your mother's name?",
        traduzione: 'Come si chiama tua madre?',
        suggerimento: 'Di\' come si chiama tua madre.',
        risposte: ['Her name is *.', "My mother's name is *.", "She's *.", "It's *."],
        esempio: 'Her name is Maria.',
        spiegazione: 'Per una donna si usa her: her name (il suo nome, di lei).',
      },
      {
        tipo: 'rispondi',
        domanda: 'How old is your father?',
        traduzione: 'Quanti anni ha tuo padre?',
        suggerimento: 'Di\' quanti anni ha tuo padre.',
        risposte: ["He's # years old.", "He's #.", 'He is # years old.', "My father is #."],
        esempio: "He's sixty years old.",
      },
      {
        tipo: 'rispondi',
        domanda: 'Is your mother a teacher?',
        traduzione: 'Tua madre è un\'insegnante?',
        suggerimento: `${DI_NO} Poi di\' che è medico.`,
        risposte: ["No, she isn't. She's a doctor.", "No, she's a doctor.", "No, she isn't a teacher. She's a doctor."],
        esempio: "No, she isn't. She's a doctor.",
      },
    ],
  ),
];
