import type { Ascolto, Esercizio, RigaDialogo } from '../tipi';

// Listening C2 — one set per unit, with the words and grammar of its lessons.
// Each set: dictations, "listen and choose" and a dialogue with three questions.
// To fix a sentence just edit it here: the voice re-reads it by itself.

type SenzaId<T> = T extends unknown ? Omit<T, 'id'> : never;

function ascolto(id: string, dati: Omit<Ascolto, 'id' | 'esercizi' | 'livello'>, esercizi: SenzaId<Esercizio>[]): Ascolto {
  return { id, livello: 'C2', ...dati, esercizi: esercizi.map((e, i) => ({ ...e, id: `${id}-e${i + 1}` }) as Esercizio) };
}

const DIALOGO = 'Ascolta il dialogo e rispondi.';
const CHE_COSA_VUOL_DIRE = 'Che cosa vuol dire?';

const albergo: RigaDialogo[] = [
  { chi: 'Receptionist', voce: 'donna', en: 'Good evening. How may I assist you?', it: 'Buonasera. Come posso aiutarla?' },
  { chi: 'Ospite', voce: 'uomo', en: 'I was wondering if you could change my room. The air conditioning is broken.', it: "Mi chiedevo se potesse cambiarmi la camera. L'aria condizionata è rotta." },
  { chi: 'Receptionist', voce: 'donna', en: "I'm afraid we're fully booked tonight. Would you mind waiting until tomorrow morning?", it: 'Temo che stasera siamo al completo. Le dispiacerebbe aspettare fino a domani mattina?' },
  { chi: 'Ospite', voce: 'uomo', en: "Not at all, but I'd be grateful if someone could look at the air conditioning.", it: "Per niente, ma le sarei grato se qualcuno potesse dare un'occhiata all'aria condizionata." },
  { chi: 'Receptionist', voce: 'donna', en: 'Certainly. I will send a technician right away.', it: 'Certamente. Mando subito un tecnico.' },
  { chi: 'Ospite', voce: 'uomo', en: 'Thank you. That is very kind of you.', it: 'Grazie. È molto gentile da parte sua.' },
];

const allenamento: RigaDialogo[] = [
  { chi: 'Jack', voce: 'uomo', en: 'How is the training going?', it: "Come va l'allenamento?" },
  { chi: 'Mia', voce: 'donna', en: 'The harder I train, the more tired I feel.', it: 'Più mi alleno, più mi sento stanca.' },
  { chi: 'Jack', voce: 'uomo', en: "Don't give up. It's no use worrying about it.", it: 'Non mollare. È inutile preoccuparsene.' },
  { chi: 'Mia', voce: 'donna', en: "However hard I try, I can't run more than five kilometres.", it: 'Per quanto mi sforzi, non riesco a correre più di cinque chilometri.' },
  { chi: 'Jack', voce: 'uomo', en: 'My coach, whose advice changed my life, says that patience is everything.', it: 'Il mio allenatore, i cui consigli mi hanno cambiato la vita, dice che la pazienza è tutto.' },
  { chi: 'Mia', voce: 'donna', en: 'Then I would like to meet him. A marathon is worth training for.', it: 'Allora mi piacerebbe conoscerlo. Per una maratona vale la pena allenarsi.' },
];

const vacanza: RigaDialogo[] = [
  { chi: 'Sophie', voce: 'donna', en: 'How was your trip?', it: 'Com\'è andato il viaggio?' },
  { chi: 'Dan', voce: 'uomo', en: 'Absolutely wonderful. We took a five-hour train through the mountains.', it: 'Assolutamente meraviglioso. Abbiamo preso un treno di cinque ore tra le montagne.' },
  { chi: 'Sophie', voce: 'donna', en: 'Was it cold?', it: 'Faceva freddo?' },
  { chi: 'Dan', voce: 'uomo', en: 'Bitterly cold! We strolled around the old town in thick coats.', it: 'Un freddo pungente! Abbiamo passeggiato per la città vecchia con cappotti pesanti.' },
  { chi: 'Sophie', voce: 'donna', en: 'And the food?', it: 'E il cibo?' },
  { chi: 'Dan', voce: 'uomo', en: 'Mouth-watering. I could hardly stop eating.', it: 'Una delizia. Facevo fatica a smettere di mangiare.' },
];

const poliziotto: RigaDialogo[] = [
  { chi: 'Agente', voce: 'uomo', en: 'Good morning. How can I help you?', it: 'Buongiorno. Come posso aiutarla?' },
  { chi: 'Signora', voce: 'donna', en: 'Someone stole my bag at the station this morning.', it: 'Qualcuno mi ha rubato la borsa alla stazione stamattina.' },
  { chi: 'Agente', voce: 'uomo', en: 'Was anyone hurt?', it: 'Qualcuno si è fatto male?' },
  { chi: 'Signora', voce: 'donna', en: "No, but losing my passport will affect my plans. I'm flying home on Friday.", it: 'No, ma la perdita del passaporto influirà sui miei piani. Venerdì torno a casa in aereo.' },
  { chi: 'Agente', voce: 'uomo', en: 'Try not to dwell on it. We will do our best, and your passport may turn up.', it: 'Cerchi di non rimuginarci. Faremo del nostro meglio, e il passaporto potrebbe saltare fuori.' },
  { chi: 'Signora', voce: 'donna', en: 'Thank you. A stitch in time saves nine, as they say: I will call the embassy now.', it: 'Grazie. Meglio prevenire che curare, come si dice: chiamo subito l\'ambasciata.' },
];

const dibattito: RigaDialogo[] = [
  { chi: 'Conduttrice', voce: 'donna', en: "Tonight's question: should cities ban cars from the centre?", it: 'La domanda di stasera: le città dovrebbero vietare le auto nel centro?' },
  { chi: 'Adam', voce: 'uomo', en: 'Granted, cars are useful. However, they cause pollution and noise.', it: 'Certo, le auto sono utili. Però causano inquinamento e rumore.' },
  { chi: 'Conduttrice', voce: 'donna', en: "Isn't that a bit extreme?", it: "Non è un po' estremo?" },
  { chi: 'Adam', voce: 'uomo', en: 'It could be argued that this is not extreme at all. What is more, shops usually earn more when the streets are quiet.', it: 'Si potrebbe sostenere che non lo sia affatto. Per di più, i negozi di solito guadagnano di più quando le strade sono tranquille.' },
  { chi: 'Conduttrice', voce: 'donna', en: "I'm not sure I entirely agree, but it's an interesting idea.", it: "Non sono sicura di essere del tutto d'accordo, ma è un'idea interessante." },
  { chi: 'Adam', voce: 'uomo', en: 'On balance, I think the benefits outweigh the risks.', it: 'A conti fatti, penso che i vantaggi superino i rischi.' },
];

export const ASCOLTI_C2: Ascolto[] = [
  ascolto(
    'c2-asc-1',
    { titolo: 'Il registro e il garbo', descrizione: 'Chiedere con garbo, dire no, non ripetere. Un dialogo: alla reception di un albergo.', unitaId: 'c2-u1' },
    [
      { tipo: 'dettato', testo: 'Would you mind turning the music down?', traduzione: 'Ti dispiacerebbe abbassare la musica?' },
      {
        tipo: 'ascolta',
        audio: "I'd be grateful if you could reply by Monday.",
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Le sarei grato se rispondesse entro lunedì.', 'Le risponderò lunedì.', 'Non ho risposto lunedì.'],
        corretta: 0,
        spiegazione: "I'd be grateful if you could… è una richiesta formale e cortese.",
      },
      { tipo: 'dettato', testo: 'I love tea, and so does my sister.', traduzione: 'Amo il tè, e anche mia sorella.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: "I can't swim, but my brother can.",
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Io non so nuotare, ma mio fratello sì.', 'Né io né mio fratello sappiamo nuotare.', 'Mio fratello non sa nuotare, ma io sì.'],
        corretta: 0,
        spiegazione: 'Dopo but, can sostituisce "can swim".',
      },
      {
        tipo: 'ascolta',
        audio: 'She has not finished, but I have.',
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Lei non ha finito, ma io sì.', 'Lei ha finito, ma io no.', 'Né lei né io abbiamo finito.'],
        corretta: 0,
        spiegazione: 'Dopo but, have sostituisce "have finished".',
      },
      { tipo: 'dettato', testo: 'The meeting has been postponed until Thursday.', traduzione: 'La riunione è stata rinviata a giovedì.' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: albergo, domanda: "Che cosa non funziona nella camera dell'ospite?", opzioni: ["L'aria condizionata", 'La luce', 'La televisione'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: albergo,
        domanda: "Perché l'albergo non può cambiare la camera?",
        opzioni: ['Stasera è al completo', 'Il cliente non ha pagato', 'La camera nuova è sporca'],
        corretta: 0,
        spiegazione: '"We\'re fully booked tonight" = siamo al completo.',
      },
      { tipo: 'ascolta', consegna: DIALOGO, audio: albergo, domanda: 'Che cosa farà la receptionist?', opzioni: ['Manderà subito un tecnico', 'Chiamerà la polizia', 'Offrirà una cena'], corretta: 0 },
    ],
  ),
  ascolto(
    'c2-asc-2',
    { titolo: 'Strutture avanzate', descrizione: 'Più… più…, per quanto, whose, le espressioni con -ing. Un dialogo: la maratona.', unitaId: 'c2-u2' },
    [
      { tipo: 'dettato', testo: 'The more you practise, the better you get.', traduzione: 'Più ti eserciti, più migliori.' },
      {
        tipo: 'ascolta',
        audio: "Much as I like him, I don't trust him.",
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Per quanto mi piaccia, non mi fido di lui.', 'Mi piace perché mi fido di lui.', 'Non mi piace e non mi fido di lui.'],
        corretta: 0,
        spiegazione: 'Much as… = per quanto…',
      },
      { tipo: 'dettato', testo: 'No matter how hard I try, I forget her name.', traduzione: 'Per quanto mi sforzi, dimentico il suo nome.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: 'The author whose book I borrowed lives nearby.',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ["L'autore di cui ho preso in prestito il libro abita qui vicino.", "L'autore che ha scritto il libro abita lontano.", 'Ho preso in prestito il libro del mio vicino.'],
        corretta: 0,
        spiegazione: 'Whose = il cui.',
      },
      { tipo: 'dettato', testo: 'It is no use arguing with him.', traduzione: 'È inutile discutere con lui.' },
      {
        tipo: 'ascolta',
        audio: 'It is nowhere near as cold as last winter.',
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ["Non fa affatto freddo come l'inverno scorso.", "Fa più freddo dell'inverno scorso.", "Fa freddo come l'inverno scorso."],
        corretta: 0,
        spiegazione: 'Nowhere near as… as = molto meno di.',
      },
      { tipo: 'ascolta', consegna: DIALOGO, audio: allenamento, domanda: 'Come si sente Mia?', opzioni: ['Più si allena, più è stanca', 'Piena di energia', 'Non si allena'], corretta: 0 },
      { tipo: 'ascolta', consegna: DIALOGO, audio: allenamento, domanda: 'Quanti chilometri riesce a correre Mia?', opzioni: ['Non più di cinque', 'Dieci', 'Venti'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: allenamento,
        domanda: 'Che cosa pensa Mia della maratona?',
        opzioni: ['Che vale la pena allenarsi', 'Che è inutile', 'Che è troppo facile'],
        corretta: 0,
        spiegazione: '"A marathon is worth training for."',
      },
    ],
  ),
  ascolto(
    'c2-asc-3',
    { titolo: 'Descrivere e raccontare con stile', descrizione: 'Aggettivi composti, verbi precisi, avverbi che rinforzano. Un dialogo: un viaggio in montagna.', unitaId: 'c2-u3' },
    [
      { tipo: 'dettato', testo: 'We took a three-hour flight to Madrid.', traduzione: 'Abbiamo preso un volo di tre ore per Madrid.' },
      {
        tipo: 'ascolta',
        audio: 'The children giggled in the back of the car.',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ["I bambini ridacchiavano sul sedile posteriore dell'auto.", 'I bambini urlavano in macchina.', 'I bambini dormivano dietro.'],
        corretta: 0,
        spiegazione: 'Giggle = ridacchiare.',
      },
      { tipo: 'dettato', testo: 'She glanced at her watch and sighed.', traduzione: "Diede un'occhiata all'orologio e sospirò.", voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: 'I was utterly exhausted after the long walk.',
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Dopo la lunga camminata ero completamente esausto.', 'Dopo la camminata mi sentivo benissimo.', 'La camminata è stata troppo breve.'],
        corretta: 0,
        spiegazione: 'Utterly exhausted = completamente esausto.',
      },
      { tipo: 'dettato', testo: 'He muttered that he was tired.', traduzione: 'Borbottò di essere stanco.' },
      {
        tipo: 'ascolta',
        audio: 'It is highly unlikely that the train will be late.',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['È molto improbabile che il treno sia in ritardo.', 'È probabile che il treno sia in ritardo.', 'Il treno è già in ritardo.'],
        corretta: 0,
        spiegazione: 'Highly unlikely = molto improbabile.',
      },
      { tipo: 'ascolta', consegna: DIALOGO, audio: vacanza, domanda: 'Quanto è durato il viaggio in treno?', opzioni: ['Cinque ore', 'Tre ore', 'Un giorno'], corretta: 0 },
      { tipo: 'ascolta', consegna: DIALOGO, audio: vacanza, domanda: "Com'era il tempo?", opzioni: ['Faceva un freddo pungente', 'Faceva caldo', 'Pioveva'], corretta: 0, spiegazione: '"Bitterly cold" = un freddo pungente.' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: vacanza, domanda: 'Che cosa dice Dan del cibo?', opzioni: ['Che era buonissimo', 'Che era deludente', 'Che era troppo caro'], corretta: 0, spiegazione: '"Mouth-watering" = che fa venire l\'acquolina in bocca.' },
    ],
  ),
  ascolto(
    'c2-asc-4',
    { titolo: 'Parole e sfumature', descrizione: 'Proverbi, parole che si confondono, verbi formali. Un dialogo: una borsa rubata.', unitaId: 'c2-u4' },
    [
      { tipo: 'dettato', testo: 'Every cloud has a silver lining.', traduzione: 'Non tutto il male vien per nuocere.' },
      {
        tipo: 'ascolta',
        audio: 'Actions speak louder than words.',
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['I fatti contano più delle parole.', 'Le parole contano più dei fatti.', 'Parlare forte aiuta.'],
        corretta: 0,
        spiegazione: 'È un proverbio: le azioni "parlano" più forte delle parole.',
      },
      { tipo: 'dettato', testo: 'All staff must comply with the new regulations.', traduzione: 'Tutto il personale deve rispettare le nuove norme.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: 'The thieves robbed a small shop on Sunday.',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['I ladri hanno rapinato un negozietto domenica.', 'I ladri hanno rubato una macchina domenica.', 'Il negozio è chiuso la domenica.'],
        corretta: 0,
        spiegazione: 'Si rapina un luogo (rob), si ruba una cosa (steal).',
      },
      { tipo: 'dettato', testo: 'There has been a sharp rise in the price of petrol.', traduzione: 'Si è registrato un forte aumento del prezzo della benzina.' },
      {
        tipo: 'ascolta',
        audio: 'The company caters for families with small children.',
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ["L'azienda si rivolge alle famiglie con bambini piccoli.", "L'azienda vende solo ai bambini.", "Le famiglie lavorano per l'azienda."],
        corretta: 0,
        spiegazione: 'Cater for = soddisfare le esigenze di.',
      },
      { tipo: 'ascolta', consegna: DIALOGO, audio: poliziotto, domanda: 'Che cosa è stato rubato alla signora?', opzioni: ['La borsa', 'La bicicletta', 'Il telefono'], corretta: 0 },
      { tipo: 'ascolta', consegna: DIALOGO, audio: poliziotto, domanda: 'Quando parte la signora?', opzioni: ['Venerdì', 'Lunedì', 'Domani'], corretta: 0 },
      { tipo: 'ascolta', consegna: DIALOGO, audio: poliziotto, domanda: 'Che cosa farà la signora adesso?', opzioni: ["Chiamerà l'ambasciata", 'Tornerà in albergo', 'Comprerà un passaporto nuovo'], corretta: 0 },
    ],
  ),
  ascolto(
    'c2-asc-5',
    { titolo: 'Argomentare e persuadere', descrizione: 'Costruire un argomento, understatement, lettere formali. Un dialogo: un dibattito alla radio.', unitaId: 'c2-u5' },
    [
      { tipo: 'dettato', testo: 'It could be argued that the plan is too expensive.', traduzione: 'Si potrebbe sostenere che il piano sia troppo costoso.' },
      {
        tipo: 'ascolta',
        audio: 'All things considered, it was a good decision.',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Tutto sommato, è stata una buona decisione.', 'È stata una decisione sbagliata.', 'Non ho ancora deciso.'],
        corretta: 0,
        spiegazione: 'All things considered = tutto sommato.',
      },
      { tipo: 'dettato', testo: 'I am writing to enquire about your language courses.', traduzione: 'Scrivo per avere informazioni sui vostri corsi di lingua.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: "It wasn't a bad concert, to be honest.",
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Non è stato un brutto concerto, a dire il vero.', 'È stato un concerto bruttissimo.', 'Non sono andato al concerto.'],
        corretta: 0,
        spiegazione: 'Not a bad… è un modo di dire che era buono.',
      },
      { tipo: 'dettato', testo: 'Please find attached a copy of the invoice.', traduzione: 'In allegato trova una copia della fattura.' },
      {
        tipo: 'ascolta',
        audio: 'I would be grateful if you could confirm the date.',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Le sarei grato se potesse confermare la data.', 'Ti confermo la data.', 'Non voglio confermare la data.'],
        corretta: 0,
        spiegazione: 'I would be grateful if you could… = le sarei grato se potesse…',
      },
      { tipo: 'ascolta', consegna: DIALOGO, audio: dibattito, domanda: 'Di che cosa discutono?', opzioni: ['Se vietare le auto nel centro', 'Se costruire più parcheggi', 'Se aprire un nuovo negozio'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: dibattito,
        domanda: 'Che cosa dice Adam dei negozi?',
        opzioni: ['Di solito guadagnano di più con le strade tranquille', 'Guadagnano meno senza auto', 'Chiudono presto'],
        corretta: 0,
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: dibattito,
        domanda: 'Che cosa pensa la conduttrice?',
        opzioni: ["Non è del tutto d'accordo", "È d'accordo su tutto", 'Non ha ascoltato'],
        corretta: 0,
        spiegazione: '"I\'m not sure I entirely agree" = non sono del tutto d\'accordo.',
      },
    ],
  ),
];
