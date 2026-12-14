import type { Ascolto, Esercizio, RigaDialogo } from '../tipi';

// Listening A1 — one set for each half of units 1 and 2, with the words and grammar of the lessons.
// Each set: dictations, "listen and choose" and a dialogue with three questions.
// To fix a sentence just edit it here: the voice re-reads it by itself (the old audio is no longer used).

type SenzaId<T> = T extends unknown ? Omit<T, 'id'> : never;

function ascolto(id: string, dati: Omit<Ascolto, 'id' | 'esercizi' | 'livello'>, esercizi: SenzaId<Esercizio>[]): Ascolto {
  return { id, livello: 'A1', ...dati, esercizi: esercizi.map((e, i) => ({ ...e, id: `${id}-e${i + 1}` }) as Esercizio) };
}

const DIALOGO = 'Ascolta il dialogo e rispondi.';
const CHE_COSA_VUOL_DIRE = 'Che cosa vuol dire?';
const RISPOSTA_GIUSTA = 'Qual è la risposta giusta?';

const presentazioni: RigaDialogo[] = [
  { chi: 'Tom', voce: 'uomo', en: "Hi! I'm Tom. What's your name?", it: 'Ciao! Sono Tom. Come ti chiami?' },
  { chi: 'Anna', voce: 'donna', en: 'Hello, Tom. My name is Anna.', it: 'Ciao, Tom. Mi chiamo Anna.' },
  { chi: 'Tom', voce: 'uomo', en: 'Nice to meet you, Anna. How old are you?', it: 'Piacere, Anna. Quanti anni hai?' },
  { chi: 'Anna', voce: 'donna', en: "I'm twenty-two. And you?", it: 'Ho ventidue anni. E tu?' },
  { chi: 'Tom', voce: 'uomo', en: "I'm twenty-five.", it: 'Ho venticinque anni.' },
  { chi: 'Anna', voce: 'donna', en: "Oh, I'm late! Goodbye, Tom. See you later!", it: 'Oh, sono in ritardo! Ciao, Tom. A dopo!' },
];

const primoGiorno: RigaDialogo[] = [
  { chi: 'Emma', voce: 'donna', en: "Good morning! I'm your teacher. My name is Emma Clark.", it: 'Buongiorno! Sono la vostra insegnante. Mi chiamo Emma Clark.' },
  { chi: 'Luca', voce: 'uomo', en: "Good morning! I'm Luca. I'm from Italy.", it: "Buongiorno! Sono Luca. Vengo dall'Italia." },
  { chi: 'Emma', voce: 'donna', en: 'Welcome, Luca! Are you from Rome?', it: 'Benvenuto, Luca! Sei di Roma?' },
  { chi: 'Luca', voce: 'uomo', en: "No, I'm not. I'm from Naples.", it: 'No. Sono di Napoli.' },
  { chi: 'Emma', voce: 'donna', en: 'And are you a student?', it: 'E sei uno studente?' },
  { chi: 'Luca', voce: 'uomo', en: "No, I'm a doctor.", it: 'No, sono medico.' },
];

const diChiE: RigaDialogo[] = [
  { chi: 'Sara', voce: 'donna', en: 'Excuse me, is this your bag?', it: 'Scusi, questa è la sua borsa?' },
  { chi: 'Mr Hill', voce: 'uomo', en: "No, it isn't. My bag is red. That's my bag, on the chair.", it: 'No. La mia borsa è rossa. Quella è la mia borsa, sulla sedia.' },
  { chi: 'Sara', voce: 'donna', en: 'Oh! And these keys? Are they your keys?', it: 'Ah! E queste chiavi? Sono le sue chiavi?' },
  { chi: 'Mr Hill', voce: 'uomo', en: 'Yes, they are! Thank you very much.', it: 'Sì! Grazie mille.' },
  { chi: 'Sara', voce: 'donna', en: "You're welcome.", it: 'Prego.' },
];

const laFoto: RigaDialogo[] = [
  { chi: 'Marco', voce: 'uomo', en: 'Look, this is a photo of my family.', it: 'Guarda, questa è una foto della mia famiglia.' },
  { chi: 'Kate', voce: 'donna', en: 'Oh, nice! Who is that woman?', it: 'Che bella! Chi è quella donna?' },
  { chi: 'Marco', voce: 'uomo', en: "That's my sister, Giulia. She's a teacher.", it: "È mia sorella, Giulia. Fa l'insegnante." },
  { chi: 'Kate', voce: 'donna', en: 'And are those your parents?', it: 'E quelli sono i tuoi genitori?' },
  { chi: 'Marco', voce: 'uomo', en: 'Yes, they are. My mother is sixty and my father is sixty-five.', it: "Sì. Mia madre ha sessant'anni e mio padre sessantacinque." },
  { chi: 'Kate', voce: 'donna', en: 'And who is the little boy?', it: 'E chi è il bambino?' },
  { chi: 'Marco', voce: 'uomo', en: "He's Luca, my sister's son. He's six.", it: 'È Luca, il figlio di mia sorella. Ha sei anni.' },
];

export const ASCOLTI_A1: Ascolto[] = [
  ascolto(
    'a1-asc-1',
    { titolo: 'Ciao, come stai?', descrizione: 'Saluti, nomi ed età. Un dialogo: Tom e Anna si conoscono.', unitaId: 'a1-u1' },
    [
      { tipo: 'dettato', testo: 'Good morning!', traduzione: 'Buongiorno!' },
      {
        tipo: 'ascolta',
        audio: 'Nice to meet you.',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Piacere di conoscerti.', 'Ci vediamo domani.', 'Come stai?'],
        corretta: 0,
      },
      { tipo: 'dettato', testo: 'My name is Anna.', traduzione: 'Mi chiamo Anna.' },
      {
        tipo: 'ascolta',
        audio: 'How are you?',
        voce: 'uomo',
        domanda: RISPOSTA_GIUSTA,
        opzioni: ["I'm fine, thanks.", "I'm Anna.", "I'm twenty."],
        corretta: 0,
        spiegazione: '"How are you?" vuol dire "Come stai?".',
      },
      {
        tipo: 'ascolta',
        audio: 'How old are you?',
        opzioni: ['How old are you?', 'How are you?', 'Who are you?'],
        corretta: 0,
        spiegazione: '"How old are you?" = "Quanti anni hai?".',
      },
      { tipo: 'dettato', testo: 'See you tomorrow.', traduzione: 'A domani.', voce: 'uomo' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: presentazioni, domanda: 'Quanti anni ha Anna?', opzioni: ['22', '25', '20'], corretta: 0 },
      { tipo: 'ascolta', consegna: DIALOGO, audio: presentazioni, domanda: 'Quanti anni ha Tom?', opzioni: ['22', '25', '24'], corretta: 1 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: presentazioni,
        domanda: 'Che cosa dice Anna alla fine?',
        opzioni: ['A dopo!', 'A domani!', 'Buonanotte!'],
        corretta: 0,
        spiegazione: '"See you later" = "A dopo".',
      },
    ],
  ),
  ascolto(
    'a1-asc-2',
    { titolo: 'Di dove sei?', descrizione: 'Il verbo essere, le domande e le nazionalità. Un dialogo: il primo giorno di corso.', unitaId: 'a1-u1' },
    [
      { tipo: 'dettato', testo: "I'm from Italy.", traduzione: "Vengo dall'Italia." },
      {
        tipo: 'ascolta',
        audio: "She's from Spain.",
        voce: 'uomo',
        opzioni: ["She's from Spain.", "He's from Spain.", "She's in Spain."],
        corretta: 0,
      },
      { tipo: 'dettato', testo: "We aren't English.", traduzione: 'Non siamo inglesi.' },
      {
        tipo: 'ascolta',
        audio: 'Are you a teacher?',
        domanda: RISPOSTA_GIUSTA,
        opzioni: ['Yes, I am.', "Yes, I'm.", 'Yes, I are.'],
        corretta: 0,
        spiegazione: 'Nelle risposte brevi non si usa la forma contratta: "Yes, I am."',
      },
      {
        tipo: 'ascolta',
        audio: 'Where are you from?',
        voce: 'uomo',
        domanda: 'Che cosa ti chiede?',
        opzioni: ['Di dove sei?', 'Dove sei?', 'Come stai?'],
        corretta: 0,
        spiegazione: '"Where are you?" = "Dove sei?". Con "from" alla fine: "Di dove sei?".',
      },
      { tipo: 'dettato', testo: 'Is he your friend?', traduzione: 'È tuo amico?', voce: 'uomo' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: primoGiorno, domanda: 'Di dov\'è Luca?', opzioni: ['Di Napoli', 'Di Roma', 'Di Londra'], corretta: 0 },
      { tipo: 'ascolta', consegna: DIALOGO, audio: primoGiorno, domanda: 'Che lavoro fa Luca?', opzioni: ['Il medico', 'Lo studente', "L'insegnante"], corretta: 0 },
      { tipo: 'ascolta', consegna: DIALOGO, audio: primoGiorno, domanda: 'Chi è Emma Clark?', opzioni: ["L'insegnante", 'Una studentessa', 'Un medico'], corretta: 0 },
    ],
  ),
  ascolto(
    'a1-asc-3',
    { titolo: 'Questo e quello', descrizione: 'Articoli, plurali, this e that. Un dialogo: di chi è questa borsa?', unitaId: 'a1-u2' },
    [
      { tipo: 'dettato', testo: "It's an apple.", traduzione: 'È una mela.' },
      {
        tipo: 'ascolta',
        audio: 'These are my books.',
        opzioni: ['These are my books.', 'This is my book.', 'Those are my books.'],
        corretta: 0,
      },
      { tipo: 'dettato', testo: 'The children are at school.', traduzione: 'I bambini sono a scuola.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: 'Is that your phone?',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Quello è il tuo telefono?', 'Questo è il tuo telefono?', "Dov'è il tuo telefono?"],
        corretta: 0,
        spiegazione: '"that" = quello (lontano), "this" = questo (vicino).',
      },
      {
        tipo: 'ascolta',
        audio: 'Two women and a man.',
        voce: 'uomo',
        opzioni: ['Two women and a man.', 'A woman and two men.', 'Two men and a woman.'],
        corretta: 0,
        spiegazione: 'woman → women, man → men: plurali irregolari.',
      },
      { tipo: 'dettato', testo: 'Those people are tourists.', traduzione: 'Quelle persone sono turisti.' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: diChiE, domanda: "Di che colore è la borsa dell'uomo?", opzioni: ['Rossa', 'Nera', 'Blu'], corretta: 0 },
      { tipo: 'ascolta', consegna: DIALOGO, audio: diChiE, domanda: "Dov'è la borsa dell'uomo?", opzioni: ['Sulla sedia', 'Sul tavolo', 'Per terra'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: diChiE,
        domanda: "Che cosa trova Sara che è dell'uomo?",
        opzioni: ['Le chiavi', 'Una borsa', 'Un telefono'],
        corretta: 0,
      },
    ],
  ),
  ascolto(
    'a1-asc-4',
    { titolo: 'La mia famiglia', descrizione: 'My, his, her, our, their. Un dialogo: Marco mostra una foto della sua famiglia.', unitaId: 'a1-u2' },
    [
      { tipo: 'dettato', testo: 'This is my mother.', traduzione: 'Questa è mia madre.' },
      {
        tipo: 'ascolta',
        audio: 'Her brother is a doctor.',
        voce: 'uomo',
        opzioni: ['Her brother is a doctor.', 'His brother is a doctor.', 'Her brothers are doctors.'],
        corretta: 0,
        spiegazione: '"her" = di lei, "his" = di lui.',
      },
      { tipo: 'dettato', testo: 'Our house is small.', traduzione: 'La nostra casa è piccola.' },
      {
        tipo: 'ascolta',
        audio: "What's your sister's name?",
        domanda: 'Che cosa ti chiede?',
        opzioni: ['Come si chiama tua sorella?', 'Quanti anni ha tua sorella?', "Dov'è tua sorella?"],
        corretta: 0,
      },
      {
        tipo: 'ascolta',
        audio: 'Their children are very young.',
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['I loro figli sono molto piccoli.', 'I suoi figli sono molto piccoli.', 'I nostri figli sono molto piccoli.'],
        corretta: 0,
        spiegazione: '"their" = loro, di loro.',
      },
      { tipo: 'dettato', testo: 'His wife is from London.', traduzione: 'Sua moglie è di Londra.', voce: 'uomo' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: laFoto, domanda: 'Chi è Giulia?', opzioni: ['La sorella di Marco', 'La madre di Marco', 'La moglie di Marco'], corretta: 0 },
      { tipo: 'ascolta', consegna: DIALOGO, audio: laFoto, domanda: 'Quanti anni ha il padre di Marco?', opzioni: ['65', '60', '56'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: laFoto,
        domanda: 'Chi è Luca?',
        opzioni: ['Il nipote di Marco', 'Il figlio di Marco', 'Il fratello di Marco'],
        corretta: 0,
        spiegazione: '"my sister\'s son" = il figlio di mia sorella, cioè suo nipote.',
      },
    ],
  ),
];
