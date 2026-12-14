import type { Esercizio, Parlato } from '../tipi';

// Speaking B2 — one set per unit, with the words and grammar of its lessons.
// Each set: six sentences to read aloud and three questions to answer aloud.
//
// In the accepted answers: * = any word (even a few words in a row), # = a number.
// Contractions and full forms count the same (I've = I have), numbers also in digits.
// To fix a sentence just edit it here.

type SenzaId<T> = T extends unknown ? Omit<T, 'id'> : never;

function parlato(id: string, dati: Omit<Parlato, 'id' | 'esercizi' | 'livello'>, esercizi: SenzaId<Esercizio>[]): Parlato {
  return { id, livello: 'B2', ...dati, esercizi: esercizi.map((e, i) => ({ ...e, id: `${id}-e${i + 1}` }) as Esercizio) };
}

const DI_SI = 'Rispondi di sì.';

export const PARLATI_B2: Parlato[] = [
  parlato(
    'b2-par-1',
    { titolo: 'Abitudini e cambiamenti', descrizione: 'Racconta che cosa facevi una volta, a che cosa sei abituato e da quanto tempo fai una cosa.', unitaId: 'b2-u1' },
    [
      { tipo: 'leggi', testo: 'I used to live in a small village.', traduzione: 'Una volta abitavo in un piccolo paese.' },
      { tipo: 'leggi', testo: "I'm not used to the cold.", traduzione: 'Non sono abituato al freddo.' },
      { tipo: 'leggi', testo: "She's been studying all afternoon.", traduzione: 'Ha studiato tutto il pomeriggio.' },
      { tipo: 'leggi', testo: "We've been waiting for ages.", traduzione: 'Aspettiamo da una vita.' },
      { tipo: 'leggi', testo: "I don't believe you.", traduzione: 'Non ti credo.' },
      { tipo: 'leggi', testo: 'This coat belongs to my sister.', traduzione: 'Questo cappotto è di mia sorella.' },
      {
        tipo: 'rispondi',
        domanda: 'Where did you use to live when you were a child?',
        traduzione: 'Dove abitavi da bambino?',
        suggerimento: "Di' dove abitavi da bambino, con used to.",
        risposte: ['I used to live in *.', 'I lived in *.', 'In *.', 'I used to live in * when I was a child.'],
        esempio: 'I used to live in Naples.',
        spiegazione: "Per un'abitudine del passato si usa used to: used to live…",
      },
      {
        tipo: 'rispondi',
        domanda: 'How long have you been learning English?',
        traduzione: 'Da quanto tempo studi inglese?',
        suggerimento: "Di' da quanti anni studi inglese, con have been + -ing.",
        risposte: [
          "I've been learning English for # years.",
          "I've been learning it for # years.",
          "I've been studying English for # years.",
          "I've been learning English for # year.",
          "I've been learning English for # months.",
          'For # years.',
          'For # year.',
          'For # months.',
        ],
        esempio: "I've been learning English for three years.",
        spiegazione: 'Da + una durata: have been + -ing, con for.',
      },
      {
        tipo: 'rispondi',
        domanda: 'Are you used to getting up early?',
        traduzione: 'Sei abituato ad alzarti presto?',
        suggerimento: `${DI_SI} Usa la risposta breve.`,
        risposte: ['Yes, I am.', "Yes, I'm used to it.", "Yes, I am. I'm used to getting up early.", "Yes, I'm used to getting up early."],
        esempio: "Yes, I am. I'm used to getting up early.",
        spiegazione: 'Alla domanda con are si risponde con am: "Yes, I am."',
      },
    ],
  ),
  parlato(
    'b2-par-2',
    { titolo: 'Rimpianti e ipotesi', descrizione: 'Immagina come sarebbe andata, esprimi desideri e metti delle condizioni.', unitaId: 'b2-u2' },
    [
      { tipo: 'leggi', testo: 'If I had known, I would have called you.', traduzione: "Se l'avessi saputo, ti avrei chiamato." },
      { tipo: 'leggi', testo: 'I wish I had more free time.', traduzione: 'Vorrei avere più tempo libero.' },
      { tipo: 'leggi', testo: 'You should have told me before.', traduzione: 'Avresti dovuto dirmelo prima.' },
      { tipo: 'leggi', testo: 'He must have missed the train.', traduzione: 'Deve aver perso il treno.' },
      { tipo: 'leggi', testo: "We'll go out unless it rains.", traduzione: 'Usciremo, a meno che non piova.' },
      { tipo: 'leggi', testo: 'Take some water in case you get thirsty.', traduzione: "Prendi dell'acqua, nel caso ti venga sete." },
      {
        tipo: 'rispondi',
        domanda: 'What would you have done if you had missed your flight?',
        traduzione: "Che cosa avresti fatto se avessi perso l'aereo?",
        suggerimento: "Di' che avresti preso il volo dopo (the next flight).",
        risposte: ['I would have taken the next flight.', 'I would have caught the next flight.', 'I would have waited for the next flight.', 'I would have taken the next one.', 'The next flight.'],
        esempio: 'I would have taken the next flight.',
        spiegazione: 'Ipotesi sul passato: I would have + participio.',
      },
      {
        tipo: 'rispondi',
        domanda: 'Is there anything you wish you could do?',
        traduzione: "C'è qualcosa che vorresti saper fare?",
        suggerimento: "Di' che cosa vorresti saper fare, con I wish I could.",
        risposte: ['I wish I could *.', 'Yes, I wish I could *.', 'Yes. I wish I could *.'],
        esempio: 'I wish I could play the piano.',
        spiegazione: 'Un desiderio sul presente: I wish I could…',
      },
      {
        tipo: 'rispondi',
        domanda: 'Will you come to the party?',
        traduzione: 'Verrai alla festa?',
        suggerimento: "Di' che verrai, a meno che tu non debba lavorare.",
        risposte: ["Yes, I'll come unless I have to work.", "I'll come unless I have to work.", 'Yes, unless I have to work.', "Yes, I will, unless I have to work.", 'Yes, unless I have to work late.'],
        esempio: "Yes, I'll come unless I have to work.",
        spiegazione: 'Unless = a meno che non; dopo unless, il presente.',
      },
    ],
  ),
  parlato(
    'b2-par-3',
    { titolo: 'Futuro e vita pratica', descrizione: 'Di che cosa starai facendo, che cosa ti fai fare e usa i phrasal verbs.', unitaId: 'b2-u3' },
    [
      { tipo: 'leggi', testo: "This time next week I'll be lying on the beach.", traduzione: "La settimana prossima a quest'ora sarò sdraiato sulla spiaggia." },
      { tipo: 'leggi', testo: "By Friday I'll have finished the project.", traduzione: 'Entro venerdì avrò finito il progetto.' },
      { tipo: 'leggi', testo: 'I had my car washed yesterday.', traduzione: 'Ieri mi sono fatto lavare la macchina.' },
      { tipo: 'leggi', testo: "We're having our windows cleaned.", traduzione: 'Ci facciamo pulire le finestre.' },
      { tipo: 'leggi', testo: "Don't give up now!", traduzione: 'Non mollare adesso!' },
      { tipo: 'leggi', testo: "I'm looking forward to the weekend.", traduzione: "Non vedo l'ora che arrivi il fine settimana." },
      {
        tipo: 'rispondi',
        domanda: 'What will you be doing this time tomorrow?',
        traduzione: "Che cosa starai facendo domani a quest'ora?",
        suggerimento: "Di' che cosa starai facendo, con I'll be + -ing.",
        risposte: ["I'll be *.", "I'll be working.", "I'll be studying."],
        esempio: "I'll be working.",
        spiegazione: 'Azione in corso nel futuro: will be + -ing.',
      },
      {
        tipo: 'rispondi',
        domanda: 'Where do you have your hair cut?',
        traduzione: 'Dove ti fai tagliare i capelli?',
        suggerimento: "Di' che te li fai tagliare vicino a casa (near my house).",
        risposte: ['I have it cut near my house.', 'I have my hair cut near my house.', 'I get it cut near my house.', 'I get my hair cut near my house.', 'Near my house.'],
        esempio: 'I have my hair cut near my house.',
        spiegazione: 'Have + cosa + participio: I have my hair cut.',
      },
      {
        tipo: 'rispondi',
        domanda: 'What do you do when you run out of milk?',
        traduzione: 'Che cosa fai quando resti senza latte?',
        suggerimento: "Di' che vai al negozio a comprarlo.",
        risposte: ['I go to the shop and buy some.', 'I go to the shop.', 'I go and buy some.', 'I go to the supermarket.', 'I buy some more.', 'I buy some.'],
        esempio: 'I go to the shop and buy some.',
        spiegazione: 'Run out of = restare senza.',
      },
    ],
  ),
  parlato(
    'b2-par-4',
    { titolo: 'Notizie e opinioni', descrizione: 'Metti a confronto, riferisci quello che si dice e aggiungi informazioni.', unitaId: 'b2-u4' },
    [
      { tipo: 'leggi', testo: 'Despite the rain, we enjoyed the concert.', traduzione: 'Nonostante la pioggia, ci siamo goduti il concerto.' },
      { tipo: 'leggi', testo: 'Although she was tired, she kept working.', traduzione: 'Anche se era stanca, ha continuato a lavorare.' },
      { tipo: 'leggi', testo: 'It is said that the hotel is haunted.', traduzione: "Si dice che l'albergo sia infestato dai fantasmi." },
      { tipo: 'leggi', testo: 'He admitted making a mistake.', traduzione: 'Ha ammesso di aver fatto un errore.' },
      { tipo: 'leggi', testo: 'The doctor advised me to rest.', traduzione: 'Il medico mi ha consigliato di riposare.' },
      { tipo: 'leggi', testo: 'My brother, who lives in Turin, is an engineer.', traduzione: 'Mio fratello, che abita a Torino, è ingegnere.' },
      {
        tipo: 'rispondi',
        domanda: 'Did you go out yesterday, despite the rain?',
        traduzione: 'Sei uscito ieri, nonostante la pioggia?',
        suggerimento: `${DI_SI} Di' che sei uscito nonostante la pioggia.`,
        risposte: ['Yes, I went out despite the rain.', 'Yes, I did. I went out despite the rain.', 'Yes, despite the rain.', 'Yes, in spite of the rain.', 'Yes, I went out in spite of the rain.', 'Yes, I did.'],
        esempio: 'Yes, I went out despite the rain.',
        spiegazione: 'Despite + nome: despite the rain.',
      },
      {
        tipo: 'rispondi',
        domanda: 'What did your friend suggest?',
        traduzione: 'Che cosa ha proposto il tuo amico?',
        suggerimento: "Di' che ha proposto di andare al cinema.",
        risposte: [
          'He suggested going to the cinema.',
          'She suggested going to the cinema.',
          'He suggested that we go to the cinema.',
          'She suggested that we go to the cinema.',
          'He suggested we go to the cinema.',
          'She suggested we go to the cinema.',
          'Going to the cinema.',
        ],
        esempio: 'She suggested going to the cinema.',
        spiegazione: 'Suggest + -ing: she suggested going.',
      },
      {
        tipo: 'rispondi',
        domanda: 'Who is Maria?',
        traduzione: 'Chi è Maria?',
        suggerimento: "Di' che è tua cugina, e aggiungi che abita a Roma.",
        risposte: ["She's my cousin, who lives in Rome.", "She's my cousin. She lives in Rome.", 'My cousin, who lives in Rome.', "She's my cousin.", 'My cousin.'],
        esempio: "She's my cousin, who lives in Rome.",
        spiegazione: "Per aggiungere un'informazione su una persona: , who…",
      },
    ],
  ),
  parlato(
    'b2-par-5',
    { titolo: 'Conversare con garbo', descrizione: 'Fai domande gentili, chiedi conferma e di quanto: so, such, too, enough.', unitaId: 'b2-u5' },
    [
      { tipo: 'leggi', testo: 'Excuse me, do you know where the bus stop is?', traduzione: "Mi scusi, sa dov'è la fermata dell'autobus?" },
      { tipo: 'leggi', testo: 'I wonder if the shop is still open.', traduzione: 'Mi chiedo se il negozio sia ancora aperto.' },
      { tipo: 'leggi', testo: "It's very hot today, isn't it?", traduzione: 'Oggi fa molto caldo, vero?' },
      { tipo: 'leggi', testo: "You haven't seen my keys, have you?", traduzione: 'Non hai visto le mie chiavi, vero?' },
      { tipo: 'leggi', testo: 'It was such a nice evening.', traduzione: 'È stata una serata così bella.' },
      { tipo: 'leggi', testo: "I'm not old enough to drive.", traduzione: "Non ho ancora l'età per guidare." },
      {
        tipo: 'rispondi',
        domanda: "You speak Italian, don't you?",
        traduzione: 'Parli italiano, vero?',
        suggerimento: `${DI_SI} Usa la risposta breve.`,
        risposte: ['Yes, I do.', "Yes, I do. I'm Italian.", "Yes, I do. I'm from Italy.", 'Yes, I speak Italian.'],
        esempio: "Yes, I do. I'm Italian.",
        spiegazione: 'Alla domandina con do si risponde con do: "Yes, I do."',
      },
      {
        tipo: 'rispondi',
        domanda: 'Do you know what time it is?',
        traduzione: 'Sai che ore sono?',
        suggerimento: "Di' che ore sono (per esempio: It's five o'clock.).",
        risposte: ["It's # o'clock.", "Yes, it's # o'clock.", "It's half past #.", "Yes, it's half past #.", "It's # #.", "Yes, it's # #.", "It's #.", "Yes, it's #."],
        esempio: "It's five o'clock.",
        spiegazione: 'A una domanda indiretta si risponde come a quella diretta: "It\'s five o\'clock."',
      },
      {
        tipo: 'rispondi',
        domanda: 'Was the film good?',
        traduzione: 'Il film era bello?',
        suggerimento: "Di' che era così noioso che ti sei addormentato.",
        risposte: [
          'No, it was so boring that I fell asleep.',
          'It was so boring that I fell asleep.',
          'No, it was so boring I fell asleep.',
          'It was so boring I fell asleep.',
          'No, it was such a boring film that I fell asleep.',
          'No, it was so boring.',
        ],
        esempio: 'No, it was so boring that I fell asleep.',
        spiegazione: 'So + aggettivo + that: so boring that…',
      },
    ],
  ),
];
