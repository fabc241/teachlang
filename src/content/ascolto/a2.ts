import type { Ascolto, Esercizio, RigaDialogo } from '../tipi';

// Listening A2 — one set per unit, with the words and grammar of its lessons.
// Each set: dictations, "listen and choose" and a dialogue with three questions.
// To fix a sentence just edit it here: the voice re-reads it by itself.

type SenzaId<T> = T extends unknown ? Omit<T, 'id'> : never;

function ascolto(id: string, dati: Omit<Ascolto, 'id' | 'esercizi' | 'livello'>, esercizi: SenzaId<Esercizio>[]): Ascolto {
  return { id, livello: 'A2', ...dati, esercizi: esercizi.map((e, i) => ({ ...e, id: `${id}-e${i + 1}` }) as Esercizio) };
}

const DIALOGO = 'Ascolta il dialogo e rispondi.';
const CHE_COSA_VUOL_DIRE = 'Che cosa vuol dire?';
const CHE_COSA_TI_CHIEDE = 'Che cosa ti chiede?';
const RISPOSTA_GIUSTA = 'Qual è la risposta giusta?';

const giornata: RigaDialogo[] = [
  { chi: 'Kate', voce: 'donna', en: 'What time do you get up, Paul?', it: 'A che ora ti alzi, Paul?' },
  { chi: 'Paul', voce: 'uomo', en: 'I usually get up at six. I start work at seven.', it: 'Di solito mi alzo alle sei. Comincio a lavorare alle sette.' },
  { chi: 'Kate', voce: 'donna', en: "That's early! Do you have breakfast at home?", it: 'È presto! Fai colazione a casa?' },
  { chi: 'Paul', voce: 'uomo', en: "No, I don't. I have a coffee at the station.", it: 'No. Prendo un caffè alla stazione.' },
  { chi: 'Kate', voce: 'donna', en: 'And what do you do on Sundays?', it: 'E che cosa fai la domenica?' },
  { chi: 'Paul', voce: 'uomo', en: 'I never work on Sundays. I sometimes play football with my son.', it: 'La domenica non lavoro mai. A volte gioco a calcio con mio figlio.' },
];

const appartamento: RigaDialogo[] = [
  { chi: 'Anna', voce: 'donna', en: 'Hello. Is the flat in King Street still free?', it: "Buongiorno. L'appartamento in King Street è ancora libero?" },
  { chi: 'Mr Brown', voce: 'uomo', en: 'Yes, it is. There are two bedrooms and a big kitchen.', it: 'Sì. Ci sono due camere da letto e una cucina grande.' },
  { chi: 'Anna', voce: 'donna', en: 'Is there a garden?', it: "C'è un giardino?" },
  { chi: 'Mr Brown', voce: 'uomo', en: "No, there isn't, but there's a park opposite the flat.", it: "No, ma c'è un parco di fronte all'appartamento." },
  { chi: 'Anna', voce: 'donna', en: 'Are there any shops near the flat?', it: "Ci sono dei negozi vicino all'appartamento?" },
  { chi: 'Mr Brown', voce: 'uomo', en: "Yes. There's a supermarket next to the station, and there are some nice cafés.", it: "Sì. C'è un supermercato accanto alla stazione e ci sono dei bei bar." },
];

const alTelefono: RigaDialogo[] = [
  { chi: 'Luca', voce: 'uomo', en: 'Hi Sara! What are you doing?', it: 'Ciao Sara! Che cosa stai facendo?' },
  { chi: 'Sara', voce: 'donna', en: "I'm cooking dinner. My brother is helping me.", it: 'Sto preparando la cena. Mi sta aiutando mio fratello.' },
  { chi: 'Luca', voce: 'uomo', en: "Can I come too? I'm not doing anything.", it: "Posso venire anch'io? Non sto facendo niente." },
  { chi: 'Sara', voce: 'donna', en: 'Of course! But you have to bring some bread.', it: 'Certo! Ma devi portare del pane.' },
  { chi: 'Luca', voce: 'uomo', en: 'No problem. I can buy it at the shop near my house.', it: 'Nessun problema. Posso comprarlo al negozio vicino a casa mia.' },
  { chi: 'Sara', voce: 'donna', en: 'Great. See you at eight!', it: 'Benissimo. Ci vediamo alle otto!' },
];

const fineSettimana: RigaDialogo[] = [
  { chi: 'Emma', voce: 'donna', en: 'Hi Tom! How was your weekend?', it: "Ciao Tom! Com'è andato il fine settimana?" },
  { chi: 'Tom', voce: 'uomo', en: 'It was great. I went to the sea with my friends.', it: 'Benissimo. Sono andato al mare con i miei amici.' },
  { chi: 'Emma', voce: 'donna', en: 'Was the weather good?', it: 'Il tempo era bello?' },
  { chi: 'Tom', voce: 'uomo', en: 'Yes, it was sunny on Saturday, but on Sunday it rained.', it: "Sì, sabato c'era il sole, ma domenica ha piovuto." },
  { chi: 'Emma', voce: 'donna', en: 'What did you do on Sunday?', it: 'Che cosa avete fatto domenica?' },
  { chi: 'Tom', voce: 'uomo', en: 'We stayed at the hotel and played cards. And you?', it: "Siamo rimasti in albergo e abbiamo giocato a carte. E tu?" },
  { chi: 'Emma', voce: 'donna', en: "I didn't go out. I watched a film at home.", it: 'Non sono uscita. Ho guardato un film a casa.' },
];

const alRistorante: RigaDialogo[] = [
  { chi: 'Cameriere', voce: 'uomo', en: 'Good evening. What would you like?', it: 'Buonasera. Che cosa desidera?' },
  { chi: 'Julia', voce: 'donna', en: "I'd like the fish, please. Is it better than the chicken?", it: 'Vorrei il pesce, per favore. È meglio del pollo?' },
  { chi: 'Cameriere', voce: 'uomo', en: "Yes, it's the best dish on the menu. Would you like something to drink?", it: 'Sì, è il piatto migliore del menù. Desidera qualcosa da bere?' },
  { chi: 'Julia', voce: 'donna', en: "A glass of water, please. I'm going to drive later.", it: "Un bicchiere d'acqua, per favore. Dopo devo guidare." },
  { chi: 'Cameriere', voce: 'uomo', en: "Of course. I'll bring it now.", it: 'Certo. Gliela porto subito.' },
];

export const ASCOLTI_A2: Ascolto[] = [
  ascolto(
    'a2-asc-1',
    { titolo: 'Una giornata normale', descrizione: 'Abitudini, do e does, quanto spesso, a che ora. Un dialogo: la giornata di Paul.', unitaId: 'a2-u1' },
    [
      { tipo: 'dettato', testo: 'She works in a bank.', traduzione: 'Lavora in una banca.' },
      {
        tipo: 'ascolta',
        audio: "He doesn't like coffee.",
        opzioni: ["He doesn't like coffee.", "He didn't like coffee.", "She doesn't like coffee."],
        corretta: 0,
        spiegazione: '"doesn\'t" è il presente (non gli piace), "didn\'t" il passato.',
      },
      { tipo: 'dettato', testo: 'Do you speak English?', traduzione: 'Parli inglese?', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: 'What time does the film start?',
        voce: 'uomo',
        domanda: CHE_COSA_TI_CHIEDE,
        opzioni: ['A che ora comincia il film?', 'A che ora finisce il film?', 'Che film guardi?'],
        corretta: 0,
      },
      {
        tipo: 'ascolta',
        audio: 'Do you live near here?',
        domanda: RISPOSTA_GIUSTA,
        opzioni: ['Yes, I do.', 'Yes, I live.', 'Yes, I am.'],
        corretta: 0,
        spiegazione: 'Alla domanda con do si risponde con do: "Yes, I do."',
      },
      { tipo: 'dettato', testo: 'I always have breakfast at eight.', traduzione: 'Faccio sempre colazione alle otto.' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: giornata, domanda: 'A che ora si alza Paul?', opzioni: ['Alle sei', 'Alle sette', 'Alle otto'], corretta: 0 },
      { tipo: 'ascolta', consegna: DIALOGO, audio: giornata, domanda: 'Dove prende il caffè Paul?', opzioni: ['Alla stazione', 'A casa', 'In ufficio'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: giornata,
        domanda: 'Che cosa fa Paul a volte la domenica?',
        opzioni: ['Gioca a calcio con suo figlio', 'Lavora', 'Va in stazione'],
        corretta: 0,
        spiegazione: '"I sometimes play football" = a volte gioco a calcio.',
      },
    ],
  ),
  ascolto(
    'a2-asc-2',
    { titolo: 'Che cosa c\'è?', descrizione: 'There is, some e any, much e many, dove sono le cose. Un dialogo: un appartamento in affitto.', unitaId: 'a2-u2' },
    [
      { tipo: 'dettato', testo: 'There are two chairs in the kitchen.', traduzione: 'Ci sono due sedie in cucina.' },
      {
        tipo: 'ascolta',
        audio: 'How many people live here?',
        voce: 'uomo',
        domanda: CHE_COSA_TI_CHIEDE,
        opzioni: ['Quante persone abitano qui?', 'Quanto costa abitare qui?', 'Chi abita qui?'],
        corretta: 0,
      },
      { tipo: 'dettato', testo: 'Is there any milk?', traduzione: "C'è del latte?", voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: "There isn't much time.",
        opzioni: ["There isn't much time.", "There aren't many times.", "There isn't any time."],
        corretta: 0,
        spiegazione: '"time" (tempo) non si conta: much.',
      },
      {
        tipo: 'ascolta',
        audio: "Where's the station?",
        voce: 'uomo',
        domanda: RISPOSTA_GIUSTA,
        opzioni: ["It's next to the park.", "It's next the park.", "There's next to the park."],
        corretta: 0,
        spiegazione: 'Serve to: next to. E per dire dov\'è una cosa: "It\'s…".',
      },
      { tipo: 'dettato', testo: 'The bank is opposite the post office.', traduzione: "La banca è di fronte all'ufficio postale." },
      { tipo: 'ascolta', consegna: DIALOGO, audio: appartamento, domanda: 'Quante camere da letto ci sono?', opzioni: ['Due', 'Una', 'Tre'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: appartamento,
        domanda: "Che cosa c'è di fronte all'appartamento?",
        opzioni: ['Un parco', 'Un giardino', 'Una stazione'],
        corretta: 0,
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: appartamento,
        domanda: "Dov'è il supermercato?",
        opzioni: ['Accanto alla stazione', "Di fronte all'appartamento", 'Dietro il parco'],
        corretta: 0,
        spiegazione: '"next to the station" = accanto alla stazione.',
      },
    ],
  ),
  ascolto(
    'a2-asc-3',
    { titolo: 'Che cosa stai facendo?', descrizione: 'Il present continuous, me, him, her, e can, must, have to. Un dialogo: una telefonata.', unitaId: 'a2-u3' },
    [
      { tipo: 'dettato', testo: "She's reading a book.", traduzione: 'Sta leggendo un libro.' },
      {
        tipo: 'ascolta',
        audio: "He's playing in the garden.",
        voce: 'uomo',
        opzioni: ["He's playing in the garden.", 'He plays in the garden.', "She's playing in the garden."],
        corretta: 0,
        spiegazione: '"He\'s playing" = sta giocando adesso; "He plays" = gioca di solito.',
      },
      { tipo: 'dettato', testo: 'Can you help me?', traduzione: 'Mi puoi aiutare?', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: "I don't know him.",
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Non lo conosco.', 'Non la conosco.', 'Non mi conosce.'],
        corretta: 0,
        spiegazione: '"him" = lui, lo. "her" = lei, la.',
      },
      {
        tipo: 'ascolta',
        audio: "You mustn't smoke here.",
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Qui non si può fumare.', 'Qui puoi fumare.', 'Qui non sei obbligato a fumare.'],
        corretta: 0,
        spiegazione: '"mustn\'t" è un divieto: non devi, è vietato.',
      },
      { tipo: 'dettato', testo: 'We have to go now.', traduzione: 'Adesso dobbiamo andare.' },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: alTelefono,
        domanda: 'Che cosa sta facendo Sara?',
        opzioni: ['Sta preparando la cena', 'Sta facendo la spesa', 'Sta guardando la TV'],
        corretta: 0,
      },
      { tipo: 'ascolta', consegna: DIALOGO, audio: alTelefono, domanda: 'Chi aiuta Sara?', opzioni: ['Suo fratello', 'Sua madre', 'Luca'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: alTelefono,
        domanda: 'Che cosa deve portare Luca?',
        opzioni: ['Il pane', 'Il vino', 'Il dolce'],
        corretta: 0,
        spiegazione: '"you have to bring some bread" = devi portare del pane.',
      },
    ],
  ),
  ascolto(
    'a2-asc-4',
    { titolo: 'Com\'è andata?', descrizione: 'Was e were, il past simple e i verbi irregolari. Un dialogo: il fine settimana di Tom.', unitaId: 'a2-u4' },
    [
      { tipo: 'dettato', testo: 'I was at home yesterday.', traduzione: 'Ieri ero a casa.' },
      {
        tipo: 'ascolta',
        audio: 'Where were you last night?',
        voce: 'uomo',
        domanda: CHE_COSA_TI_CHIEDE,
        opzioni: ["Dov'eri ieri sera?", 'Dove sei stasera?', 'Dove vai domani sera?'],
        corretta: 0,
        spiegazione: '"last night" = ieri sera.',
      },
      { tipo: 'dettato', testo: 'We bought a new car.', traduzione: 'Abbiamo comprato una macchina nuova.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: "She didn't call me.",
        opzioni: ["She didn't call me.", "She doesn't call me.", "She didn't call him."],
        corretta: 0,
      },
      {
        tipo: 'ascolta',
        audio: 'Did you enjoy the party?',
        voce: 'uomo',
        domanda: RISPOSTA_GIUSTA,
        opzioni: ['Yes, I did.', 'Yes, I enjoyed.', 'Yes, I was.'],
        corretta: 0,
        spiegazione: 'Alla domanda con did si risponde con did: "Yes, I did."',
      },
      { tipo: 'dettato', testo: 'Did you see the match?', traduzione: 'Hai visto la partita?' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: fineSettimana, domanda: 'Dove è andato Tom?', opzioni: ['Al mare', 'In montagna', 'In città'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: fineSettimana,
        domanda: 'Che tempo ha fatto domenica?',
        opzioni: ['Ha piovuto', "C'era il sole", 'Ha nevicato'],
        corretta: 0,
        spiegazione: '"on Sunday it rained" = domenica ha piovuto.',
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: fineSettimana,
        domanda: 'Che cosa ha fatto Emma?',
        opzioni: ['Ha guardato un film a casa', 'È andata al mare', 'Ha giocato a carte'],
        corretta: 0,
      },
    ],
  ),
  ascolto(
    'a2-asc-5',
    { titolo: 'Al ristorante', descrizione: 'Paragoni, il futuro e "vorrei". Un dialogo: Julia ordina la cena.', unitaId: 'a2-u5' },
    [
      { tipo: 'dettato', testo: 'My brother is taller than me.', traduzione: 'Mio fratello è più alto di me.' },
      {
        tipo: 'ascolta',
        audio: 'Would you like a coffee?',
        voce: 'uomo',
        domanda: RISPOSTA_GIUSTA,
        opzioni: ['Yes, please.', 'Yes, I would like.', 'Yes, I like.'],
        corretta: 0,
        spiegazione: 'Per accettare un\'offerta: "Yes, please." ("Yes, I like" vuol dire "sì, mi piace").',
      },
      { tipo: 'dettato', testo: "I'll call you tomorrow.", traduzione: 'Ti chiamo domani.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: "It's the most expensive hotel in town.",
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ["È l'albergo più caro della città.", 'È un albergo più caro degli altri.', "È l'albergo meno caro della città."],
        corretta: 0,
        spiegazione: '"the most expensive" = il più caro.',
      },
      {
        tipo: 'ascolta',
        audio: 'I think it will rain tomorrow.',
        voce: 'uomo',
        opzioni: ['I think it will rain tomorrow.', 'I think it rained yesterday.', "I think it'll rain today."],
        corretta: 0,
      },
      { tipo: 'dettato', testo: "We're going to visit Rome next summer.", traduzione: "L'estate prossima visiteremo Roma." },
      { tipo: 'ascolta', consegna: DIALOGO, audio: alRistorante, domanda: 'Che cosa ordina Julia?', opzioni: ['Il pesce', 'Il pollo', 'La pizza'], corretta: 0 },
      { tipo: 'ascolta', consegna: DIALOGO, audio: alRistorante, domanda: 'Che cosa beve Julia?', opzioni: ['Acqua', 'Vino', 'Caffè'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: alRistorante,
        domanda: "Perché Julia prende l'acqua?",
        opzioni: ['Perché dopo deve guidare', 'Perché il vino è caro', 'Perché il vino non le piace'],
        corretta: 0,
        spiegazione: '"I\'m going to drive later" = dopo guiderò.',
      },
    ],
  ),
];
