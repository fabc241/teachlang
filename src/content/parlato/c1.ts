import type { Esercizio, Parlato } from '../tipi';

// Speaking C1 — one set per unit, with the words and grammar of its lessons.
// Each set: six sentences to read aloud and three questions to answer aloud.
//
// In the accepted answers: * = any word (even a few words in a row), # = a number.
// Contractions and full forms count the same (I've = I have), numbers also in digits.
// To fix a sentence just edit it here.

type SenzaId<T> = T extends unknown ? Omit<T, 'id'> : never;

function parlato(id: string, dati: Omit<Parlato, 'id' | 'esercizi' | 'livello'>, esercizi: SenzaId<Esercizio>[]): Parlato {
  return { id, livello: 'C1', ...dati, esercizi: esercizi.map((e, i) => ({ ...e, id: `${id}-e${i + 1}` }) as Esercizio) };
}

export const PARLATI_C1: Parlato[] = [
  parlato(
    'c1-par-1',
    { titolo: 'Dare enfasi', descrizione: 'Metti in risalto quello che conta: inversione, frasi scisse, do e did.', unitaId: 'c1-u1' },
    [
      { tipo: 'leggi', testo: 'Never have I felt so happy.', traduzione: 'Non mi sono mai sentito così felice.' },
      { tipo: 'leggi', testo: 'Rarely do we eat out these days.', traduzione: 'Ormai mangiamo fuori raramente.' },
      { tipo: 'leggi', testo: 'What I love about my city is the food.', traduzione: 'Quello che amo della mia città è il cibo.' },
      { tipo: 'leggi', testo: 'It was my father who taught me to swim.', traduzione: 'È stato mio padre a insegnarmi a nuotare.' },
      { tipo: 'leggi', testo: 'I do like your new haircut!', traduzione: 'Il tuo nuovo taglio mi piace davvero!' },
      { tipo: 'leggi', testo: "It's by far the best film of the year.", traduzione: "È di gran lunga il miglior film dell'anno." },
      {
        tipo: 'rispondi',
        domanda: 'What do you love most about your city?',
        traduzione: 'Che cosa ami di più della tua città?',
        suggerimento: 'Rispondi con What I love most about my city is…',
        risposte: ['What I love most about my city is *.', 'What I love about my city is *.', 'What I love most is *.', 'What I love is *.', 'I love *.'],
        esempio: 'What I love most about my city is the old town.',
        spiegazione: 'What… is… mette in risalto la cosa che ami.',
      },
      {
        tipo: 'rispondi',
        domanda: 'Who taught you to ride a bike?',
        traduzione: 'Chi ti ha insegnato ad andare in bicicletta?',
        suggerimento: 'Rispondi con It was… who taught me.',
        risposte: ['It was my * who taught me.', 'It was * who taught me.', 'It was my * who taught me to ride a bike.', 'It was * who taught me to ride a bike.', 'My * taught me.', 'My *.'],
        esempio: 'It was my grandfather who taught me.',
        spiegazione: 'It was… who… mette in risalto chi.',
      },
      {
        tipo: 'rispondi',
        domanda: "You don't like vegetables, do you?",
        traduzione: 'Non ti piace la verdura, vero?',
        suggerimento: 'Insisti che invece ti piace, con do.',
        risposte: ['I do like vegetables!', 'I do like them!', 'I do like vegetables.', 'I do like them.', 'I do!', 'Yes, I do like them!', 'Yes, I do!'],
        esempio: 'I do like vegetables!',
        spiegazione: 'Do + verbo base per contraddire: "I do like them".',
      },
    ],
  ),
  parlato(
    'c1-par-2',
    { titolo: 'Preferenze e ipotesi', descrizione: "Di' che cosa preferiresti, che è ora di fare qualcosa, e fai ipotesi formali.", unitaId: 'c1-u2' },
    [
      { tipo: 'leggi', testo: "I'd rather not talk about it.", traduzione: 'Preferirei non parlarne.' },
      { tipo: 'leggi', testo: "I'd rather you didn't smoke in here.", traduzione: 'Preferirei che non fumassi qui dentro.' },
      { tipo: 'leggi', testo: "It's high time we did something.", traduzione: 'È proprio ora di fare qualcosa.' },
      { tipo: 'leggi', testo: 'He acts as if he owned the place.', traduzione: 'Si comporta come se il locale fosse suo.' },
      { tipo: 'leggi', testo: 'Should you have any questions, please call us.', traduzione: 'Se avesse domande, ci chiami.' },
      { tipo: 'leggi', testo: 'It is essential that everyone be on time.', traduzione: 'È fondamentale che tutti siano puntuali.' },
      {
        tipo: 'rispondi',
        domanda: 'Would you rather live in the city or in the country?',
        traduzione: 'Preferiresti vivere in città o in campagna?',
        suggerimento: "Rispondi con I'd rather live in…",
        risposte: ["I'd rather live in the city.", "I'd rather live in the country.", "I'd rather live in the countryside.", "I'd rather live in the *.", 'In the city.', 'In the country.', "I'd prefer to live in the *."],
        esempio: "I'd rather live in the country.",
        spiegazione: "I'd rather + verbo base, senza to.",
      },
      {
        tipo: 'rispondi',
        domanda: 'Can I open the window?',
        traduzione: 'Posso aprire la finestra?',
        suggerimento: 'Di\' di no, con gentilezza, usando rather.',
        risposte: ["I'd rather you didn't.", "I'd rather you didn't, actually.", "Actually, I'd rather you didn't.", "Sorry, I'd rather you didn't."],
        esempio: "I'd rather you didn't, actually.",
        spiegazione: "I'd rather you didn't: un no gentile.",
      },
      {
        tipo: 'rispondi',
        domanda: 'What would you have done if you had known about the strike?',
        traduzione: 'Che cosa avresti fatto se avessi saputo dello sciopero?',
        suggerimento: 'Rispondi con Had I known, I would have…',
        risposte: ['Had I known, I would have *.', 'If I had known, I would have *.', 'I would have *.', 'Had I known about the strike, I would have *.', 'If I had known about the strike, I would have *.'],
        esempio: 'Had I known, I would have taken the car.',
        spiegazione: '"Had I known" vuol dire "If I had known", in stile formale.',
      },
    ],
  ),
  parlato(
    'c1-par-3',
    { titolo: 'Prevedere e raccontare', descrizione: "Di' quanto è probabile una cosa e racconta che cosa stava per succedere.", unitaId: 'c1-u3' },
    [
      { tipo: 'leggi', testo: "It's bound to rain this weekend.", traduzione: 'Questo fine settimana pioverà di sicuro.' },
      { tipo: 'leggi', testo: 'Prices are likely to rise next year.', traduzione: "Probabilmente i prezzi saliranno l'anno prossimo." },
      { tipo: 'leggi', testo: 'We were going to go to the beach, but it rained.', traduzione: 'Volevamo andare al mare, ma è piovuto.' },
      { tipo: 'leggi', testo: 'I was about to call you.', traduzione: 'Stavo per chiamarti.' },
      { tipo: 'leggi', testo: 'Having lost my keys, I had to wait outside.', traduzione: 'Avendo perso le chiavi, ho dovuto aspettare fuori.' },
      { tipo: 'leggi', testo: 'Not knowing the way, we asked a police officer.', traduzione: 'Non sapendo la strada, abbiamo chiesto a un poliziotto.' },
      {
        tipo: 'rispondi',
        domanda: 'Do you think it will be sunny tomorrow?',
        traduzione: 'Pensi che domani ci sarà il sole?',
        suggerimento: 'Rispondi con likely o unlikely.',
        risposte: ["It's likely to be sunny.", "It's unlikely to be sunny.", "It's likely to be sunny tomorrow.", "It's unlikely to be sunny tomorrow.", "It's likely to rain.", "It's bound to be sunny.", "It's bound to rain."],
        esempio: "It's unlikely to be sunny tomorrow.",
        spiegazione: 'Be likely / unlikely + to + verbo.',
      },
      {
        tipo: 'rispondi',
        domanda: 'What were you going to do last weekend?',
        traduzione: 'Che cosa avevi intenzione di fare lo scorso fine settimana?',
        suggerimento: 'Rispondi con I was going to…, but…',
        risposte: ['I was going to *, but *.', 'I was going to *.', 'We were going to *, but *.', 'We were going to *.'],
        esempio: 'I was going to visit my friends, but I was ill.',
        spiegazione: "Was going to: un'intenzione del passato che non si è realizzata.",
      },
      {
        tipo: 'rispondi',
        domanda: 'What did you do after finishing work yesterday?',
        traduzione: 'Che cosa hai fatto ieri dopo aver finito di lavorare?',
        suggerimento: 'Rispondi con Having finished work, I…',
        risposte: ['Having finished work, I *.', 'Having finished my work, I *.', 'After finishing work, I *.', 'After work, I *.'],
        esempio: 'Having finished work, I went to the gym.',
        spiegazione: "Having + participio per un'azione finita prima dell'altra.",
      },
    ],
  ),
  parlato(
    'c1-par-4',
    { titolo: 'Argomentare con precisione', descrizione: 'Parla come in una riunione: passivo, collocazioni, connettivi, prudenza.', unitaId: 'c1-u4' },
    [
      { tipo: 'leggi', testo: 'The report should have been sent yesterday.', traduzione: 'La relazione avrebbe dovuto essere mandata ieri.' },
      { tipo: 'leggi', testo: 'My bike got stolen last week.', traduzione: 'La settimana scorsa mi hanno rubato la bici.' },
      { tipo: 'leggi', testo: 'We need to make a decision today.', traduzione: 'Dobbiamo prendere una decisione oggi.' },
      { tipo: 'leggi', testo: "It's highly unlikely that they'll agree.", traduzione: "È molto improbabile che siano d'accordo." },
      { tipo: 'leggi', testo: 'Moreover, the price is very reasonable.', traduzione: 'Inoltre, il prezzo è molto ragionevole.' },
      { tipo: 'leggi', testo: 'It could be argued that the plan is too expensive.', traduzione: 'Si potrebbe sostenere che il piano sia troppo caro.' },
      {
        tipo: 'rispondi',
        domanda: 'Is there anything in your home that needs fixing?',
        traduzione: "C'è qualcosa a casa tua che va aggiustato?",
        suggerimento: 'Rispondi con The … needs fixing.',
        risposte: ['The * needs fixing.', 'My * needs fixing.', 'The * needs repairing.', 'Yes, the * needs fixing.', 'Yes, my * needs fixing.', 'No, nothing needs fixing.'],
        esempio: 'Yes, the kitchen door needs fixing.',
        spiegazione: 'Need + -ing ha senso passivo: needs fixing.',
      },
      {
        tipo: 'rispondi',
        domanda: 'Do people in your country tend to cook at home?',
        traduzione: 'Nel tuo paese la gente tende a cucinare a casa?',
        suggerimento: 'Rispondi con People tend to…',
        risposte: ['People tend to cook at home.', "People tend not to cook at home.", 'Yes, people tend to cook at home.', 'People tend to *.', 'Yes, they tend to cook at home.', 'They tend to *.'],
        esempio: 'Yes, people tend to cook at home, especially on Sundays.',
        spiegazione: 'Tend to + verbo = di solito, in genere.',
      },
      {
        tipo: 'rispondi',
        domanda: 'Do you agree that everyone should learn a second language?',
        traduzione: "Sei d'accordo che tutti dovrebbero imparare una seconda lingua?",
        suggerimento: "Rispondi con prudenza: I agree to some extent…",
        risposte: ['I agree to some extent.', 'I agree to some extent, but *.', 'I agree to a certain extent.', 'I agree to a certain extent, but *.', 'Yes, I agree.', 'I completely agree.'],
        esempio: 'I agree to some extent, but it depends on the person.',
        spiegazione: "To some extent = fino a un certo punto.",
      },
    ],
  ),
  parlato(
    'c1-par-5',
    { titolo: 'Le sfumature della lingua', descrizione: 'Parla in modo naturale: modi di dire, phrasal verbs, parole nuove.', unitaId: 'c1-u5' },
    [
      { tipo: 'leggi', testo: "I'm feeling a bit under the weather.", traduzione: 'Non mi sento molto bene.' },
      { tipo: 'leggi', testo: 'You hit the nail on the head.', traduzione: 'Hai colto nel segno.' },
      { tipo: 'leggi', testo: "I can't put up with this noise any more.", traduzione: 'Non sopporto più questo rumore.' },
      { tipo: 'leggi', testo: 'We need to come up with a better plan.', traduzione: 'Dobbiamo farci venire in mente un piano migliore.' },
      { tipo: 'leggi', testo: 'The staff were very helpful.', traduzione: 'Il personale è stato molto disponibile.' },
      { tipo: 'leggi', testo: "I'm sorry, I misunderstood you.", traduzione: 'Scusa, ti avevo capito male.' },
      {
        tipo: 'rispondi',
        domanda: 'How was your last exam?',
        traduzione: "Com'è andato il tuo ultimo esame?",
        suggerimento: 'Di\' che è stato facilissimo, con un modo di dire.',
        risposte: ['It was a piece of cake.', 'It was a piece of cake!', 'A piece of cake.', 'It was a piece of cake, actually.'],
        esempio: 'It was a piece of cake!',
        spiegazione: 'A piece of cake = facilissimo.',
      },
      {
        tipo: 'rispondi',
        domanda: 'Is there anything you are trying to cut down on?',
        traduzione: "C'è qualcosa che stai cercando di ridurre?",
        suggerimento: "Rispondi con I'm trying to cut down on…",
        risposte: ["I'm trying to cut down on *.", 'I am trying to cut down on *.', 'Yes, I am trying to cut down on *.', "Yes, I'm trying to cut down on *."],
        esempio: "I'm trying to cut down on coffee.",
        spiegazione: 'Cut down on = ridurre.',
      },
      {
        tipo: 'rispondi',
        domanda: 'Who do you look up to?',
        traduzione: 'Chi ammiri?',
        suggerimento: "Rispondi con I look up to…",
        risposte: ['I look up to my *.', 'I look up to *.', 'I really look up to my *.', 'I really look up to *.', 'My *.'],
        esempio: 'I look up to my grandmother.',
        spiegazione: 'Look up to = ammirare.',
      },
    ],
  ),
];
