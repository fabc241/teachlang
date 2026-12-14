// C2 writing prompts: texts of 8-12 sentences (at most 700 characters), two per unit,
// with the words and grammar of the lessons.

import type { Traccia } from '../tipi';

export const TRACCE_C2: Traccia[] = [
  {
    id: 'c2-s-favore',
    livello: 'C2',
    unitaId: 'c2-u1',
    titolo: 'Chiedere un favore',
    consegna: 'Scrivi un breve messaggio a un vicino o a un collega per chiedergli un favore, con garbo, senza dare per scontato che dica di sì.',
    spunti: ['Che favore chiedi, e perché?', 'Che cosa offri in cambio?', 'Come lasci libero l\'altro di dire no?', 'Entro quando ti serve una risposta?'],
    parole: [
      { en: 'I was wondering if you could…', it: 'Mi chiedevo se potesse…' },
      { en: 'Would you mind + -ing?', it: 'Le dispiacerebbe…?' },
      { en: "I'd be grateful if you could…", it: 'Le sarei grato se potesse…' },
      { en: "I'm afraid…", it: 'Temo che…' },
    ],
    esempio:
      "Dear Mrs Green, I was wondering if you could do me a favour. I'm going away for a week, and I'm afraid my plants will not survive without water. Would you mind watering them every other day? I would be happy to bring you some homemade jam in return. If you are busy, I completely understand. I'd be very grateful if you could let me know by Friday. Thank you so much for your kindness. Best wishes, Paola",
  },
  {
    id: 'c2-s-rifiuto',
    livello: 'C2',
    unitaId: 'c2-u1',
    titolo: 'Dire no con gentilezza',
    consegna: 'Scrivi un messaggio per rifiutare un invito senza offendere chi ti ha invitato. Proponi un\'alternativa.',
    spunti: ['Quale invito rifiuti?', 'Perché non puoi andare?', 'Che alternativa proponi?', 'Come fai capire che ci tieni?'],
    parole: [
      { en: "I would love to, but I'm afraid I can't.", it: 'Mi piacerebbe, ma temo di non poter venire.' },
      { en: 'I was wondering if we could…', it: 'Mi chiedevo se potessimo…' },
      { en: 'so do I / neither do I', it: "anch'io / nemmeno io" },
      { en: 'Thank you so much for…', it: 'Grazie mille per…' },
    ],
    esempio:
      "Dear Marco, thank you so much for the invitation to your party. I would love to come, but I'm afraid I can't: I'm working late that evening. I was wondering if we could meet for dinner next week instead. I would be happy to cook. I know you are very busy, so please don't feel obliged to say yes. I hope you have a wonderful evening. Please give my best wishes to everyone. See you soon, Elena",
  },
  {
    id: 'c2-s-costanza',
    livello: 'C2',
    unitaId: 'c2-u2',
    titolo: 'Imparare con costanza',
    consegna: "Scrivi che cosa hai imparato su te stesso studiando o allenandoti a lungo per qualcosa. Usa la struttura più… più… e almeno un 'per quanto'.",
    spunti: ['Che cosa hai imparato a fare?', 'Che difficoltà hai incontrato?', 'Che cosa ti ha aiutato di più?', 'Che consiglio daresti a un amico?'],
    parole: [
      { en: 'The more you practise, the better you get.', it: 'Più ti eserciti, più migliori.' },
      { en: 'However hard I tried…', it: 'Per quanto mi sforzassi…' },
      { en: "It's no use giving up.", it: 'È inutile arrendersi.' },
      { en: 'which made me proud', it: 'il che mi ha reso orgoglioso' },
    ],
    esempio:
      "When I started learning English, I could hardly say a word. However hard I tried, I made mistakes. Now I know that the more you practise, the better you get. It is no use giving up after the first month. I spend an hour a day reading and listening, and I am never bored. Last week I understood a whole film without subtitles, which made me very proud. My advice is simple: be patient, and keep going.",
  },
  {
    id: 'c2-s-luogo',
    livello: 'C2',
    unitaId: 'c2-u2',
    titolo: 'Un luogo che vale la pena',
    consegna: 'Consiglia a un amico straniero una città o un luogo che vale la pena visitare. Usa whose, which e almeno una espressione con -ing.',
    spunti: ['Che luogo consigli?', 'Quando conviene andarci?', 'Che cosa non bisogna perdere?', 'C\'è qualche difficoltà da evitare?'],
    parole: [
      { en: 'It is well worth visiting.', it: 'Vale proprio la pena visitarlo.' },
      { en: 'whose old centre…', it: 'il cui centro storico…' },
      { en: 'There is no denying that…', it: 'Non si può negare che…' },
      { en: 'Much as I love…', it: 'Per quanto ami…' },
    ],
    esempio:
      "The city I would recommend is Siena, whose old centre is one of the most beautiful in Italy. It is well worth visiting in spring, when the weather is warm but not too hot. You can stroll along the narrow streets and eat in a small restaurant, which is much cheaper than in Florence. Much as I love big cities, I prefer the calm of Siena. There is no denying that it is crowded in summer, so go early.",
  },
  {
    id: 'c2-s-scena',
    livello: 'C2',
    unitaId: 'c2-u3',
    titolo: 'Una scena',
    consegna: 'Descrivi una scena che hai visto in un luogo pubblico (una stazione, un bar, un parco), con verbi precisi invece di verbi generici.',
    spunti: ['Dove sei e che ora è?', 'Chi vedi e che cosa fa?', 'Che suoni e che tempo c\'è?', 'Come ti senti tu?'],
    parole: [
      { en: 'stroll, glance, mutter, giggle', it: 'passeggiare, dare un\'occhiata, borbottare, ridacchiare' },
      { en: 'absolutely exhausted', it: 'esausto' },
      { en: 'bitterly cold', it: 'freddo pungente' },
      { en: 'stare at / gaze at', it: 'fissare / guardare a lungo' },
    ],
    esempio:
      "It was a bitterly cold morning at the station. A tall man in a long coat strolled along the platform, glancing at his watch every few seconds. A little girl giggled behind her mother's back. Two students stared at the timetable and muttered something I could not hear. I was absolutely exhausted, so I sat down with a hot coffee and watched the world go by.",
  },
  {
    id: 'c2-s-viaggio',
    livello: 'C2',
    unitaId: 'c2-u3',
    titolo: 'Un viaggio indimenticabile',
    consegna: 'Racconta un viaggio che ricordi con piacere. Usa almeno due aggettivi composti (a ten-hour journey, a kind-hearted host…).',
    spunti: ['Dove sei andato e con chi?', 'Che cosa hai visto o mangiato?', 'Chi hai conosciuto?', 'Perché non lo dimenticherai?'],
    parole: [
      { en: 'a three-hour flight', it: 'un volo di tre ore' },
      { en: 'kind-hearted', it: 'di buon cuore' },
      { en: 'well-known', it: 'molto conosciuto' },
      { en: 'we strolled along…', it: 'abbiamo passeggiato lungo…' },
    ],
    esempio:
      "Last summer we took a ten-hour train journey across Scotland. It was an unforgettable trip, and we tasted a new dish in every town. We stayed in a small two-bedroom flat near the sea. The owner, a kind-hearted old man, told us stories about the village. At night we strolled along the beach and looked at the stars. I will never forget that holiday.",
  },
  {
    id: 'c2-s-notizia',
    livello: 'C2',
    unitaId: 'c2-u4',
    titolo: 'Una notizia',
    consegna: 'Scrivi una breve notizia in stile giornalistico su un cambiamento nella società (lavoro, trasporti, scuola). Usa nomi come a rise in, a lack of, a demand for.',
    spunti: ['Qual è il cambiamento?', 'Che cosa dicono i numeri o gli esperti?', 'Qual è il problema principale?', 'Che cosa succederà secondo te?'],
    parole: [
      { en: 'a sharp rise in…', it: 'un forte aumento di…' },
      { en: 'a lack of…', it: 'una mancanza di…' },
      { en: 'a growing demand for…', it: 'una richiesta crescente di…' },
      { en: 'According to a recent survey…', it: 'Secondo un recente sondaggio…' },
    ],
    esempio:
      "There has been a sharp rise in the number of people who work from home. According to a recent survey, the lack of a quiet space is the main problem. There is also a growing demand for small offices near people's homes. Experts say that the decision to work from home will probably become permanent for many companies. On balance, the change seems positive, although it is not without risks.",
  },
  {
    id: 'c2-s-proverbio',
    livello: 'C2',
    unitaId: 'c2-u4',
    titolo: 'Un proverbio che ti rappresenta',
    consegna: 'Scegli un proverbio inglese e racconta una tua esperienza che lo illustra.',
    spunti: ['Quale proverbio scegli e che cosa vuol dire?', 'Quando hai vissuto qualcosa di simile?', 'Che cosa hai fatto?', 'Che cosa hai capito?'],
    parole: [
      { en: 'Better late than never.', it: 'Meglio tardi che mai.' },
      { en: 'Actions speak louder than words.', it: 'I fatti contano più delle parole.' },
      { en: 'Every cloud has a silver lining.', it: 'Non tutto il male vien per nuocere.' },
      { en: "It's no use + -ing", it: 'È inutile…' },
    ],
    esempio:
      "My favourite proverb is 'Better late than never'. Last year I started studying the piano at the age of forty. At first my family laughed, but I did not give up. I practise for half an hour every evening, and it is no use pretending that it is easy. However, I have already learned two small pieces. Actions speak louder than words: next month I will play for my friends.",
  },
  {
    id: 'c2-s-saggio',
    livello: 'C2',
    unitaId: 'c2-u5',
    titolo: 'Un saggio breve',
    consegna: "Scrivi un breve saggio su un tema che divide l'opinione pubblica. Presenta i due punti di vista e concludi con la tua opinione.",
    spunti: ['Qual è il tema?', 'Quali sono gli argomenti a favore?', 'Quali sono gli argomenti contro?', 'Che cosa ne pensi, a conti fatti?'],
    parole: [
      { en: 'On the one hand… on the other hand…', it: 'Da una parte… dall\'altra…' },
      { en: 'Granted, … However, …', it: 'Certo, … Tuttavia, …' },
      { en: 'What is more,', it: 'Per di più,' },
      { en: 'On balance,', it: 'A conti fatti,' },
    ],
    esempio:
      "Many people think that cities should ban cars from the centre. On the one hand, cars cause pollution and noise. On the other hand, shops and elderly people need easy access. Granted, a ban would be expensive at first. However, it could be argued that the benefits would soon outweigh the costs. What is more, the streets would be safer for children. On balance, I believe the ban is a good idea.",
  },
  {
    id: 'c2-s-lettera',
    livello: 'C2',
    unitaId: 'c2-u5',
    titolo: 'Una lettera formale',
    consegna: 'Scrivi una lettera formale a una scuola o a un\'azienda per chiedere informazioni. Apri e chiudi nel modo giusto.',
    spunti: ['A chi scrivi e perché?', 'Che informazioni chiedi?', 'Che cosa allegheresti?', 'Entro quando vuoi una risposta?'],
    parole: [
      { en: 'Dear Sir or Madam, … Yours faithfully', it: 'Gentili signori, … Distinti saluti' },
      { en: 'I am writing to enquire about…', it: 'Scrivo per avere informazioni su…' },
      { en: 'Please find attached…', it: 'In allegato trova…' },
      { en: 'I look forward to hearing from you.', it: 'Attendo una vostra risposta.' },
    ],
    esempio:
      "Dear Sir or Madam, I am writing to enquire about your summer language courses. I would be grateful if you could send me some information about the prices and the dates. I am particularly interested in the evening classes, as I work during the day. Please find attached a copy of my certificate. I look forward to hearing from you. Yours faithfully, Giulia Rossi",
  },
];
