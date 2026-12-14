// Shape of the Course content. The content is data: it is read and fixed
// without touching the screens' code.
//
// In Italian texts, ==word== is highlighted (yellow highlighter).

export type Livello = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
/** The levels from easiest to hardest. */
export const ORDINE_LIVELLI: readonly Livello[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export type Esempio = { en: string; it: string };

/**
 * Verified grammar card. It serves as the explanation in the lessons and,
 * from Phase 2, as the source for the Prof's answers.
 */
export type Scheda = {
  id: string;
  livello: Livello;
  titolo: string;
  /** The rule in one or two sentences. */
  regola: string;
  /** Bullet-point explanation, in Italian. */
  punti: string[];
  esempi: Esempio[];
  /** Optional table (e.g. conjugation), rows of cells. */
  tabella?: { intestazione: string[]; righe: string[][] };
  /** Typical errors of Italian speakers. */
  attenzione?: { sbagliato: string; giusto: string; nota: string }[];
  /** New words in the lesson. */
  parole?: Esempio[];
  /** Keywords (Italian and English) the Prof uses to find the right card for a question. */
  chiavi?: string[];
  /** Typical student questions on this topic: suggested in the Prof chat. */
  domande?: string[];
};

type Base = {
  id: string;
  /** Instructions in Italian; if missing, the default one for the exercise type is used. */
  consegna?: string;
  /** Shown after the answer, right or wrong. */
  spiegazione?: string;
};

export type SceltaMultipla = Base & {
  tipo: 'scelta';
  domanda: string;
  opzioni: string[];
  corretta: number;
};

export type CompletaFrase = Base & {
  tipo: 'completa';
  /** Sentence with ___ in place of the missing word. */
  frase: string;
  risposte: string[];
  /** Hint in brackets, e.g. "(to be)". */
  aiuto?: string;
  traduzione?: string;
};

export type Traduci = Base & {
  tipo: 'traduci';
  /** Italian sentence to translate into English. */
  testo: string;
  risposte: string[];
};

export type Riordina = Base & {
  tipo: 'riordina';
  /** Correct sentence: its words are shuffled. */
  soluzione: string;
  /** Other correct orders, if any. */
  alternative?: string[];
  /** Extra words that are not needed (distractors). */
  extra?: string[];
  traduzione: string;
};

/** Who speaks in a dialogue: the voice is a woman's or a man's. */
export type RigaDialogo = { chi: string; voce: 'donna' | 'uomo'; en: string; it: string };

/** Dictation: you listen to an English sentence and write it. */
export type Dettato = Base & {
  tipo: 'dettato';
  /** The sentence read by the voice, which is also the right answer. */
  testo: string;
  /** Other correct ways of writing it (e.g. numbers in digits: "25" instead of "twenty-five"). */
  alternative?: string[];
  traduzione: string;
  voce?: 'donna' | 'uomo';
};

/** Listen and choose: a sentence or a dialogue, then a multiple-choice question. */
export type AscoltaScegli = Base & {
  tipo: 'ascolta';
  /** A sentence (read by one voice) or a dialogue. */
  audio: string | RigaDialogo[];
  voce?: 'donna' | 'uomo';
  /** Question in Italian; if missing, it asks which sentence was heard. */
  domanda?: string;
  opzioni: string[];
  corretta: number;
};

/** Read aloud: the student reads an English sentence, the app says which words it understood. */
export type LeggiAdAltaVoce = Base & {
  tipo: 'leggi';
  /** The sentence to read (the English voice can read it as a model). */
  testo: string;
  traduzione: string;
  voce?: 'donna' | 'uomo';
};

/** Answer aloud: the voice asks a question, the student answers by speaking. */
export type RispondiAVoce = Base & {
  tipo: 'rispondi';
  /** The question in English, read by the voice and written on screen. */
  domanda: string;
  /** Italian translation of the question. */
  traduzione: string;
  /** What to answer, in Italian (e.g. "Di' come ti chiami." — "Say your name."). */
  suggerimento: string;
  /**
   * Accepted answers. * = any word (a name: "My name is *."), # = a number ("I'm # years old.").
   * Contractions and full forms count the same (I'm = I am).
   */
  risposte: string[];
  /** A complete answer to show and listen to as an example. */
  esempio: string;
  voce?: 'donna' | 'uomo';
};

export type Esercizio = SceltaMultipla | CompletaFrase | Traduci | Riordina | Dettato | AscoltaScegli | LeggiAdAltaVoce | RispondiAVoce;
export type TipoEsercizio = Esercizio['tipo'];

export type Lezione = {
  id: string;
  titolo: string;
  /** What you will be able to do at the end, in one sentence. */
  obiettivo: string;
  schedaId: string;
  esercizi: Esercizio[];
};

export type Unita = {
  id: string;
  numero: number;
  titolo: string;
  descrizione: string;
  lezioni: Lezione[];
};

/** A set of Practice exercises (Listening or Speaking), tied to a Course unit. */
export type Serie = {
  id: string;
  livello: Livello;
  titolo: string;
  descrizione: string;
  /** The Course unit with the words and grammar that are needed. */
  unitaId: string;
  esercizi: Esercizio[];
};

export type Ascolto = Serie;
export type Parlato = Serie;

/** Writing (Practice → Writing): a short composition in English, corrected by the Prof. */
export type Traccia = {
  id: string;
  livello: Livello;
  /** The Course unit with the words and grammar that are needed. */
  unitaId: string;
  titolo: string;
  /** What to write, in Italian. */
  consegna: string;
  /** Questions that help find ideas, in Italian. */
  spunti: string[];
  /** Useful words and phrases. */
  parole: Esempio[];
  /** An example text in English, to look at if you do not know how to start. */
  esempio: string;
};

export type Corso = { livello: Livello; titolo: string; descrizione: string; unita: Unita[] };

// ───────── Games (Phase 6) ─────────

/** A word for the games (Memory, Hangman, Quick listening): it must already be in the course. */
export type Vocabolo = {
  en: string;
  /** Short translation: it must fit on a Memory card. */
  it: string;
  /** The course unit where it is learned: the games use the words of the units reached. */
  unitaId: string;
};

/** A tongue twister to read aloud (Games → Tongue twisters). */
export type Scioglilingua = {
  id: string;
  livello: Livello;
  en: string;
  it: string;
  /** The sound it trains, in Italian. */
  suono: string;
  /** How it is pronounced, in Italian. */
  consiglio: string;
};

/** Spot the mistake: a sentence with one wrong word to find. */
export type ErroreDaTrovare = {
  id: string;
  unitaId: string;
  /** The sentence with the error. */
  frase: string;
  /** The wrong word, without punctuation: it appears only once in the sentence. */
  sbagliata: string;
  /** The right word in its place. */
  corretta: string;
  /** Another word that, if changed, makes the sentence correct ("We is in London" → "He is in London"): tapping it counts. */
  ancheGiusta?: string;
  /** Translation of the correct sentence. */
  it: string;
  spiegazione: string;
  schedaId?: string;
};
