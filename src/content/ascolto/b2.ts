import type { Ascolto, Esercizio, RigaDialogo } from '../tipi';

// Listening B2 — one set per unit, with the words and grammar of its lessons.
// Each set: dictations, "listen and choose" and a dialogue with three questions.
// To fix a sentence just edit it here: the voice re-reads it by itself.

type SenzaId<T> = T extends unknown ? Omit<T, 'id'> : never;

function ascolto(id: string, dati: Omit<Ascolto, 'id' | 'esercizi' | 'livello'>, esercizi: SenzaId<Esercizio>[]): Ascolto {
  return { id, livello: 'B2', ...dati, esercizi: esercizi.map((e, i) => ({ ...e, id: `${id}-e${i + 1}` }) as Esercizio) };
}

const DIALOGO = 'Ascolta il dialogo e rispondi.';
const CHE_COSA_VUOL_DIRE = 'Che cosa vuol dire?';
const CHE_COSA_TI_CHIEDE = 'Che cosa ti chiede?';
const RISPOSTA_GIUSTA = 'Qual è la risposta giusta?';

const londra: RigaDialogo[] = [
  { chi: 'Tom', voce: 'uomo', en: "How's life in London, Giulia? Have you got used to it?", it: "Com'è la vita a Londra, Giulia? Ti ci sei abituata?" },
  { chi: 'Giulia', voce: 'donna', en: "I'm getting used to it. I've been living here for three months now.", it: 'Mi ci sto abituando. Ormai abito qui da tre mesi.' },
  { chi: 'Tom', voce: 'uomo', en: "What's the hardest thing?", it: 'Qual è la cosa più difficile?' },
  { chi: 'Giulia', voce: 'donna', en: 'The weather! When I lived in Italy, I used to go to the beach every weekend.', it: 'Il tempo! Quando abitavo in Italia, andavo al mare ogni fine settimana.' },
  { chi: 'Tom', voce: 'uomo', en: 'And the food?', it: 'E il cibo?' },
  { chi: 'Giulia', voce: 'donna', en: "I'm not used to having dinner at six, but I love the markets.", it: 'Non sono abituata a cenare alle sei, ma i mercati mi piacciono moltissimo.' },
];

const colloquio: RigaDialogo[] = [
  { chi: 'Sara', voce: 'donna', en: 'Did you get the job, Dan?', it: 'Hai avuto il lavoro, Dan?' },
  { chi: 'Dan', voce: 'uomo', en: 'No. I wish I had prepared more for the interview.', it: 'No. Magari mi fossi preparato di più per il colloquio.' },
  { chi: 'Sara', voce: 'donna', en: 'What happened?', it: 'Che cosa è successo?' },
  { chi: 'Dan', voce: 'uomo', en: "I was late. If I had taken a taxi, I wouldn't have missed the start.", it: "Sono arrivato in ritardo. Se avessi preso un taxi, non avrei perso l'inizio." },
  { chi: 'Sara', voce: 'donna', en: 'You should have called them.', it: 'Avresti dovuto chiamarli.' },
  { chi: 'Dan', voce: 'uomo', en: "I know. Next time I'll leave early, unless I find a job before then!", it: 'Lo so. La prossima volta partirò presto, a meno che non trovi un lavoro prima!' },
];

const meccanico: RigaDialogo[] = [
  { chi: 'Meccanico', voce: 'uomo', en: 'Good morning. Your car will be ready by Thursday.', it: 'Buongiorno. La sua macchina sarà pronta entro giovedì.' },
  { chi: 'Cliente', voce: 'donna', en: "Thursday? But I'll be driving to Scotland on Wednesday!", it: 'Giovedì? Ma mercoledì sarò in viaggio per la Scozia!' },
  { chi: 'Meccanico', voce: 'uomo', en: "I'm sorry, we've run out of the parts we need. They'll arrive tomorrow.", it: 'Mi dispiace, abbiamo finito i pezzi che ci servono. Arriveranno domani.' },
  { chi: 'Cliente', voce: 'donna', en: "Can you call me as soon as it's ready?", it: 'Può chiamarmi appena è pronta?' },
  { chi: 'Meccanico', voce: 'uomo', en: "Of course. By Wednesday afternoon, we'll have done everything we can.", it: 'Certo. Entro mercoledì pomeriggio avremo fatto tutto il possibile.' },
  { chi: 'Cliente', voce: 'donna', en: "Thank you. I'll have to put off my trip, then.", it: 'Grazie. Allora dovrò rimandare il viaggio.' },
];

const furto: RigaDialogo[] = [
  { chi: 'Mike', voce: 'uomo', en: 'Have you heard? A painting was stolen from the museum last night.', it: 'Hai sentito? Ieri sera hanno rubato un quadro dal museo.' },
  { chi: 'Jane', voce: 'donna', en: "Yes! It's said to be worth two million pounds.", it: 'Sì! Si dice che valga due milioni di sterline.' },
  { chi: 'Mike', voce: 'uomo', en: 'Despite the cameras, nobody saw the thieves.', it: 'Nonostante le telecamere, nessuno ha visto i ladri.' },
  { chi: 'Jane', voce: 'donna', en: 'The guard, who was working alone, admitted falling asleep.', it: 'La guardia, che lavorava da sola, ha ammesso di essersi addormentata.' },
  { chi: 'Mike', voce: 'uomo', en: 'Really? The police are believed to know who did it.', it: 'Davvero? Si crede che la polizia sappia chi è stato.' },
];

const informazioni: RigaDialogo[] = [
  { chi: 'Turista', voce: 'uomo', en: 'Excuse me, could you tell me where the castle is?', it: "Mi scusi, mi sa dire dov'è il castello?" },
  { chi: 'Impiegata', voce: 'donna', en: "Of course. It's about ten minutes on foot. It's such a lovely day, isn't it?", it: 'Certo. È a circa dieci minuti a piedi. È proprio una bella giornata, vero?' },
  { chi: 'Turista', voce: 'uomo', en: "It is. Do you know if it's open on Mondays?", it: 'Sì. Sa se è aperto il lunedì?' },
  { chi: 'Impiegata', voce: 'donna', en: "I'm afraid it isn't. But the museum is open, and it isn't too crowded today.", it: "Purtroppo no. Ma il museo è aperto, e oggi non c'è troppa gente." },
  { chi: 'Turista', voce: 'uomo', en: 'Is it expensive?', it: 'È caro?' },
  { chi: 'Impiegata', voce: 'donna', en: "No, and students don't pay. You're a student, aren't you?", it: 'No, e gli studenti non pagano. Lei è uno studente, vero?' },
];

export const ASCOLTI_B2: Ascolto[] = [
  ascolto(
    'b2-asc-1',
    { titolo: 'Abitudini e cambiamenti', descrizione: 'Used to, be used to, have been + -ing. Un dialogo: la vita a Londra.', unitaId: 'b2-u1' },
    [
      { tipo: 'dettato', testo: 'I used to walk to school every day.', traduzione: 'Una volta andavo a scuola a piedi ogni giorno.' },
      {
        tipo: 'ascolta',
        audio: "I'm used to working at night.",
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Sono abituato a lavorare di notte.', 'Una volta lavoravo di notte.', 'Sto lavorando di notte.'],
        corretta: 0,
        spiegazione: 'Be used to + -ing = essere abituato.',
      },
      { tipo: 'dettato', testo: "She's been working here since January.", traduzione: 'Lavora qui da gennaio.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: 'You look tired. Have you been working all day?',
        domanda: CHE_COSA_TI_CHIEDE,
        opzioni: ['Hai lavorato tutto il giorno?', 'Lavori ogni giorno?', 'Lavorerai tutto il giorno?'],
        corretta: 0,
      },
      {
        tipo: 'ascolta',
        audio: 'Did you use to play any sports at school?',
        voce: 'uomo',
        domanda: RISPOSTA_GIUSTA,
        opzioni: ['Yes, I used to play volleyball.', 'Yes, I use to play volleyball.', "Yes, I'm used to play volleyball."],
        corretta: 0,
        spiegazione: "Per un'abitudine del passato si usa used to: used to play.",
      },
      { tipo: 'dettato', testo: 'How long have you been waiting?', traduzione: 'Da quanto tempo aspetti?' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: londra, domanda: 'Da quanto tempo Giulia abita a Londra?', opzioni: ['Da tre mesi', 'Da tre anni', 'Da tre settimane'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: londra,
        domanda: 'Che cosa faceva Giulia in Italia ogni fine settimana?',
        opzioni: ['Andava al mare', 'Andava al mercato', 'Cenava fuori'],
        corretta: 0,
        spiegazione: '"I used to go to the beach" = andavo al mare (adesso non più).',
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: londra,
        domanda: 'A che cosa non è ancora abituata Giulia?',
        opzioni: ['A cenare alle sei', 'Ai mercati', 'A parlare inglese'],
        corretta: 0,
        spiegazione: '"I\'m not used to having dinner at six" = non sono abituata a cenare alle sei.',
      },
    ],
  ),
  ascolto(
    'b2-asc-2',
    { titolo: 'Rimpianti e ipotesi', descrizione: 'Il terzo condizionale, wish, should have, unless e in case. Un dialogo: il colloquio andato male.', unitaId: 'b2-u2' },
    [
      { tipo: 'dettato', testo: 'If you had asked me, I would have helped.', traduzione: "Se me l'avessi chiesto, ti avrei aiutato." },
      {
        tipo: 'ascolta',
        audio: 'She must have forgotten our meeting.',
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Deve essersi dimenticata del nostro appuntamento.', 'Deve dimenticare il nostro appuntamento.', 'Ha dimenticato di nuovo il nostro appuntamento.'],
        corretta: 0,
        spiegazione: 'Must have + participio: una deduzione sul passato.',
      },
      { tipo: 'dettato', testo: 'I wish I could speak French.', traduzione: 'Magari sapessi parlare francese.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: "I won't come unless you invite me.",
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Vengo solo se mi inviti.', 'Vengo anche se non mi inviti.', 'Non vengo, anche se mi inviti.'],
        corretta: 0,
        spiegazione: 'Unless = se non: non vengo se non mi inviti.',
      },
      {
        tipo: 'ascolta',
        audio: "I wish you wouldn't shout.",
        voce: 'uomo',
        domanda: 'Che cosa vuole questa persona?',
        opzioni: ["Che l'altro smetta di urlare", 'Urlare più forte', "Che l'altro parli di più"],
        corretta: 0,
        spiegazione: 'Wish + would: vorrei che qualcuno cambiasse comportamento.',
      },
      { tipo: 'dettato', testo: 'Take an umbrella in case it rains.', traduzione: "Prendi l'ombrello, nel caso piova." },
      { tipo: 'ascolta', consegna: DIALOGO, audio: colloquio, domanda: 'Dan ha avuto il lavoro?', opzioni: ['No', 'Sì', 'Non lo sa ancora'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: colloquio,
        domanda: 'Che cosa sarebbe successo se Dan avesse preso un taxi?',
        opzioni: ["Non avrebbe perso l'inizio del colloquio", 'Avrebbe avuto il lavoro', 'Sarebbe arrivato troppo presto'],
        corretta: 0,
        spiegazione: '"If I had taken a taxi, I wouldn\'t have missed the start."',
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: colloquio,
        domanda: 'Che cosa pensa Sara?',
        opzioni: ['Che Dan avrebbe dovuto telefonare', 'Che Dan deve prendere sempre il taxi', 'Che il lavoro non era adatto a Dan'],
        corretta: 0,
        spiegazione: '"You should have called them" = avresti dovuto chiamarli.',
      },
    ],
  ),
  ascolto(
    'b2-asc-3',
    { titolo: 'Futuro e vita pratica', descrizione: 'Will be + -ing, will have + participio, have something done, i phrasal verbs. Un dialogo: dal meccanico.', unitaId: 'b2-u3' },
    [
      { tipo: 'dettato', testo: "This time tomorrow I'll be flying to Rome.", traduzione: "Domani a quest'ora sarò in volo per Roma." },
      {
        tipo: 'ascolta',
        audio: "By the time you get here, I'll have finished.",
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Quando arriverai, avrò già finito.', 'Finirò quando arrivi.', 'Avevo finito prima che arrivassi.'],
        corretta: 0,
        spiegazione: 'Will have + participio: prima che tu arrivi, avrò già finito.',
      },
      { tipo: 'dettato', testo: 'I need to have my hair cut.', traduzione: 'Devo farmi tagliare i capelli.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: 'We had our kitchen painted last month.',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Il mese scorso ci siamo fatti dipingere la cucina.', 'Il mese scorso abbiamo dipinto la cucina da soli.', 'Il mese prossimo dipingeremo la cucina.'],
        corretta: 0,
        spiegazione: "Have + cosa + participio: il lavoro l'ha fatto qualcun altro.",
      },
      {
        tipo: 'ascolta',
        audio: 'Will you be using the car this evening?',
        voce: 'uomo',
        domanda: CHE_COSA_TI_CHIEDE,
        opzioni: ['Ti serve la macchina stasera?', 'Hai usato la macchina ieri sera?', 'Vuoi comprare una macchina?'],
        corretta: 0,
      },
      { tipo: 'dettato', testo: 'Please turn the music down.', traduzione: 'Per favore, abbassa la musica.' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: meccanico, domanda: 'Quando sarà pronta la macchina?', opzioni: ['Entro giovedì', 'Mercoledì mattina', 'Domani'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: meccanico,
        domanda: 'Perché la macchina non è ancora pronta?',
        opzioni: ['Mancano i pezzi', 'Il meccanico è malato', 'La cliente è in Scozia'],
        corretta: 0,
        spiegazione: '"We\'ve run out of the parts" = abbiamo finito i pezzi.',
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: meccanico,
        domanda: 'Che cosa farà la cliente?',
        opzioni: ['Rimanderà il viaggio', 'Partirà in treno', 'Cambierà meccanico'],
        corretta: 0,
        spiegazione: '"Put off" = rimandare.',
      },
    ],
  ),
  ascolto(
    'b2-asc-4',
    { titolo: 'Notizie e opinioni', descrizione: 'Despite, although, it is said, i verbi per riferire, le relative con la virgola. Un dialogo: il furto al museo.', unitaId: 'b2-u4' },
    [
      { tipo: 'dettato', testo: 'Although it was late, we went out.', traduzione: 'Anche se era tardi, siamo usciti.' },
      {
        tipo: 'ascolta',
        audio: 'The singer is said to be very shy.',
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Si dice che il cantante sia molto timido.', 'Il cantante dice di essere timido.', 'Il cantante ha detto una cosa timida.'],
        corretta: 0,
        spiegazione: 'Is said to be = si dice che sia.',
      },
      { tipo: 'dettato', testo: 'He refused to answer the question.', traduzione: 'Si è rifiutato di rispondere alla domanda.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: 'She suggested going for a walk.',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Ha proposto di fare una passeggiata.', 'Ha detto che è andata a fare una passeggiata.', 'Le hanno consigliato di camminare.'],
        corretta: 0,
        spiegazione: 'Suggest + -ing = proporre di fare una cosa.',
      },
      {
        tipo: 'ascolta',
        audio: 'He lost his keys, which was a problem.',
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Ha perso le chiavi, il che è stato un problema.', 'Ha perso le chiavi che erano un problema.', 'Le chiavi che ha perso erano nuove.'],
        corretta: 0,
        spiegazione: 'Which dopo la virgola si riferisce a tutta la frase: il che.',
      },
      { tipo: 'dettato', testo: 'My sister, who lives in Paris, is a nurse.', traduzione: "Mia sorella, che abita a Parigi, fa l'infermiera." },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: furto,
        domanda: 'Quanto vale il quadro, secondo quello che si dice?',
        opzioni: ['Due milioni di sterline', 'Due milioni di euro', 'Duecentomila sterline'],
        corretta: 0,
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: furto,
        domanda: 'Che cosa ha ammesso la guardia?',
        opzioni: ['Di essersi addormentata', 'Di aver rubato il quadro', 'Di aver spento le telecamere'],
        corretta: 0,
        spiegazione: '"Admitted falling asleep" = ha ammesso di essersi addormentata.',
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: furto,
        domanda: 'Che cosa si crede della polizia?',
        opzioni: ['Che sappia chi è stato', 'Che abbia ritrovato il quadro', 'Che non abbia indizi'],
        corretta: 0,
        spiegazione: '"The police are believed to know who did it."',
      },
    ],
  ),
  ascolto(
    'b2-asc-5',
    { titolo: 'Conversare con garbo', descrizione: "Domande indirette, question tags, so, such, too ed enough. Un dialogo: all'ufficio informazioni.", unitaId: 'b2-u5' },
    [
      { tipo: 'dettato', testo: 'Do you know where the post office is?', traduzione: "Sa dov'è l'ufficio postale?" },
      {
        tipo: 'ascolta',
        audio: 'Could you tell me what time the train leaves?',
        voce: 'uomo',
        domanda: CHE_COSA_TI_CHIEDE,
        opzioni: ['A che ora parte il treno?', 'Da dove parte il treno?', 'Quanto costa il treno?'],
        corretta: 0,
      },
      { tipo: 'dettato', testo: 'It was such a long day.', traduzione: 'È stata una giornata così lunga.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: 'This bag is too heavy to carry.',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['La borsa è troppo pesante da portare.', 'La borsa è abbastanza leggera da portare.', 'La borsa è molto pesante, ma si porta.'],
        corretta: 0,
        spiegazione: 'Too = troppo: non si riesce a portarla.',
      },
      {
        tipo: 'ascolta',
        audio: "You've met my brother, haven't you?",
        voce: 'uomo',
        domanda: RISPOSTA_GIUSTA,
        opzioni: ['Yes, I have.', 'Yes, I did.', 'Yes, I met.'],
        corretta: 0,
        spiegazione: 'Alla domandina con have si risponde con have.',
      },
      { tipo: 'dettato', testo: "You don't like coffee, do you?", traduzione: 'Non ti piace il caffè, vero?' },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: informazioni,
        domanda: 'Quanto dista il castello?',
        opzioni: ['Dieci minuti a piedi', 'Dieci minuti in autobus', "Un'ora a piedi"],
        corretta: 0,
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: informazioni,
        domanda: 'Il castello è aperto il lunedì?',
        opzioni: ['No', 'Sì', 'Solo la mattina'],
        corretta: 0,
        spiegazione: '"I\'m afraid it isn\'t" = purtroppo no.',
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: informazioni,
        domanda: "Che cosa chiede l'impiegata alla fine?",
        opzioni: ['Se il turista è uno studente', 'Se il turista vuole un biglietto', 'Dove abita il turista'],
        corretta: 0,
        spiegazione: '"You\'re a student, aren\'t you?" = Lei è uno studente, vero?',
      },
    ],
  ),
];
