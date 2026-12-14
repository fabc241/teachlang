// The role-play scenarios (Phase 8): a voice conversation with a character, per level.
// The character is the model on the phone (Qwen3.5 2B) with the script below; the goals
// instead are checked by the app, without AI: it looks for what is needed in the student's sentences
// (`riconosci`, a rule on the text already lowercased and without punctuation, apostrophes included).
//
// How to write a scenario:
// - `apertura` and `chiusura` are always said by the character, identical every time: the app has the
//   English voice read them and has already checked them with `tools/eval/voce-controllo.ts`;
// - `agenda`: the things the character talks about, in order (they go into the prompt);
// - each goal has a `domanda` the character can ask to steer the conversation there:
//   it is used when the model's answer fails the checks;
// - `aiuti`: sentences the student can say (in English, with the translation): they open with "I don't know what to say".

import type { Livello } from './tipi';

export type Obiettivo = {
  id: string;
  /** What the student has to do, in Italian ("Order a drink"). */
  compito: string;
  /** Applies to the student's text lowercased and without punctuation. */
  riconosci: RegExp;
  /** The line with which the character steers the conversation here (English). */
  domanda: string;
};

export type Aiuto = { en: string; it: string };

export type Scenario = {
  id: string;
  livello: Livello;
  titolo: string;
  /** One line saying where we are and with whom, in Italian. */
  descrizione: string;
  icona: string;
  /** The character's voice. */
  voce: 'F1' | 'M1';
  /** The character's name in the prompt and on screen ("the waiter"). */
  personaggio: string;
  /** What it is called on screen, in Italian ("Il cameriere"). */
  nome: string;
  /** Who it is and what is happening, in English, for the prompt. */
  situazione: string;
  /** What the character talks about, in order (English, for the prompt). */
  agenda: string[];
  apertura: string;
  chiusura: string;
  obiettivi: Obiettivo[];
  aiuti: Aiuto[];
};

export const SCENARI: Scenario[] = [
  // ───────── A1 ─────────
  {
    id: 'a1-bar',
    livello: 'A1',
    titolo: 'Al bar',
    descrizione: 'Sei in un caffè di Londra. Ordina qualcosa da bere e da mangiare.',
    icona: 'cafe',
    voce: 'F1',
    personaggio: 'a friendly barista in a café in London',
    nome: 'La barista',
    situazione: 'You work in a small café. A customer comes to your counter. You sell tea, coffee, juice, water, sandwiches and cakes. A coffee is two pounds, a tea is one pound fifty, a sandwich is four pounds.',
    agenda: ['ask what the customer would like to drink', 'ask if they want something to eat', 'tell them the price'],
    apertura: 'Hello! What would you like?',
    chiusura: 'Here you are. Thank you, and have a nice day!',
    obiettivi: [
      { id: 'saluta', compito: 'Saluta la barista', riconosci: /\b(hello|hi|hey|good (morning|afternoon|evening))\b/, domanda: 'Hello! Nice to see you.' },
      { id: 'ordina', compito: 'Ordina una bevanda', riconosci: /\b(coffee|tea|juice|water|cappuccino|latte|espresso|milk)\b/, domanda: 'What would you like to drink?' },
      { id: 'prezzo', compito: 'Chiedi il prezzo', riconosci: /\b(how much|the price|what is the price|what's the price)\b/, domanda: 'Do you want to know the price?' },
    ],
    aiuti: [
      { en: 'Hello! A coffee, please.', it: 'Salve! Un caffè, per favore.' },
      { en: 'I would like a tea, please.', it: 'Vorrei un tè, per favore.' },
      { en: 'And a sandwich, please.', it: 'E un panino, per favore.' },
      { en: 'How much is it?', it: 'Quanto costa?' },
    ],
  },
  {
    id: 'a1-presentarsi',
    livello: 'A1',
    titolo: 'Fare conoscenza',
    descrizione: 'Un nuovo compagno di corso, Sam, ti parla. Presentati.',
    icona: 'people',
    voce: 'M1',
    personaggio: 'Sam, a friendly student in an English class',
    nome: 'Sam',
    situazione: 'You are Sam, a student in an English class. A new student sits next to you. You are from Manchester and you are twenty-five years old. You like football and music.',
    agenda: ['ask the new student their name', 'ask where they are from', 'ask if they have brothers or sisters or what they like'],
    apertura: 'Hi! I am Sam. What is your name?',
    chiusura: 'Nice to meet you! See you in class.',
    obiettivi: [
      { id: 'nome', compito: 'Di\' come ti chiami', riconosci: /\b(my name is|my name's|i am [a-z]+|i'm [a-z]+|call me)\b/, domanda: 'What is your name?' },
      { id: 'da-dove', compito: 'Di\' di dove sei', riconosci: /\b(i am from|i'm from|from italy|i am italian|i'm italian)\b/, domanda: 'Where are you from?' },
      { id: 'domanda', compito: 'Fai una domanda a Sam', riconosci: /\b(and you|what about you|how old are you|where are you from|do you like|what do you like|are you)\b/, domanda: 'Do you have any questions for me?' },
    ],
    aiuti: [
      { en: 'Hello, Sam. My name is Anna.', it: 'Ciao, Sam. Mi chiamo Anna.' },
      { en: 'I am from Italy.', it: 'Vengo dall\'Italia.' },
      { en: 'I like music. And you?', it: 'Mi piace la musica. E tu?' },
      { en: 'Nice to meet you!', it: 'Piacere di conoscerti!' },
    ],
  },

  // ───────── A2 ─────────
  {
    id: 'a2-ristorante',
    livello: 'A2',
    titolo: 'Al ristorante',
    descrizione: 'Cena in un ristorante: ordina da mangiare, da bere e chiedi il conto.',
    icona: 'restaurant',
    voce: 'M1',
    personaggio: 'a polite waiter in a restaurant',
    nome: 'Il cameriere',
    situazione: 'You work in a restaurant. The menu has pasta, pizza, chicken with potatoes and a green salad; to drink there is water, wine, and lemonade. Pasta is ten pounds, pizza is nine pounds, chicken is twelve pounds.',
    agenda: ['ask what the customer wants to eat', 'ask what they want to drink', 'later, when they ask, bring the bill and say the total'],
    apertura: 'Good evening! Are you ready to order?',
    chiusura: 'Thank you very much. Have a lovely evening!',
    obiettivi: [
      { id: 'cibo', compito: 'Ordina da mangiare', riconosci: /\b(pasta|pizza|chicken|salad|soup|steak|fish|potatoes)\b/, domanda: 'What would you like to eat?' },
      { id: 'bere', compito: 'Ordina da bere', riconosci: /\b(water|wine|lemonade|juice|beer|coke|tea|coffee)\b/, domanda: 'And what would you like to drink?' },
      { id: 'conto', compito: 'Chiedi il conto', riconosci: /\b(the bill|the check|how much is it|how much is that|can i pay|can we pay)\b/, domanda: 'Would you like anything else, or the bill?' },
    ],
    aiuti: [
      { en: 'I would like the pizza, please.', it: 'Vorrei la pizza, per favore.' },
      { en: 'Can I have some water, please?', it: 'Posso avere dell\'acqua, per favore?' },
      { en: 'What do you recommend?', it: 'Cosa ci consiglia?' },
      { en: 'Could we have the bill, please?', it: 'Possiamo avere il conto, per favore?' },
    ],
  },
  {
    id: 'a2-albergo',
    livello: 'A2',
    titolo: 'In albergo',
    descrizione: 'Arrivi in albergo: dai il tuo nome, di\' per quante notti e chiedi la colazione.',
    icona: 'bed',
    voce: 'F1',
    personaggio: 'a helpful hotel receptionist',
    nome: 'La receptionist',
    situazione: 'You work at the front desk of a small hotel. A guest arrives. Rooms are on the second floor. Breakfast is from seven to ten in the morning, in the restaurant on the ground floor. The wifi is free.',
    agenda: ['ask for the guest\'s name and the booking', 'ask how many nights they will stay', 'give the room number (205) and say when breakfast is, if asked'],
    apertura: 'Good afternoon! Welcome to the hotel. How can I help you?',
    chiusura: 'Here is your key. Enjoy your stay!',
    obiettivi: [
      { id: 'prenotazione', compito: 'Di\' il tuo nome e che hai prenotato', riconosci: /\b(i have a (reservation|booking)|my name is|i booked|i made a (reservation|booking))\b/, domanda: 'Do you have a reservation?' },
      { id: 'notti', compito: 'Di\' per quante notti resti', riconosci: /\b(nights?|days?|until|for (one|two|three|four|five|six|seven|a week|[0-9]+))\b/, domanda: 'How many nights are you staying?' },
      { id: 'colazione', compito: 'Chiedi a che ora è la colazione', riconosci: /\b(breakfast)\b/, domanda: 'Do you have any questions about the hotel?' },
    ],
    aiuti: [
      { en: 'I have a reservation. My name is Rossi.', it: 'Ho una prenotazione. Mi chiamo Rossi.' },
      { en: 'I am staying for three nights.', it: 'Mi fermo per tre notti.' },
      { en: 'What time is breakfast?', it: 'A che ora è la colazione?' },
      { en: 'Is the wifi free?', it: 'Il wifi è gratuito?' },
    ],
  },

  // ───────── B1 ─────────
  {
    id: 'b1-aeroporto',
    livello: 'B1',
    titolo: 'All\'aeroporto',
    descrizione: 'Al banco del check-in: consegna il bagaglio e scegli il posto.',
    icona: 'airplane',
    voce: 'F1',
    personaggio: 'an airline check-in agent at the airport',
    nome: 'L\'addetta al check-in',
    situazione: 'You work at a check-in desk. The passenger is flying to Rome. Their flight leaves at six forty from gate twelve. A suitcase up to twenty-three kilos is free. Window and aisle seats are both free.',
    agenda: ['ask for the passport and where the passenger is flying', 'ask if they have a bag to check in', 'ask if they prefer a window or an aisle seat, then give the gate and boarding time'],
    apertura: 'Good morning! May I see your passport, please?',
    chiusura: 'Here is your boarding pass. Have a pleasant flight!',
    obiettivi: [
      { id: 'destinazione', compito: 'Di\' dove stai andando', riconosci: /\b(rome|i am flying|i'm flying|i am going|i'm going|flying to|going to)\b/, domanda: 'Where are you flying to today?' },
      { id: 'bagaglio', compito: 'Parla del tuo bagaglio', riconosci: /\b(bag|bags|suitcase|luggage|baggage|check in|hand luggage)\b/, domanda: 'Do you have any bags to check in?' },
      { id: 'posto', compito: 'Scegli il posto', riconosci: /\b(window|aisle|seat|next to)\b/, domanda: 'Would you prefer a window seat or an aisle seat?' },
    ],
    aiuti: [
      { en: 'I am flying to Rome.', it: 'Sto andando a Roma.' },
      { en: 'I have one suitcase to check in.', it: 'Ho una valigia da imbarcare.' },
      { en: 'Could I have a window seat, please?', it: 'Potrei avere un posto vicino al finestrino?' },
      { en: 'What time does boarding start?', it: 'A che ora comincia l\'imbarco?' },
    ],
  },
  {
    id: 'b1-medico',
    livello: 'B1',
    titolo: 'Dal medico',
    descrizione: 'Non ti senti bene. Spiega al medico che cosa hai e da quanto tempo.',
    icona: 'medkit',
    voce: 'M1',
    personaggio: 'a kind family doctor',
    nome: 'Il medico',
    situazione: 'You are a family doctor. A patient comes in because they feel ill. You ask simple questions about the symptoms. You do not give strong medicines: you suggest rest, water and a visit to the pharmacy.',
    agenda: ['ask what the problem is', 'ask how long the patient has felt like this', 'give simple advice: rest, drink water, take a paracetamol'],
    apertura: 'Hello, please sit down. What seems to be the problem?',
    chiusura: 'Take care, and come back if you do not feel better.',
    obiettivi: [
      { id: 'sintomo', compito: 'Spiega che cosa hai', riconosci: /\b(headache|fever|cough|sore throat|stomach|pain|hurts?|ill|sick|cold|tired|dizzy|temperature)\b/, domanda: 'Where does it hurt?' },
      { id: 'durata', compito: 'Di\' da quanto tempo stai così', riconosci: /\b(since|for (two|three|four|five|a|a few|several|[0-9]+)|days?|weeks?|yesterday|last (night|week)|this morning)\b/, domanda: 'How long have you felt like this?' },
      { id: 'consiglio', compito: 'Chiedi che cosa devi fare', riconosci: /\b(what should i do|what can i do|should i|medicine|can i take|do i need|tablets?|pills?)\b/, domanda: 'Do you have any questions for me?' },
    ],
    aiuti: [
      { en: 'I have a terrible headache.', it: 'Ho un terribile mal di testa.' },
      { en: 'I have felt ill since Monday.', it: 'Mi sento male da lunedì.' },
      { en: 'What should I do?', it: 'Che cosa devo fare?' },
      { en: 'Can I take some medicine?', it: 'Posso prendere qualche medicina?' },
    ],
  },

  // ───────── B2 ─────────
  {
    id: 'b2-colloquio',
    livello: 'B2',
    titolo: 'Colloquio di lavoro',
    descrizione: 'Un colloquio per un lavoro in un\'azienda: parla di te, della tua esperienza e dei tuoi punti di forza.',
    icona: 'briefcase',
    voce: 'F1',
    personaggio: 'a professional manager interviewing a candidate for a job in a marketing company',
    nome: 'La responsabile',
    situazione: 'You are a manager at a marketing company. You are interviewing a candidate for the job of assistant marketing manager. You are polite and professional. You ask one question at a time.',
    agenda: ['ask the candidate to introduce themselves', 'ask about their work experience', 'ask about their strengths, then ask if they have any questions about the job'],
    apertura: 'Good morning, and thank you for coming. Could you tell me a little about yourself?',
    chiusura: 'Thank you. We will contact you by the end of the week.',
    obiettivi: [
      { id: 'presentazione', compito: 'Presentati', riconosci: /\b(my name is|i am a|i'm a|i work|i worked|i have worked|i've worked|i have been|i've been|i studied|i graduated|i have a degree)\b/, domanda: 'Could you tell me a little about yourself?' },
      { id: 'esperienza', compito: 'Racconta la tua esperienza di lavoro', riconosci: /\b(experience|years|worked|working|previous|last job|my job|company)\b/, domanda: 'What experience do you have in this field?' },
      { id: 'punti-forza', compito: 'Di\' qual è il tuo punto di forza', riconosci: /\b(strength|strong|good at|i am (organi[sz]ed|creative|reliable|hard working|motivated)|i'm (organi[sz]ed|creative|reliable|hard working|motivated)|team)\b/, domanda: 'What would you say is your greatest strength?' },
    ],
    aiuti: [
      { en: 'I have worked in marketing for three years.', it: 'Lavoro nel marketing da tre anni.' },
      { en: 'I am very organised and I enjoy working in a team.', it: 'Sono molto organizzata e mi piace lavorare in squadra.' },
      { en: 'I am looking for a new challenge.', it: 'Cerco una nuova sfida.' },
      { en: 'Could you tell me more about the role?', it: 'Può dirmi di più sul ruolo?' },
    ],
  },
  {
    id: 'b2-reclamo',
    livello: 'B2',
    titolo: 'Un reclamo',
    descrizione: 'Hai comprato un prodotto che non funziona. Spiega il problema e chiedi una soluzione.',
    icona: 'alert-circle',
    voce: 'M1',
    personaggio: 'a customer service assistant in an electronics shop',
    nome: 'L\'addetto al negozio',
    situazione: 'You work in an electronics shop. A customer comes back with a pair of headphones that stopped working after one week. You are polite and want to help. You can offer a refund or a replacement if the customer has the receipt.',
    agenda: ['ask what the problem is', 'ask if the customer has the receipt', 'offer a refund or a replacement and ask which one they prefer'],
    apertura: 'Hello, how can I help you today?',
    chiusura: 'Thank you for your patience. Everything is done.',
    obiettivi: [
      { id: 'problema', compito: 'Spiega qual è il problema', riconosci: /\b(not working|doesn't work|does not work|stopped|broken|broke|problem|faulty|don't work|do not work)\b/, domanda: 'What is the problem with them?' },
      { id: 'quando', compito: 'Di\' quando li hai comprati', riconosci: /\b(bought|purchased|last (week|month)|days? ago|weeks? ago|yesterday|receipt)\b/, domanda: 'When did you buy them?' },
      { id: 'soluzione', compito: 'Chiedi una soluzione', riconosci: /\b(refund|replacement|replace|exchange|money back|new one|repair|fix)\b/, domanda: 'Would you like a refund or a replacement?' },
    ],
    aiuti: [
      { en: 'I bought these headphones last week. Now they do not work.', it: 'Ho comprato queste cuffie la settimana scorsa e ora non funzionano.' },
      { en: 'I have the receipt here.', it: 'Ho qui lo scontrino.' },
      { en: 'I would like a refund, please.', it: 'Vorrei un rimborso, per favore.' },
      { en: 'Could I exchange them for a new pair?', it: 'Potrei cambiarle con un paio nuovo?' },
    ],
  },

  // ───────── C1 ─────────
  {
    id: 'c1-riunione',
    livello: 'C1',
    titolo: 'Una scadenza da negoziare',
    descrizione: 'Il tuo capo ti chiede di consegnare un progetto prima. Spiega le difficoltà e proponi un\'alternativa.',
    icona: 'calendar',
    voce: 'M1',
    personaggio: 'a project manager who wants a report delivered earlier than planned',
    nome: 'Il responsabile',
    situazione: 'You are a project manager. The employee was going to deliver a report on Friday, but the client now needs it on Wednesday. You are firm but open to a compromise if the employee explains the difficulties and proposes something realistic.',
    agenda: ['say that the client needs the report earlier, on Wednesday', 'listen to the employee\'s concerns and ask what they need', 'agree on a compromise, such as a short summary on Wednesday and the full report on Friday'],
    apertura: 'I am afraid there has been a change. The client needs the report by Wednesday. Is that going to be a problem?',
    chiusura: 'That sounds reasonable. Let us go with that plan.',
    obiettivi: [
      { id: 'difficolta', compito: 'Spiega perché è difficile', riconosci: /\b(difficult|challenging|not possible|impossible|unrealistic|tight|not enough time|too (soon|early|short)|concern|worried|struggle)\b/, domanda: 'What exactly would make it difficult?' },
      { id: 'proposta', compito: 'Proponi un\'alternativa', riconosci: /\b(what if|how about|i could|i can|i would suggest|i suggest|perhaps|maybe|alternatively|compromise|instead|summary|draft)\b/, domanda: 'What would you suggest instead?' },
      { id: 'accordo', compito: 'Concorda un piano', riconosci: /\b(agree|deal|that works|sounds good|sounds fair|fine by me|i can do that|let's do|that would be|that would work)\b/, domanda: 'Can we agree on a plan, then?' },
    ],
    aiuti: [
      { en: 'To be honest, that would be very tight.', it: 'A dire il vero, sarebbe molto stretta.' },
      { en: 'What if I sent you a short summary on Wednesday?', it: 'E se le mandassi un breve riassunto mercoledì?' },
      { en: 'I could deliver the full report on Friday as planned.', it: 'Potrei consegnare il rapporto completo venerdì, come previsto.' },
      { en: 'I think that would work for both of us.', it: 'Penso che andrebbe bene a entrambi.' },
    ],
  },

  // ───────── C2 ─────────
  {
    id: 'c2-dibattito',
    livello: 'C2',
    titolo: 'Dibattito: lavorare da casa',
    descrizione: 'Un collega sostiene che lavorare da casa sia meglio. Difendi la tua idea e concedi un punto.',
    icona: 'chatbubbles',
    voce: 'F1',
    personaggio: 'a thoughtful colleague who strongly believes that working from home is better than working in an office',
    nome: 'La collega',
    situazione: 'You are a colleague in a friendly debate. You believe working from home is far more productive and healthier than working in an office. You enjoy a good argument, you challenge weak points politely, and you sometimes concede a point that is really convincing.',
    agenda: ['state your opinion clearly and ask what the other person thinks', 'respond to their argument with a counter-argument or an example', 'when they make a really good point, concede it graciously and sum up the debate'],
    apertura: 'Honestly, I think working from home is the only sensible way to work. Do you agree?',
    chiusura: 'Fair enough, that is a point well made. Perhaps we are both partly right.',
    obiettivi: [
      { id: 'opinione', compito: 'Di\' la tua opinione', riconosci: /\b(i think|i believe|in my opinion|i feel|i would say|disagree|agree|i tend to|personally)\b/, domanda: 'What is your opinion on this?' },
      { id: 'argomento', compito: 'Porta un argomento a sostegno', riconosci: /\b(because|for example|for instance|since|on the other hand|however|the reason|for one thing|the problem is|the advantage|the disadvantage)\b/, domanda: 'Can you give me an argument for that?' },
      { id: 'concessione', compito: 'Riconosci che l\'altra ha un punto', riconosci: /\b(you have a point|you're right|you are right|fair enough|good point|i see your point|that's true|that is true|granted|admittedly|i take your point|i'll concede|i concede)\b/, domanda: 'Do you see my point?' },
    ],
    aiuti: [
      { en: 'I see your point, but I tend to disagree.', it: 'Capisco il tuo punto di vista, ma tendo a non essere d\'accordo.' },
      { en: 'For one thing, people lose the chance to learn from each other.', it: 'Per prima cosa, si perde l\'occasione di imparare gli uni dagli altri.' },
      { en: 'On the other hand, I admit that commuting is a waste of time.', it: 'D\'altra parte, ammetto che fare il pendolare è una perdita di tempo.' },
      { en: 'Fair enough, you have a point there.', it: 'Giusto, su questo hai ragione.' },
    ],
  },
];

export const scenarioPerId = (id: string) => SCENARI.find((s) => s.id === id);

/** The maximum number of words in a character line, by level. */
export const MAX_PAROLE_BATTUTA: Record<Livello, number> = { A1: 12, A2: 18, B1: 25, B2: 32, C1: 40, C2: 45 };

/** The maximum number of exchanges a conversation lasts (then the character closes it). */
export const TURNI_MASSIMI = 8;
/** With all goals reached the conversation closes only after at least this many exchanges: so it does not end in two lines. */
export const TURNI_MINIMI = 4;
