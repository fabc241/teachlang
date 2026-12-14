import type { Esercizio, Parlato } from '../tipi';

// Speaking A2 — one set per unit, with the words and grammar of its lessons.
// Each set: six sentences to read aloud and three questions to answer aloud.
//
// In the accepted answers: * = any word (a name), # = a number.
// Contractions and full forms count the same (I'm = I am), numbers also in digits.
// To fix a sentence just edit it here.

type SenzaId<T> = T extends unknown ? Omit<T, 'id'> : never;

function parlato(id: string, dati: Omit<Parlato, 'id' | 'esercizi' | 'livello'>, esercizi: SenzaId<Esercizio>[]): Parlato {
  return { id, livello: 'A2', ...dati, esercizi: esercizi.map((e, i) => ({ ...e, id: `${id}-e${i + 1}` }) as Esercizio) };
}

const DI_SI = 'Rispondi di sì.';
const DI_NO = 'Rispondi di no.';

export const PARLATI_A2: Parlato[] = [
  parlato(
    'a2-par-1',
    { titolo: 'La mia giornata', descrizione: 'Racconta le tue abitudini: a che ora, quanto spesso, che cosa non fai.', unitaId: 'a2-u1' },
    [
      { tipo: 'leggi', testo: 'I get up at seven every day.', traduzione: 'Mi alzo alle sette tutti i giorni.' },
      { tipo: 'leggi', testo: 'She works in a hospital.', traduzione: 'Lavora in un ospedale.' },
      { tipo: 'leggi', testo: "He doesn't drink coffee.", traduzione: 'Non beve caffè.' },
      { tipo: 'leggi', testo: 'Do you live in Milan?', traduzione: 'Abiti a Milano?' },
      { tipo: 'leggi', testo: 'We never watch TV in the morning.', traduzione: 'La mattina non guardiamo mai la TV.' },
      { tipo: 'leggi', testo: 'My lesson starts at nine.', traduzione: 'La mia lezione comincia alle nove.' },
      {
        tipo: 'rispondi',
        domanda: 'What time do you get up?',
        traduzione: 'A che ora ti alzi?',
        suggerimento: "Di' a che ora ti alzi.",
        risposte: ['I get up at #.', 'At #.', 'I usually get up at #.', "I get up at # o'clock."],
        esempio: 'I get up at seven.',
        spiegazione: 'Con le ore si usa at: at seven.',
      },
      {
        tipo: 'rispondi',
        domanda: 'Do you work on Saturdays?',
        traduzione: 'Lavori il sabato?',
        suggerimento: `${DI_NO} Usa la risposta breve.`,
        risposte: ["No, I don't.", "No, I don't work on Saturdays."],
        esempio: "No, I don't.",
        spiegazione: 'Alla domanda con do si risponde con do: "No, I don\'t."',
      },
      {
        tipo: 'rispondi',
        domanda: 'How often do you go to the cinema?',
        traduzione: 'Quanto spesso vai al cinema?',
        suggerimento: "Di' che ci vai a volte.",
        risposte: ['I sometimes go to the cinema.', 'Sometimes.', 'I go to the cinema sometimes.', 'I sometimes go.'],
        esempio: 'I sometimes go to the cinema.',
        spiegazione: 'Sometimes, always, never vanno prima del verbo: I sometimes go.',
      },
    ],
  ),
  parlato(
    'a2-par-2',
    { titolo: 'Casa e città', descrizione: "Di' che cosa c'è e dove sono le cose.", unitaId: 'a2-u2' },
    [
      { tipo: 'leggi', testo: "There's a big park near my house.", traduzione: "C'è un grande parco vicino a casa mia." },
      { tipo: 'leggi', testo: 'There are three bedrooms.', traduzione: 'Ci sono tre camere da letto.' },
      { tipo: 'leggi', testo: 'Is there a bank near here?', traduzione: "C'è una banca qui vicino?" },
      { tipo: 'leggi', testo: "We don't have any milk.", traduzione: 'Non abbiamo latte.' },
      { tipo: 'leggi', testo: 'How many people live here?', traduzione: 'Quante persone abitano qui?' },
      { tipo: 'leggi', testo: 'The cat is under the table.', traduzione: 'Il gatto è sotto il tavolo.' },
      {
        tipo: 'rispondi',
        domanda: 'Is there a supermarket near your house?',
        traduzione: "C'è un supermercato vicino a casa tua?",
        suggerimento: `${DI_SI} Usa la risposta breve.`,
        risposte: ['Yes, there is.', "Yes, there's a supermarket near my house.", 'Yes, there is a supermarket.'],
        esempio: 'Yes, there is.',
        spiegazione: 'Alla domanda con there is si risponde "Yes, there is." (non "Yes, it is").',
      },
      {
        tipo: 'rispondi',
        domanda: 'How many rooms are there in your house?',
        traduzione: 'Quante stanze ci sono a casa tua?',
        suggerimento: "Di' quante stanze ci sono.",
        risposte: ['There are # rooms.', 'There are #.', '# rooms.', '#.'],
        esempio: 'There are five rooms.',
      },
      {
        tipo: 'rispondi',
        domanda: 'Where is your phone?',
        traduzione: "Dov'è il tuo telefono?",
        suggerimento: "Di' che è sul tavolo.",
        risposte: ["It's on the table.", 'On the table.', 'My phone is on the table.'],
        esempio: "It's on the table.",
      },
    ],
  ),
  parlato(
    'a2-par-3',
    { titolo: 'In questo momento', descrizione: "Di' che cosa stai facendo, che cosa sai fare e che cosa devi fare.", unitaId: 'a2-u3' },
    [
      { tipo: 'leggi', testo: "I'm reading a book.", traduzione: 'Sto leggendo un libro.' },
      { tipo: 'leggi', testo: "They're playing football in the park.", traduzione: 'Stanno giocando a calcio al parco.' },
      { tipo: 'leggi', testo: 'What are you doing?', traduzione: 'Che cosa stai facendo?' },
      { tipo: 'leggi', testo: 'Can you help me, please?', traduzione: 'Mi puoi aiutare, per favore?' },
      { tipo: 'leggi', testo: 'I have to work tomorrow.', traduzione: 'Domani devo lavorare.' },
      { tipo: 'leggi', testo: 'Call me later!', traduzione: 'Chiamami più tardi!' },
      {
        tipo: 'rispondi',
        domanda: 'What are you doing now?',
        traduzione: 'Che cosa stai facendo adesso?',
        suggerimento: "Di' che stai studiando inglese.",
        risposte: ["I'm studying English.", 'Studying English.', "I'm studying English now."],
        esempio: "I'm studying English.",
        spiegazione: 'Per quello che fai adesso: am, is, are + verbo in -ing.',
      },
      {
        tipo: 'rispondi',
        domanda: 'Can you swim?',
        traduzione: 'Sai nuotare?',
        suggerimento: `${DI_SI} Usa la risposta breve.`,
        risposte: ['Yes, I can.', 'Yes, I can swim.'],
        esempio: 'Yes, I can.',
      },
      {
        tipo: 'rispondi',
        domanda: "Do you know Tom's sister?",
        traduzione: 'Conosci la sorella di Tom?',
        suggerimento: `${DI_SI} Poi di' che la conosci: usa her.`,
        risposte: ['Yes, I know her.', 'Yes, I do. I know her.', 'Yes, I do.'],
        esempio: 'Yes, I know her.',
        spiegazione: 'Dopo il verbo, per una donna si usa her: I know her (la conosco).',
      },
    ],
  ),
  parlato(
    'a2-par-4',
    { titolo: 'Ieri', descrizione: 'Racconta che cosa hai fatto: was, were e il past simple.', unitaId: 'a2-u4' },
    [
      { tipo: 'leggi', testo: 'I was at home yesterday.', traduzione: 'Ieri ero a casa.' },
      { tipo: 'leggi', testo: 'We were very tired.', traduzione: 'Eravamo molto stanchi.' },
      { tipo: 'leggi', testo: 'She went to London last year.', traduzione: "L'anno scorso è andata a Londra." },
      { tipo: 'leggi', testo: 'Did you see the film?', traduzione: 'Hai visto il film?' },
      { tipo: 'leggi', testo: "I didn't buy anything.", traduzione: 'Non ho comprato niente.' },
      { tipo: 'leggi', testo: 'They played tennis on Sunday.', traduzione: 'Domenica hanno giocato a tennis.' },
      {
        tipo: 'rispondi',
        domanda: 'Where were you yesterday evening?',
        traduzione: "Dov'eri ieri sera?",
        suggerimento: "Di' che eri a casa.",
        risposte: ['I was at home.', 'At home.', 'I was at home yesterday evening.'],
        esempio: 'I was at home.',
      },
      {
        tipo: 'rispondi',
        domanda: 'What did you do last weekend?',
        traduzione: 'Che cosa hai fatto lo scorso fine settimana?',
        suggerimento: "Di' che sei andato o andata al mare.",
        risposte: ['I went to the sea.', 'I went to the beach.', 'I went to the seaside.'],
        esempio: 'I went to the sea.',
        spiegazione: 'go è irregolare: al passato diventa went.',
      },
      {
        tipo: 'rispondi',
        domanda: 'Did you have breakfast this morning?',
        traduzione: 'Hai fatto colazione stamattina?',
        suggerimento: `${DI_SI} Usa la risposta breve.`,
        risposte: ['Yes, I did.', 'Yes, I had breakfast.'],
        esempio: 'Yes, I did.',
        spiegazione: 'Alla domanda con did si risponde con did: "Yes, I did."',
      },
    ],
  ),
  parlato(
    'a2-par-5',
    { titolo: 'Progetti e confronti', descrizione: 'Fai paragoni, parla dei tuoi progetti e ordina con gentilezza.', unitaId: 'a2-u5' },
    [
      { tipo: 'leggi', testo: 'My sister is older than me.', traduzione: 'Mia sorella è più grande di me.' },
      { tipo: 'leggi', testo: 'This is the best pizza in town.', traduzione: 'Questa è la pizza più buona della città.' },
      { tipo: 'leggi', testo: "I'm going to visit my grandparents.", traduzione: 'Andrò a trovare i miei nonni.' },
      { tipo: 'leggi', testo: 'It will be sunny tomorrow.', traduzione: 'Domani ci sarà il sole.' },
      { tipo: 'leggi', testo: "I'd like a glass of water, please.", traduzione: "Vorrei un bicchiere d'acqua, per favore." },
      { tipo: 'leggi', testo: 'Would you like to come?', traduzione: 'Ti va di venire?' },
      {
        tipo: 'rispondi',
        domanda: 'What are you going to do this weekend?',
        traduzione: 'Che cosa farai questo fine settimana?',
        suggerimento: "Di' che vedrai i tuoi amici.",
        risposte: ["I'm going to see my friends.", "I'm going to meet my friends.", "I'll see my friends.", "I'm seeing my friends."],
        esempio: "I'm going to see my friends.",
      },
      {
        tipo: 'rispondi',
        domanda: 'Would you like a coffee?',
        traduzione: 'Vuoi un caffè?',
        suggerimento: `${DI_SI} Usa please.`,
        risposte: ['Yes, please.', "Yes, I'd like a coffee, please.", "Yes, please. I'd like a coffee."],
        esempio: 'Yes, please.',
        spiegazione: 'Per accettare un\'offerta: "Yes, please." ("Yes, I like" vuol dire "sì, mi piace").',
      },
      {
        tipo: 'rispondi',
        domanda: 'Which is bigger, Rome or Milan?',
        traduzione: 'Quale è più grande, Roma o Milano?',
        suggerimento: "Di' che Roma è più grande di Milano.",
        risposte: ['Rome is bigger than Milan.', 'Rome is bigger.', 'Rome.'],
        esempio: 'Rome is bigger than Milan.',
        spiegazione: 'big → bigger: la consonante finale si raddoppia.',
      },
    ],
  ),
];
