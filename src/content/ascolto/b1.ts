import type { Ascolto, Esercizio, RigaDialogo } from '../tipi';

// Listening B1 — one set per unit, with the words and grammar of its lessons.
// Each set: dictations, "listen and choose" and a dialogue with three questions.
// To fix a sentence just edit it here: the voice re-reads it by itself.

type SenzaId<T> = T extends unknown ? Omit<T, 'id'> : never;

function ascolto(id: string, dati: Omit<Ascolto, 'id' | 'esercizi' | 'livello'>, esercizi: SenzaId<Esercizio>[]): Ascolto {
  return { id, livello: 'B1', ...dati, esercizi: esercizi.map((e, i) => ({ ...e, id: `${id}-e${i + 1}` }) as Esercizio) };
}

const DIALOGO = 'Ascolta il dialogo e rispondi.';
const CHE_COSA_VUOL_DIRE = 'Che cosa vuol dire?';
const CHE_COSA_TI_CHIEDE = 'Che cosa ti chiede?';
const RISPOSTA_GIUSTA = 'Qual è la risposta giusta?';

const giappone: RigaDialogo[] = [
  { chi: 'Lucy', voce: 'donna', en: 'Have you ever been to Japan, Mark?', it: 'Sei mai stato in Giappone, Mark?' },
  { chi: 'Mark', voce: 'uomo', en: "Yes, I have. I went there two years ago with my sister.", it: 'Sì. Ci sono andato due anni fa con mia sorella.' },
  { chi: 'Lucy', voce: 'donna', en: 'Did you like it?', it: 'Ti è piaciuto?' },
  { chi: 'Mark', voce: 'uomo', en: "I loved it. I've never eaten so much good food in my life.", it: 'Mi è piaciuto tantissimo. Non ho mai mangiato così tanto cibo buono in vita mia.' },
  { chi: 'Lucy', voce: 'donna', en: "I've always wanted to go, but I haven't saved enough money yet.", it: 'Ho sempre voluto andarci, ma non ho ancora messo da parte abbastanza soldi.' },
  { chi: 'Mark', voce: 'uomo', en: "My sister has just gone back there. She's working in Tokyo for six months.", it: 'Mia sorella è appena tornata in Giappone. Lavora a Tokyo per sei mesi.' },
];

const portafoglio: RigaDialogo[] = [
  { chi: 'Kate', voce: 'donna', en: 'You look upset, Sam. What happened?', it: 'Sembri sconvolto, Sam. Che cosa è successo?' },
  { chi: 'Sam', voce: 'uomo', en: 'I lost my wallet this morning. I was reading on the bus and I left it on the seat.', it: 'Stamattina ho perso il portafoglio. Stavo leggendo sull\'autobus e l\'ho lasciato sul sedile.' },
  { chi: 'Kate', voce: 'donna', en: 'Oh no! Did you go back?', it: 'Oh no! Sei tornato indietro?' },
  { chi: 'Sam', voce: 'uomo', en: 'Yes, but by the time I realised, the bus had already left.', it: "Sì, ma quando me ne sono accorto, l'autobus era già partito." },
  { chi: 'Kate', voce: 'donna', en: 'So you never found it?', it: "Quindi non l'hai più trovato?" },
  { chi: 'Sam', voce: 'uomo', en: 'Actually, I did. Although I was worried, the driver had found it.', it: "In realtà sì. Anche se ero preoccupato, l'autista l'aveva trovato." },
];

const dormire: RigaDialogo[] = [
  { chi: 'Emma', voce: 'donna', en: "I can't sleep at night. I'm always tired at work.", it: 'Di notte non riesco a dormire. Al lavoro sono sempre stanca.' },
  { chi: 'Ben', voce: 'uomo', en: 'You should stop drinking coffee in the afternoon.', it: 'Dovresti smettere di bere caffè il pomeriggio.' },
  { chi: 'Emma', voce: 'donna', en: 'I only have one cup after lunch.', it: 'Ne prendo solo una tazza dopo pranzo.' },
  { chi: 'Ben', voce: 'uomo', en: 'Then it might be your phone. If I were you, I would leave it in the kitchen at night.', it: 'Allora potrebbe essere il telefono. Se fossi in te, la sera lo lascerei in cucina.' },
  { chi: 'Emma', voce: 'donna', en: "That's a good idea. If it doesn't work, I'll see a doctor.", it: 'È una buona idea. Se non funziona, andrò dal medico.' },
];

const castello: RigaDialogo[] = [
  { chi: 'Guida', voce: 'donna', en: 'Welcome to the castle. It was built about five hundred years ago.', it: 'Benvenuti al castello. È stato costruito circa cinquecento anni fa.' },
  { chi: 'Turista', voce: 'uomo', en: 'Who lived here?', it: 'Chi ci abitava?' },
  { chi: 'Guida', voce: 'donna', en: 'A rich family whose name was Grey. This is the room where they had their parties.', it: 'Una famiglia ricca che si chiamava Grey. Questa è la sala dove davano le loro feste.' },
  { chi: 'Turista', voce: 'uomo', en: 'Are the paintings original?', it: 'I quadri sono originali?' },
  { chi: 'Guida', voce: 'donna', en: 'Most of them, yes. They were painted by a local artist. The garden is closed today, because it is being cleaned.', it: 'Quasi tutti, sì. Sono stati dipinti da un artista del posto. Oggi il giardino è chiuso perché lo stanno pulendo.' },
];

const messaggio: RigaDialogo[] = [
  { chi: 'Paul', voce: 'uomo', en: 'Did Sara call while I was out?', it: 'Mi ha chiamato Sara mentre ero fuori?' },
  { chi: 'Anna', voce: 'donna', en: 'Yes. She said she would be late for dinner.', it: 'Sì. Ha detto che avrebbe fatto tardi per la cena.' },
  { chi: 'Paul', voce: 'uomo', en: 'Did she say why?', it: 'Ha detto perché?' },
  { chi: 'Anna', voce: 'donna', en: 'She told me she had missed the train. She asked if you could pick her up at the station.', it: 'Mi ha detto che aveva perso il treno. Ha chiesto se puoi andarla a prendere alla stazione.' },
  { chi: 'Paul', voce: 'uomo', en: "Of course. I don't mind driving. What time?", it: 'Certo. Guidare non mi pesa. A che ora?' },
  { chi: 'Anna', voce: 'donna', en: 'At nine. She told you not to be late!', it: 'Alle nove. Ha detto di non fare tardi!' },
];

export const ASCOLTI_B1: Ascolto[] = [
  ascolto(
    'b1-asc-1',
    { titolo: 'Esperienze', descrizione: 'Ever e never, just, already, yet, since e for. Un dialogo: un viaggio in Giappone.', unitaId: 'b1-u1' },
    [
      { tipo: 'dettato', testo: "I've never been to Australia.", traduzione: 'Non sono mai stato in Australia.' },
      {
        tipo: 'ascolta',
        audio: "She's gone to the bank.",
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['È andata in banca (e adesso è là).', 'È stata in banca (ed è tornata).', 'Va in banca.'],
        corretta: 0,
        spiegazione: 'Gone: è andata ed è ancora là.',
      },
      { tipo: 'dettato', testo: 'Have you finished your coffee yet?', traduzione: 'Hai già finito il caffè?', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: 'How long have you known Maria?',
        domanda: CHE_COSA_TI_CHIEDE,
        opzioni: ['Da quanto tempo conosci Maria?', 'Quando hai conosciuto Maria?', 'Conosci bene Maria?'],
        corretta: 0,
      },
      {
        tipo: 'ascolta',
        audio: 'Have you ever eaten Indian food?',
        voce: 'uomo',
        domanda: RISPOSTA_GIUSTA,
        opzioni: ['Yes, I have.', 'Yes, I did.', 'Yes, I ate.'],
        corretta: 0,
        spiegazione: 'Alla domanda con have si risponde con have.',
      },
      { tipo: 'dettato', testo: "We've lived in this house since May.", traduzione: 'Abitiamo in questa casa da maggio.' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: giappone, domanda: 'Quando è andato in Giappone Mark?', opzioni: ['Due anni fa', "L'anno scorso", 'Non ci è mai andato'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: giappone,
        domanda: 'Perché Lucy non è ancora andata in Giappone?',
        opzioni: ['Non ha ancora abbastanza soldi', 'Non le piace il cibo', 'Non ha tempo'],
        corretta: 0,
        spiegazione: '"I haven\'t saved enough money yet" = non ho ancora messo da parte abbastanza soldi.',
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: giappone,
        domanda: 'Dove è adesso la sorella di Mark?',
        opzioni: ['A Tokyo', 'A casa', 'In vacanza con Mark'],
        corretta: 0,
        spiegazione: '"She has just gone back there": è appena tornata in Giappone, e adesso è là.',
      },
    ],
  ),
  ascolto(
    'b1-asc-2',
    { titolo: 'Che cosa è successo?', descrizione: 'Past continuous, past perfect, although e so. Un dialogo: il portafoglio perso.', unitaId: 'b1-u2' },
    [
      { tipo: 'dettato', testo: 'I was watching TV when the lights went out.', traduzione: 'Stavo guardando la TV quando è andata via la luce.' },
      {
        tipo: 'ascolta',
        audio: 'When we arrived, the film had started.',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Quando siamo arrivati, il film era già cominciato.', 'Quando siamo arrivati, il film è cominciato.', 'Siamo arrivati prima del film.'],
        corretta: 0,
        spiegazione: 'Had started: era cominciato prima del nostro arrivo.',
      },
      { tipo: 'dettato', testo: 'It was cold, so we stayed inside.', traduzione: 'Faceva freddo, quindi siamo rimasti dentro.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: 'What were you doing at midnight?',
        voce: 'uomo',
        domanda: CHE_COSA_TI_CHIEDE,
        opzioni: ['Che cosa stavi facendo a mezzanotte?', 'Che cosa farai a mezzanotte?', 'Dove eri a mezzogiorno?'],
        corretta: 0,
      },
      {
        tipo: 'ascolta',
        audio: 'Although it was late, they kept working.',
        opzioni: ['Although it was late, they kept working.', 'Because it was late, they stopped working.', 'It was late, so they went home.'],
        corretta: 0,
      },
      { tipo: 'dettato', testo: 'She had never seen the sea before.', traduzione: 'Non aveva mai visto il mare prima.' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: portafoglio, domanda: 'Che cosa stava facendo Sam sull\'autobus?', opzioni: ['Leggeva', 'Dormiva', 'Parlava al telefono'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: portafoglio,
        domanda: "Che cosa era successo quando Sam se n'è accorto?",
        opzioni: ["L'autobus era già partito", "L'autista l'aveva chiamato", 'Il portafoglio era sparito'],
        corretta: 0,
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: portafoglio,
        domanda: 'Come finisce la storia?',
        opzioni: ["L'autista aveva trovato il portafoglio", 'Sam non lo ritrova più', 'Kate lo trova sul sedile'],
        corretta: 0,
        spiegazione: '"The driver had found it" = l\'autista l\'aveva trovato.',
      },
    ],
  ),
  ascolto(
    'b1-asc-3',
    { titolo: 'Che cosa mi consigli?', descrizione: 'Might, should, le frasi con if. Un dialogo: Emma non riesce a dormire.', unitaId: 'b1-u3' },
    [
      { tipo: 'dettato', testo: 'You should take a break.', traduzione: 'Dovresti fare una pausa.' },
      {
        tipo: 'ascolta',
        audio: 'It might snow tonight.',
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Stanotte potrebbe nevicare.', 'Stanotte nevicherà di sicuro.', 'Stanotte ha nevicato.'],
        corretta: 0,
        spiegazione: 'Might = forse, potrebbe.',
      },
      { tipo: 'dettato', testo: 'If I had a car, I would drive to work.', traduzione: 'Se avessi la macchina, andrei al lavoro in macchina.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: 'What would you do if you were rich?',
        domanda: CHE_COSA_TI_CHIEDE,
        opzioni: ['Che cosa faresti se fossi ricco?', 'Che cosa farai quando sarai ricco?', 'Sei ricco?'],
        corretta: 0,
      },
      {
        tipo: 'ascolta',
        audio: "You'd better hurry.",
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Faresti meglio a sbrigarti.', 'Ti sei sbrigato.', 'Non c\'è fretta.'],
        corretta: 0,
      },
      { tipo: 'dettato', testo: "If it rains, we'll stay at home.", traduzione: 'Se piove, restiamo a casa.' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: dormire, domanda: 'Qual è il problema di Emma?', opzioni: ['Non riesce a dormire', 'Beve troppo caffè', 'Ha perso il telefono'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: dormire,
        domanda: 'Che cosa farebbe Ben al posto di Emma?',
        opzioni: ['Lascerebbe il telefono in cucina la sera', 'Andrebbe subito dal medico', 'Berrebbe più caffè'],
        corretta: 0,
        spiegazione: '"If I were you, I would leave it in the kitchen" = se fossi in te, lo lascerei in cucina.',
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: dormire,
        domanda: 'Che cosa farà Emma se il consiglio non funziona?',
        opzioni: ['Andrà dal medico', 'Smetterà di lavorare', 'Cambierà telefono'],
        corretta: 0,
      },
    ],
  ),
  ascolto(
    'b1-asc-4',
    { titolo: 'In visita al castello', descrizione: 'Il passivo, who, which, whose, where. Un dialogo: una guida al castello.', unitaId: 'b1-u4' },
    [
      { tipo: 'dettato', testo: 'The museum was opened by the mayor.', traduzione: 'Il museo è stato inaugurato dal sindaco.' },
      {
        tipo: 'ascolta',
        audio: 'Spanish is spoken in many countries.',
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Lo spagnolo si parla in molti paesi.', 'Parlo spagnolo in molti paesi.', 'Molti paesi parlano di Spagna.'],
        corretta: 0,
      },
      { tipo: 'dettato', testo: 'This is the town where I grew up.', traduzione: 'Questa è la città dove sono cresciuto.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: "She's the woman whose dog bit me.",
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['È la donna il cui cane mi ha morso.', 'È la donna che ha morso il mio cane.', 'È la donna che ha un cane come il mio.'],
        corretta: 0,
        spiegazione: 'Whose = il cui: whose dog, il cui cane.',
      },
      {
        tipo: 'ascolta',
        audio: 'My phone was stolen last night.',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Ieri sera mi hanno rubato il telefono.', 'Ieri sera ho rubato un telefono.', 'Ieri sera ho perso il telefono.'],
        corretta: 0,
      },
      { tipo: 'dettato', testo: 'Children need a lot of sleep.', traduzione: 'I bambini hanno bisogno di dormire molto.' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: castello, domanda: 'Quando è stato costruito il castello?', opzioni: ['Circa cinquecento anni fa', 'Circa cento anni fa', 'Nel 1500 esatto'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: castello,
        domanda: 'Chi ha dipinto i quadri?',
        opzioni: ['Un artista del posto', 'La famiglia Grey', 'Un artista italiano'],
        corretta: 0,
        spiegazione: '"They were painted by a local artist" = sono stati dipinti da un artista del posto.',
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: castello,
        domanda: 'Perché oggi il giardino è chiuso?',
        opzioni: ['Lo stanno pulendo', 'Piove', 'È stato venduto'],
        corretta: 0,
        spiegazione: '"It is being cleaned" = lo stanno pulendo (passivo in corso).',
      },
    ],
  ),
  ascolto(
    'b1-asc-5',
    { titolo: 'Un messaggio per te', descrizione: 'Il discorso indiretto, -ing o to, make e do. Un dialogo: Sara ha chiamato.', unitaId: 'b1-u5' },
    [
      { tipo: 'dettato', testo: 'He told me he was tired.', traduzione: 'Mi ha detto che era stanco.' },
      {
        tipo: 'ascolta',
        audio: 'She asked me where I worked.',
        voce: 'uomo',
        domanda: CHE_COSA_VUOL_DIRE,
        opzioni: ['Mi ha chiesto dove lavoravo.', 'Le ho chiesto dove lavorava.', 'Mi ha detto dove lavorava.'],
        corretta: 0,
      },
      { tipo: 'dettato', testo: 'I enjoy cooking for my friends.', traduzione: 'Mi piace molto cucinare per i miei amici.', voce: 'uomo' },
      {
        tipo: 'ascolta',
        audio: 'Do you mind waiting a few minutes?',
        domanda: CHE_COSA_TI_CHIEDE,
        opzioni: ['Ti dispiace aspettare qualche minuto?', 'Hai qualche minuto?', 'Quanti minuti aspetti?'],
        corretta: 0,
      },
      {
        tipo: 'ascolta',
        audio: 'I made a lot of mistakes.',
        voce: 'uomo',
        opzioni: ['I made a lot of mistakes.', 'I did a lot of mistakes.', 'I make a lot of mistakes.'],
        corretta: 0,
        spiegazione: 'Un errore si "fa" con make: made a mistake.',
      },
      { tipo: 'dettato', testo: 'We decided to stay at home.', traduzione: 'Abbiamo deciso di restare a casa.' },
      { tipo: 'ascolta', consegna: DIALOGO, audio: messaggio, domanda: 'Che cosa ha detto Sara?', opzioni: ['Che avrebbe fatto tardi per la cena', 'Che non veniva a cena', 'Che era già alla stazione'], corretta: 0 },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: messaggio,
        domanda: 'Perché Sara è in ritardo?',
        opzioni: ['Ha perso il treno', 'Lavora fino a tardi', 'Ha perso le chiavi'],
        corretta: 0,
        spiegazione: '"She had missed the train" = aveva perso il treno.',
      },
      {
        tipo: 'ascolta',
        consegna: DIALOGO,
        audio: messaggio,
        domanda: 'Che cosa deve fare Paul?',
        opzioni: ['Andare a prendere Sara alla stazione alle nove', 'Preparare la cena', 'Chiamare Sara alle nove'],
        corretta: 0,
      },
    ],
  ),
];
