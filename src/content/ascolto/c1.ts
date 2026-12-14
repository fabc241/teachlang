import type { Ascolto, Esercizio, RigaDialogo } from '../tipi';

// Listening C1 — one set per unit, with the words and grammar of its lessons.
// Each set: dictations, "listen and choose" and a dialogue with three questions.
// To fix a sentence just edit it here: the voice re-reads it by itself.

type SenzaId<T> = T extends unknown ? Omit<T, 'id'> : never;

function ascolto(id: string, dati: Omit<Ascolto, 'id' | 'esercizi' | 'livello'>, esercizi: SenzaId<Esercizio>[]): Ascolto {
  return { id, livello: 'C1', ...dati, esercizi: esercizi.map((e, i) => ({ ...e, id: `${id}-e${i + 1}` }) as Esercizio) };
}

const DIALOGO = 'Ascolta il dialogo e rispondi.';
const CHE_COSA_VUOL_DIRE = 'Che cosa vuol dire?';
const RISPOSTA_GIUSTA = 'Qual è la risposta giusta?';

const ristorante: RigaDialogo[] = [
  { chi: 'Emma', voce: 'donna', en: 'So, how was the new restaurant?', it: "Allora, com'era il ristorante nuovo?" },
  { chi: 'Paul', voce: 'uomo', en: 'Never have I waited so long for a pizza! It took over an hour.', it: "Non ho mai aspettato così tanto una pizza! Più di un'ora." },
  { chi: 'Emma', voce: 'donna', en: 'Oh no. But was the food good, at least?', it: 'Oh no. Ma almeno il cibo era buono?' },
  { chi: 'Paul', voce: 'uomo', en: 'The food was fine. What really annoyed me was the waiter.', it: 'Il cibo andava bene. Quello che mi ha dato davvero fastidio è stato il cameriere.' },
  { chi: 'Emma', voce: 'donna', en: 'Why? What did he do?', it: 'Perché? Che cosa ha fatto?' },
  { chi: 'Paul', voce: 'uomo', en: "He didn't apologise at all. I did complain, but nobody listened.", it: 'Non si è scusato per niente. Io mi sono lamentato, eccome, ma nessuno ha ascoltato.' },
];

const coinquilini: RigaDialogo[] = [
  { chi: 'Anna', voce: 'donna', en: "Ben, it's high time we talked about the kitchen.", it: 'Ben, è proprio ora che parliamo della cucina.' },
  { chi: 'Ben', voce: 'uomo', en: "I know, I know. I'd rather we didn't argue about it again.", it: 'Lo so, lo so. Preferirei che non litigassimo di nuovo.' },
  { chi: 'Anna', voce: 'donna', en: "Then I'd prefer you to wash your plates every evening.", it: 'Allora preferirei che lavassi i tuoi piatti ogni sera.' },
  { chi: 'Ben', voce: 'uomo', en: 'Had I known it bothered you so much, I would have done it.', it: "Se avessi saputo che ti dava così fastidio, l'avrei fatto." },
  { chi: 'Anna', voce: 'donna', en: 'You act as if you lived alone!', it: 'Ti comporti come se vivessi da solo!' },
  { chi: 'Ben', voce: 'uomo', en: "Fair enough. Should I forget, just remind me. I'll do it, I promise.", it: 'Hai ragione. Se dovessi dimenticarmene, ricordamelo. Lo farò, te lo prometto.' },
];

const viaggio: RigaDialogo[] = [
  { chi: 'Kate', voce: 'donna', en: 'How was your trip to Scotland?', it: 'Com\'è andato il viaggio in Scozia?' },
  { chi: 'Sam', voce: 'uomo', en: 'A disaster. We were supposed to leave at eight, but the flight was cancelled.', it: 'Un disastro. Dovevamo partire alle otto, ma il volo è stato cancellato.' },
  { chi: 'Kate', voce: 'donna', en: 'Oh no! What did you do?', it: 'Oh no! E che cosa avete fatto?' },
  { chi: 'Sam', voce: 'uomo', en: 'Having waited for three hours, we decided to take the train.', it: 'Dopo aver aspettato tre ore, abbiamo deciso di prendere il treno.' },
  { chi: 'Kate', voce: 'donna', en: 'The train was bound to be crowded.', it: 'Il treno sarà stato sicuramente pieno.' },
  { chi: 'Sam', voce: 'uomo', en: 'Completely. And just as we were about to arrive, the train stopped for an hour!', it: "Pienissimo. E proprio quando stavamo per arrivare, il treno si è fermato per un'ora!" },
];

const riunione: RigaDialogo[] = [
  { chi: 'Direttrice', voce: 'donna', en: "Let's start. Sales have fallen again this month.", it: 'Cominciamo. Questo mese le vendite sono calate di nuovo.' },
  { chi: 'Mark', voce: 'uomo', en: 'It seems that customers tend to buy online now.', it: 'Sembra che ora i clienti tendano a comprare online.' },
  { chi: 'Direttrice', voce: 'donna', en: 'I agree to some extent. Nevertheless, our website needs improving.', it: "Sono d'accordo fino a un certo punto. Ciononostante, il nostro sito va migliorato." },
  { chi: 'Mark', voce: 'uomo', en: 'The new website should have been finished in May.', it: 'Il sito nuovo avrebbe dovuto essere finito a maggio.' },
  { chi: 'Direttrice', voce: 'donna', en: 'I know. We have to meet the deadline this time. Moreover, we need a decision on prices.', it: 'Lo so. Questa volta dobbiamo rispettare la scadenza. Inoltre, ci serve una decisione sui prezzi.' },
  { chi: 'Mark', voce: 'uomo', en: "I'll make a proposal by Friday.", it: 'Farò una proposta entro venerdì.' },
];

const vicino: RigaDialogo[] = [
  { chi: 'Lucy', voce: 'donna', en: "You look a bit under the weather. What's wrong?", it: "Hai l'aria di chi non sta bene. Che cosa c'è?" },
  { chi: 'Tom', voce: 'uomo', en: "It's my neighbour. He plays loud music every night. I can't put up with it any more.", it: 'È il mio vicino. Mette la musica alta tutte le sere. Non lo sopporto più.' },
  { chi: 'Lucy', voce: 'donna', en: 'Have you talked to him?', it: 'Gli hai parlato?' },
  { chi: 'Tom', voce: 'uomo', en: "Yes, but he's completely unhelpful. Last night was the last straw.", it: 'Sì, ma non vuole sentire ragioni. Ieri sera è stata la goccia che ha fatto traboccare il vaso.' },
  { chi: 'Lucy', voce: 'donna', en: "Let's come up with a plan. Why not write to the landlord?", it: 'Facciamoci venire in mente un piano. Perché non scrivi al padrone di casa?' },
  { chi: 'Tom', voce: 'uomo', en: "Good idea. He won't get away with it this time.", it: 'Buona idea. Stavolta non la passerà liscia.' },
];

export const ASCOLTI_C1: Ascolto[] = [
  ascolto(
    'c1-asc-1',
    { titolo: 'Dare enfasi', descrizione: "L'inversione, le frasi scisse, do e did per insistere. Un dialogo: il ristorante nuovo.", unitaId: 'c1-u1' },
    [
      { tipo: 'dettato', testo: 'Never have I seen such a mess.', traduzione: 'Non ho mai visto un tale disordine.' },
      {
        tipo: 'ascolta',
        audio: 'What I need is a cup of tea.',
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Quello di cui ho bisogno è una tazza di tè.', 'Mi serve un tè, per favore?', 'Ho bisogno di tè ogni giorno.'],
        corretta: 0,
        spiegazione: '"What I need is…" mette in risalto la cosa di cui hai bisogno.',
      },
      { tipo: 'dettato', testo: 'It was my sister who found the keys.', traduzione: 'È stata mia sorella a trovare le chiavi.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: 'Not only is it cheap, but it is also fast.',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Non solo è economico, è anche veloce.', 'Non è economico, ma è veloce.', 'È economico solo perché è veloce.'],
        corretta: 0,
      },
      {
        tipo: 'ascolta',
        audio: "You didn't send the email, did you?",
        voce: 'uomo',
        domanda: RISPOSTA_GIUSTA,
        opzioni: ['I did send it! Check again.', 'I did sent it! Check again.', 'I do sent it! Check again.'],
        corretta: 0,
        spiegazione: 'Did + verbo base per insistere: "I did send it".',
      },
      { tipo: 'dettato', testo: "I didn't like it at all.", traduzione: 'Non mi è piaciuto per niente.' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: ristorante, domanda: 'Quanto ha aspettato Paul la pizza?', opzioni: ["Più di un'ora", "Mezz'ora", 'Dieci minuti'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: ristorante,
        domanda: 'Che cosa ha dato fastidio a Paul, più di tutto?',
        opzioni: ['Il cameriere', 'Il cibo', 'Il prezzo'],
        corretta: 0,
        spiegazione: '"What really annoyed me was the waiter."',
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: ristorante,
        domanda: 'Paul si è lamentato?',
        opzioni: ['Sì, ma nessuno lo ha ascoltato', 'No, non ha detto niente', 'Sì, e il cameriere si è scusato'],
        corretta: 0,
        spiegazione: '"I did complain, but nobody listened" = mi sono lamentato, eccome.',
      },
    ],
  ),
  ascolto(
    'c1-asc-2',
    { titolo: 'Preferenze e ipotesi', descrizione: "Would rather, It's time, Had I known, il congiuntivo. Un dialogo: la cucina in comune.", unitaId: 'c1-u2' },
    [
      { tipo: 'dettato', testo: "I'd rather stay at home tonight.", traduzione: 'Stasera preferirei restare a casa.' },
      {
        tipo: 'ascolta',
        audio: "I'd rather you didn't tell anyone.",
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Preferirei che non lo dicessi a nessuno.', 'Preferirei dirlo a tutti.', 'Non hai detto niente a nessuno.'],
        corretta: 0,
        spiegazione: "I'd rather you + past simple: preferirei che tu…",
      },
      { tipo: 'dettato', testo: "It's time we went home.", traduzione: 'È ora di tornare a casa.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: 'Should you need any help, please call me.',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Se le servisse aiuto, mi chiami.', 'Dovrebbe aiutarmi, per favore.', 'Mi chiami quando ha finito.'],
        corretta: 0,
        spiegazione: 'Should you need = if you need, in stile formale.',
      },
      {
        tipo: 'ascolta',
        audio: 'The doctor recommended that she rest for a week.',
        voce: 'uomo',
        domanda: 'Che cosa ha detto il medico?',
        opzioni: ['Di riposare per una settimana', 'Di tornare fra una settimana', 'Di lavorare meno ogni settimana'],
        corretta: 0,
        spiegazione: 'Recommend that + verbo base: rest.',
      },
      { tipo: 'dettato', testo: 'Had I known, I would have called you.', traduzione: "Se l'avessi saputo, ti avrei chiamato." },
      { tipo: 'ascolta', consegna: DIALOGO, audio: coinquilini, domanda: 'Di che cosa vuole parlare Anna?', opzioni: ['Della cucina', "Dell'affitto", 'Delle vacanze'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: coinquilini,
        domanda: 'Che cosa vorrebbe Anna?',
        opzioni: ['Che Ben lavasse i piatti ogni sera', 'Che Ben cucinasse per tutti', 'Che Ben andasse a vivere da solo'],
        corretta: 0,
        spiegazione: '"I\'d prefer you to wash your plates every evening."',
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: coinquilini,
        domanda: 'Che cosa dice Ben alla fine?',
        opzioni: ['Che lo farà, e Anna glielo può ricordare', 'Che non lo farà mai', 'Che preferisce cambiare casa'],
        corretta: 0,
        spiegazione: '"Should I forget, just remind me" = se dovessi dimenticarmene, ricordamelo.',
      },
    ],
  ),
  ascolto(
    'c1-asc-3',
    { titolo: 'Prevedere e raccontare', descrizione: 'Bound to, was about to, was supposed to, le frasi al participio. Un dialogo: il viaggio in Scozia.', unitaId: 'c1-u3' },
    [
      { tipo: 'dettato', testo: "There's bound to be a lot of traffic.", traduzione: 'Ci sarà sicuramente molto traffico.' },
      {
        tipo: 'ascolta',
        audio: "He's unlikely to change his mind.",
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Difficilmente cambierà idea.', 'Probabilmente cambierà idea.', 'Ha già cambiato idea.'],
        corretta: 0,
        spiegazione: 'Unlikely to = difficilmente.',
      },
      { tipo: 'dettato', testo: 'I was about to leave when you called.', traduzione: 'Stavo per uscire quando hai chiamato.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: 'I was going to buy the tickets, but they were sold out.',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Volevo comprare i biglietti, ma erano esauriti.', 'Ho comprato i biglietti prima che finissero.', 'Comprerò i biglietti domani.'],
        corretta: 0,
      },
      {
        tipo: 'ascolta',
        audio: 'Having finished her work, she went for a run.',
        voce: 'uomo',
        domanda: 'Che cosa ha fatto prima?',
        opzioni: ['Ha finito il lavoro', 'È andata a correre', 'Ha fatto tutte e due le cose insieme'],
        corretta: 0,
        spiegazione: "Having + participio: un'azione finita prima dell'altra.",
      },
      { tipo: 'dettato', testo: 'You were supposed to be here at six.', traduzione: 'Dovevi essere qui alle sei.' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: viaggio, domanda: 'A che ora dovevano partire Sam e i suoi amici?', opzioni: ['Alle otto', 'Alle sei', 'Alle undici'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: viaggio,
        domanda: 'Perché hanno preso il treno?',
        opzioni: ['Il volo è stato cancellato', 'Il treno costava meno', "Avevano paura dell'aereo"],
        corretta: 0,
        spiegazione: '"The flight was cancelled."',
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: viaggio,
        domanda: 'Che cosa è successo quando stavano per arrivare?',
        opzioni: ["Il treno si è fermato per un'ora", 'Hanno perso il treno', 'Il treno è arrivato in anticipo'],
        corretta: 0,
        spiegazione: '"Just as we were about to arrive" = proprio quando stavamo per arrivare.',
      },
    ],
  ),
  ascolto(
    'c1-asc-4',
    { titolo: 'Argomentare con precisione', descrizione: 'Il passivo avanzato, le collocazioni, i connettivi, la prudenza. Un dialogo: una riunione di lavoro.', unitaId: 'c1-u4' },
    [
      { tipo: 'dettato', testo: 'The car needs washing.', traduzione: 'La macchina va lavata.' },
      {
        tipo: 'ascolta',
        audio: 'The new rules will take effect in March.',
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Le nuove regole entreranno in vigore a marzo.', 'Le nuove regole avranno poco effetto.', 'Le nuove regole sono state scritte a marzo.'],
        corretta: 0,
        spiegazione: 'Take effect = entrare in vigore.',
      },
      { tipo: 'dettato', testo: 'It seems that the plan is working.', traduzione: 'Sembra che il piano stia funzionando.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: 'The hotel was expensive. Nevertheless, we stayed there.',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ["L'albergo era caro, ma ci siamo stati lo stesso.", "L'albergo era caro, quindi non ci siamo stati.", "L'albergo non era caro, e ci siamo stati."],
        corretta: 0,
        spiegazione: 'Nevertheless = ciononostante.',
      },
      {
        tipo: 'ascolta',
        audio: 'My wallet got stolen on the bus.',
        voce: 'uomo',
        domanda: 'Che cosa è successo?',
        opzioni: ['Gli hanno rubato il portafoglio', 'Ha trovato un portafoglio', 'Ha perso il bus'],
        corretta: 0,
        spiegazione: 'Got stolen = è stato rubato.',
      },
      { tipo: 'dettato', testo: 'Young people tend to read less.', traduzione: 'I giovani tendono a leggere di meno.' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: riunione, domanda: "Com'è andato il mese per le vendite?", opzioni: ['Sono calate di nuovo', 'Sono salite', 'Sono rimaste uguali'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: riunione,
        domanda: 'Che cosa pensa Mark dei clienti?',
        opzioni: ['Che tendono a comprare online', 'Che non comprano più niente', 'Che preferiscono i negozi'],
        corretta: 0,
        spiegazione: '"It seems that customers tend to buy online now."',
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: riunione,
        domanda: 'Quando avrebbe dovuto essere pronto il sito nuovo?',
        opzioni: ['A maggio', 'Venerdì', 'Il mese prossimo'],
        corretta: 0,
        spiegazione: '"The new website should have been finished in May."',
      },
    ],
  ),
  ascolto(
    'c1-asc-5',
    { titolo: 'Le sfumature della lingua', descrizione: 'Modi di dire, phrasal verbs di tre parole, prefissi e suffissi. Un dialogo: il vicino rumoroso.', unitaId: 'c1-u5' },
    [
      { tipo: 'dettato', testo: 'The test was a piece of cake.', traduzione: 'Il test è stato facilissimo.' },
      {
        tipo: 'ascolta',
        audio: 'That dress cost an arm and a leg.',
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Quel vestito è costato un occhio della testa.', 'Quel vestito era a buon mercato.', 'Quel vestito era troppo lungo.'],
        corretta: 0,
        spiegazione: 'Cost an arm and a leg = costare moltissimo.',
      },
      { tipo: 'dettato', testo: 'She came up with a great idea.', traduzione: "Le è venuta un'ottima idea.", voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: "I'm trying to cut down on sugar.",
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Sto cercando di mangiare meno zucchero.', 'Sto cercando lo zucchero.', 'Ho finito lo zucchero.'],
        corretta: 0,
        spiegazione: 'Cut down on = ridurre.',
      },
      {
        tipo: 'ascolta',
        audio: 'Sorry, I think I misunderstood the question.',
        voce: 'uomo',
        domanda: 'Che cosa è successo?',
        opzioni: ['Ha capito male la domanda', 'Non ha sentito la domanda', 'Ha fatto una domanda sbagliata'],
        corretta: 0,
        spiegazione: 'Mis- = sbagliato: misunderstand = capire male.',
      },
      { tipo: 'dettato', testo: 'Thank you for your kindness.', traduzione: 'Grazie per la tua gentilezza.' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: vicino, domanda: 'Che cosa fa il vicino di Tom?', opzioni: ['Mette la musica alta tutte le sere', 'Fa le feste il fine settimana', 'Parcheggia davanti a casa sua'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: vicino,
        domanda: 'Com\'è stato il vicino quando Tom gli ha parlato?',
        opzioni: ['Per niente disponibile', 'Molto gentile', 'Si è scusato'],
        corretta: 0,
        spiegazione: '"He\'s completely unhelpful" = non vuole proprio aiutare.',
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: vicino,
        domanda: 'Che cosa consiglia Lucy?',
        opzioni: ['Di scrivere al padrone di casa', 'Di chiamare la polizia', 'Di cambiare casa'],
        corretta: 0,
        spiegazione: '"Why not write to the landlord?"',
      },
    ],
  ),
];
