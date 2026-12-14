import type { Esercizio, Parlato } from '../tipi';

// Speaking B1 — one set per unit, with the words and grammar of its lessons.
// Each set: six sentences to read aloud and three questions to answer aloud.
//
// In the accepted answers: * = any word (a name), # = a number.
// Contractions and full forms count the same (I've = I have), numbers also in digits.
// To fix a sentence just edit it here.

type SenzaId<T> = T extends unknown ? Omit<T, 'id'> : never;

function parlato(id: string, dati: Omit<Parlato, 'id' | 'esercizi' | 'livello'>, esercizi: SenzaId<Esercizio>[]): Parlato {
  return { id, livello: 'B1', ...dati, esercizi: esercizi.map((e, i) => ({ ...e, id: `${id}-e${i + 1}` }) as Esercizio) };
}

const DI_SI = 'Rispondi di sì.';
const DI_NO = 'Rispondi di no.';

export const PARLATI_B1: Parlato[] = [
  parlato(
    'b1-par-1',
    { titolo: 'Esperienze', descrizione: 'Racconta che cosa hai fatto nella vita, che cosa non hai ancora fatto e da quanto tempo.', unitaId: 'b1-u1' },
    [
      { tipo: 'leggi', testo: "I've never been to Scotland.", traduzione: 'Non sono mai stato in Scozia.' },
      { tipo: 'leggi', testo: 'Have you ever tried Indian food?', traduzione: 'Hai mai provato il cibo indiano?' },
      { tipo: 'leggi', testo: "She's just finished her exams.", traduzione: 'Ha appena finito gli esami.' },
      { tipo: 'leggi', testo: "We haven't decided yet.", traduzione: 'Non abbiamo ancora deciso.' },
      { tipo: 'leggi', testo: "I've worked here for five years.", traduzione: 'Lavoro qui da cinque anni.' },
      { tipo: 'leggi', testo: 'I saw that film last week.', traduzione: 'Ho visto quel film la settimana scorsa.' },
      {
        tipo: 'rispondi',
        domanda: 'Have you ever been to London?',
        traduzione: 'Sei mai stato a Londra?',
        suggerimento: `${DI_NO} Usa la risposta breve, poi di' che non ci sei mai stato.`,
        risposte: ["No, I haven't.", "No, I haven't. I've never been to London.", "No, I've never been to London.", "No, I've never been there.", "No, I haven't. I've never been there."],
        esempio: "No, I haven't. I've never been to London.",
        spiegazione: 'Alla domanda con have si risponde con have: "No, I haven\'t."',
      },
      {
        tipo: 'rispondi',
        domanda: 'How long have you studied English?',
        traduzione: 'Da quanto tempo studi inglese?',
        suggerimento: "Di' da quanti anni studi inglese.",
        risposte: ["I've studied English for # years.", 'For # years.', "I've been studying English for # years.", "I've studied it for # years.", 'For # year.', "I've studied English for # year."],
        esempio: "I've studied English for two years.",
        spiegazione: 'Da + durata si dice for, con il present perfect: I\'ve studied… for two years.',
      },
      {
        tipo: 'rispondi',
        domanda: 'Have you had lunch yet?',
        traduzione: 'Hai già pranzato?',
        suggerimento: `${DI_NO} Di' che non hai ancora pranzato.`,
        risposte: ['Not yet.', "No, not yet.", "No, I haven't.", "No, I haven't had lunch yet.", "No, I haven't yet."],
        esempio: "No, not yet.",
        spiegazione: '"Non ancora" si dice not yet.',
      },
    ],
  ),
  parlato(
    'b1-par-2',
    { titolo: 'Raccontare una storia', descrizione: 'Che cosa stavi facendo, che cosa era già successo, come è finita.', unitaId: 'b1-u2' },
    [
      { tipo: 'leggi', testo: 'I was walking to work when it started to rain.', traduzione: 'Stavo andando al lavoro a piedi quando ha cominciato a piovere.' },
      { tipo: 'leggi', testo: 'While we were having dinner, the phone rang.', traduzione: 'Mentre cenavamo, ha squillato il telefono.' },
      { tipo: 'leggi', testo: 'The train had already left.', traduzione: 'Il treno era già partito.' },
      { tipo: 'leggi', testo: "She was happy because she'd passed the test.", traduzione: "Era contenta perché aveva passato l'esame." },
      { tipo: 'leggi', testo: 'Although it was late, we went for a walk.', traduzione: 'Anche se era tardi, siamo andati a fare una passeggiata.' },
      { tipo: 'leggi', testo: 'In the end, everything was fine.', traduzione: 'Alla fine è andato tutto bene.' },
      {
        tipo: 'rispondi',
        domanda: 'What were you doing at eight last night?',
        traduzione: 'Che cosa stavi facendo ieri sera alle otto?',
        suggerimento: "Di' che stavi cenando.",
        risposte: ['I was having dinner.', 'I was eating dinner.', 'I was having dinner at eight.', 'Having dinner.', 'I was eating.'],
        esempio: 'I was having dinner.',
        spiegazione: 'Un\'azione in corso in un momento del passato: past continuous (I was having…).',
      },
      {
        tipo: 'rispondi',
        domanda: 'Why were you late?',
        traduzione: 'Perché eri in ritardo?',
        suggerimento: "Di' che avevi perso l'autobus (past perfect).",
        risposte: ['I had missed the bus.', 'Because I had missed the bus.', 'I missed the bus.', 'Because I missed the bus.'],
        esempio: "Because I'd missed the bus.",
        spiegazione: 'Una cosa successa prima: had + participio (had missed).',
      },
      {
        tipo: 'rispondi',
        domanda: 'Did you enjoy the party?',
        traduzione: 'Ti è piaciuta la festa?',
        suggerimento: `${DI_SI} Poi di' che però era troppo rumorosa: usa although o but.`,
        risposte: ['Yes, I did, but it was too noisy.', 'Yes, although it was too noisy.', 'Yes, I did, although it was too noisy.', 'Yes, but it was too noisy.', 'Yes, I did.'],
        esempio: 'Yes, I did, although it was too noisy.',
        spiegazione: 'Although (anche se) e but (ma) collegano due idee in contrasto.',
      },
    ],
  ),
  parlato(
    'b1-par-3',
    { titolo: 'Ipotesi e consigli', descrizione: 'Di\' che cosa potrebbe succedere, che cosa faresti e che cosa consigli.', unitaId: 'b1-u3' },
    [
      { tipo: 'leggi', testo: 'It might rain this afternoon.', traduzione: 'Oggi pomeriggio potrebbe piovere.' },
      { tipo: 'leggi', testo: "If you call me, I'll come and help you.", traduzione: 'Se mi chiami, vengo ad aiutarti.' },
      { tipo: 'leggi', testo: 'If I had more time, I would learn to play the guitar.', traduzione: 'Se avessi più tempo, imparerei a suonare la chitarra.' },
      { tipo: 'leggi', testo: 'You should drink more water.', traduzione: 'Dovresti bere più acqua.' },
      { tipo: 'leggi', testo: "You'd better leave now.", traduzione: 'Faresti meglio a partire adesso.' },
      { tipo: 'leggi', testo: "If I were you, I wouldn't buy it.", traduzione: 'Se fossi in te, non lo comprerei.' },
      {
        tipo: 'rispondi',
        domanda: 'What would you do if you won a lot of money?',
        traduzione: 'Che cosa faresti se vincessi un sacco di soldi?',
        suggerimento: "Di' che viaggeresti per il mondo.",
        risposte: ['I would travel around the world.', 'I would travel the world.', "I'd travel around the world.", 'Travel around the world.', 'Travel the world.', 'I would travel.'],
        esempio: "I'd travel around the world.",
        spiegazione: 'Ipotesi immaginaria: would + verbo (I would travel).',
      },
      {
        tipo: 'rispondi',
        domanda: "I've got a headache. What should I do?",
        traduzione: 'Ho mal di testa. Che cosa dovrei fare?',
        suggerimento: "Consigliagli di riposare: usa should.",
        risposte: ['You should rest.', 'You should have a rest.', 'You should go to bed.', 'You should take a rest.', 'You should lie down.'],
        esempio: 'You should rest.',
        spiegazione: 'Per un consiglio: should + verbo base, senza to.',
      },
      {
        tipo: 'rispondi',
        domanda: 'Are you going out tonight?',
        traduzione: 'Esci stasera?',
        suggerimento: "Non sei sicuro: di' che forse esci (usa might).",
        risposte: ['I might.', 'I might go out.', "I'm not sure. I might.", "I don't know. I might.", 'Maybe.', "I'm not sure. I might go out.", 'I might go out tonight.'],
        esempio: "I'm not sure. I might.",
        spiegazione: 'Might = forse: I might go out.',
      },
    ],
  ),
  parlato(
    'b1-par-4',
    { titolo: 'Luoghi e persone', descrizione: 'Descrivi luoghi, oggetti e persone con il passivo e le frasi relative.', unitaId: 'b1-u4' },
    [
      { tipo: 'leggi', testo: 'This church was built eight hundred years ago.', traduzione: 'Questa chiesa è stata costruita ottocento anni fa.' },
      { tipo: 'leggi', testo: 'These cars are made in Japan.', traduzione: 'Queste macchine sono prodotte in Giappone.' },
      { tipo: 'leggi', testo: 'My car is being repaired.', traduzione: 'Mi stanno riparando la macchina.' },
      { tipo: 'leggi', testo: 'The man who lives next door is a pilot.', traduzione: "L'uomo che abita qui accanto è un pilota." },
      { tipo: 'leggi', testo: "That's the restaurant where we met.", traduzione: 'Quello è il ristorante dove ci siamo conosciuti.' },
      { tipo: 'leggi', testo: 'Life is too short to be unhappy.', traduzione: 'La vita è troppo breve per essere infelici.' },
      {
        tipo: 'rispondi',
        domanda: 'Where was your phone made?',
        traduzione: 'Dove è stato fatto il tuo telefono?',
        suggerimento: "Di' che è stato fatto in Cina (passivo).",
        risposte: ['It was made in China.', 'In China.', 'My phone was made in China.'],
        esempio: 'It was made in China.',
        spiegazione: 'Passivo al passato: was made.',
      },
      {
        tipo: 'rispondi',
        domanda: 'What is a teacher?',
        traduzione: "Che cos'è un insegnante?",
        suggerimento: "Spiegalo con who: una persona che insegna.",
        risposte: ['A person who teaches.', "It's a person who teaches.", 'A teacher is a person who teaches.', 'Someone who teaches.', 'A person that teaches.', "It's someone who teaches."],
        esempio: 'A teacher is a person who teaches.',
        spiegazione: 'Per le persone si usa who (o that).',
      },
      {
        tipo: 'rispondi',
        domanda: 'Do you like dogs?',
        traduzione: 'Ti piacciono i cani?',
        suggerimento: `${DI_SI} Poi di' che ami i cani (in generale, senza the).`,
        risposte: ['Yes, I love dogs.', 'Yes, I do. I love dogs.', 'Yes, I do.', 'Yes, I like dogs.', 'Yes, I do. I like dogs.'],
        esempio: 'Yes, I do. I love dogs.',
        spiegazione: 'I cani in generale: dogs, senza the.',
      },
    ],
  ),
  parlato(
    'b1-par-5',
    { titolo: 'Ha detto che…', descrizione: 'Riferisci le parole degli altri e parla di quello che ti piace fare.', unitaId: 'b1-u5' },
    [
      { tipo: 'leggi', testo: 'She said she was very busy.', traduzione: 'Ha detto che era molto occupata.' },
      { tipo: 'leggi', testo: 'He told me to wait outside.', traduzione: 'Mi ha detto di aspettare fuori.' },
      { tipo: 'leggi', testo: 'They asked me if I could help them.', traduzione: 'Mi hanno chiesto se potevo aiutarli.' },
      { tipo: 'leggi', testo: 'I enjoy reading in bed.', traduzione: 'Mi piace molto leggere a letto.' },
      { tipo: 'leggi', testo: "I'm looking forward to seeing you.", traduzione: "Non vedo l'ora di vederti." },
      { tipo: 'leggi', testo: "Don't worry, everyone makes mistakes.", traduzione: 'Non preoccuparti, tutti fanno errori.' },
      {
        tipo: 'rispondi',
        domanda: 'What did the doctor tell you?',
        traduzione: 'Che cosa ti ha detto il medico?',
        suggerimento: "Di' che ti ha detto di riposare.",
        risposte: ['He told me to rest.', 'She told me to rest.', 'He said I should rest.', 'She said I should rest.', 'To rest.'],
        esempio: 'She told me to rest.',
        spiegazione: 'Per riferire un consiglio o un ordine: told me to + verbo.',
      },
      {
        tipo: 'rispondi',
        domanda: 'What do you enjoy doing at the weekend?',
        traduzione: 'Che cosa ti piace fare nel fine settimana?',
        suggerimento: "Di' che ti piace molto camminare: usa enjoy.",
        risposte: ['I enjoy walking.', 'I enjoy going for walks.', 'I enjoy walking in the park.', 'I enjoy walking in the countryside.', 'Walking.', 'I enjoy walking at the weekend.'],
        esempio: 'I enjoy walking in the park.',
        spiegazione: 'Dopo enjoy il verbo va in -ing.',
      },
      {
        tipo: 'rispondi',
        domanda: 'Who does the housework in your family?',
        traduzione: 'Chi fa i lavori di casa nella tua famiglia?',
        suggerimento: "Di' che li fai tu: usa do.",
        risposte: ['I do the housework.', 'I do.', 'I do it.', 'Me. I do the housework.', 'I do most of the housework.'],
        esempio: 'I do the housework.',
        spiegazione: 'I lavori di casa si "svolgono": do the housework.',
      },
    ],
  ),
];
