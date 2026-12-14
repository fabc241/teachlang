// B1 writing prompts: texts of 6-10 sentences (at most 700 characters), two per unit,
// with the words and grammar of the lessons.

import type { Traccia } from '../tipi';

export const TRACCE_B1: Traccia[] = [
  {
    id: 'b1-s-esperienze',
    livello: 'B1',
    unitaId: 'b1-u1',
    titolo: 'Le cose che ho fatto',
    consegna: 'Racconta alcune esperienze della tua vita: cose che hai fatto, cose che non hai mai fatto e che vorresti fare.',
    spunti: ['In quali paesi sei stato?', 'Qual è la cosa più strana che hai mangiato?', 'Che cosa non hai mai fatto?', 'Che cosa vorresti provare?'],
    parole: [
      { en: "I've been to…", it: 'Sono stato a / in…' },
      { en: "I've never…", it: 'Non ho mai…' },
      { en: 'once / twice', it: 'una volta / due volte' },
      { en: "I'd love to try…", it: 'Mi piacerebbe tanto provare…' },
    ],
    esempio:
      "I've been to many countries in Europe, but I've never been to Asia. I've visited London twice and I went to Paris last year. I've eaten snails once, in France, and I didn't like them! I've never flown in a helicopter and I've never seen a whale. I'd love to try surfing one day.",
  },
  {
    id: 'b1-s-novita',
    livello: 'B1',
    unitaId: 'b1-u1',
    titolo: 'Un messaggio a un amico lontano',
    consegna: "Scrivi a un amico che non senti da tanto tempo: racconta che cosa è cambiato, che cosa hai appena fatto e da quanto tempo fai le cose nuove.",
    spunti: ['Hai cambiato casa o lavoro?', 'Che cosa hai appena fatto?', 'Che cosa non hai ancora fatto?', 'Da quanto tempo fai una cosa nuova?'],
    parole: [
      { en: "I haven't seen you for…", it: 'Non ti vedo da…' },
      { en: "I've just…", it: 'Ho appena…' },
      { en: "I haven't… yet", it: 'Non ho ancora…' },
      { en: 'since / for', it: 'da (un momento) / da (una durata)' },
    ],
    esempio:
      "Hi Marco! I haven't seen you for ages. A lot has happened. I've just moved to a new flat near the river. I've lived here since March and I love it. I've also started a new job: I've worked in a bookshop for two months. I haven't met many people yet, but my colleagues are friendly. Write soon!",
  },
  {
    id: 'b1-s-storia',
    livello: 'B1',
    unitaId: 'b1-u2',
    titolo: 'Una giornata da dimenticare',
    consegna: 'Racconta una giornata in cui è andato tutto storto: che cosa stavi facendo, che cosa è successo, come è finita.',
    spunti: ['Dove eri e che cosa stavi facendo?', 'Che cosa è successo all\'improvviso?', 'Che cosa era già successo prima?', 'Come è finita?'],
    parole: [
      { en: 'I was… when…', it: 'Stavo… quando…' },
      { en: 'suddenly', it: "all'improvviso" },
      { en: 'I had already…', it: 'Avevo già…' },
      { en: 'in the end', it: 'alla fine' },
    ],
    esempio:
      "Last Monday was a terrible day. I was having breakfast when I realised it was very late. I ran to the station, but the train had already left. While I was waiting for the next one, it started to rain. I had forgotten my umbrella at home, so I got very wet. In the end I arrived at work an hour late. Although it was a bad day, my boss was very kind.",
  },
  {
    id: 'b1-s-incontro',
    livello: 'B1',
    unitaId: 'b1-u2',
    titolo: 'Come ci siamo conosciuti',
    consegna: 'Racconta come hai conosciuto il tuo migliore amico, la tua migliore amica o il tuo compagno: dove eravate, che cosa stavate facendo.',
    spunti: ['Quando è successo?', 'Che cosa stavate facendo?', 'Che cosa vi ha fatto diventare amici?', 'Che cosa è successo dopo?'],
    parole: [
      { en: 'We met…', it: 'Ci siamo conosciuti…' },
      { en: 'while I was…', it: 'mentre…' },
      { en: 'first / then / after that', it: 'prima / poi / dopo' },
      { en: 'However,…', it: 'Però,…' },
    ],
    esempio:
      'I met my best friend Giulia ten years ago. I was studying in the library and she was sitting next to me. Suddenly her phone rang very loudly and everybody looked at her. She was so embarrassed that I started to laugh. After that we went for a coffee together. We were very different. However, we became friends immediately.',
  },
  {
    id: 'b1-s-se',
    livello: 'B1',
    unitaId: 'b1-u3',
    titolo: 'Se vincessi alla lotteria',
    consegna: 'Immagina di vincere molti soldi: che cosa faresti? Che cosa cambieresti nella tua vita e che cosa no?',
    spunti: ['Che cosa compreresti?', 'Dove andresti?', 'Continueresti a lavorare?', 'Chi aiuteresti?'],
    parole: [
      { en: 'If I won…, I would…', it: 'Se vincessi…, …-ei' },
      { en: "I wouldn't…", it: 'Non…-ei' },
      { en: 'I might…', it: 'Forse…' },
      { en: 'to give up', it: 'lasciare, rinunciare a' },
    ],
    esempio:
      "If I won the lottery, I would buy a small house by the sea. I wouldn't stop working, because I like my job, but I might work only four days a week. I would travel to South America with my family. I would also help my sister, who wants to open a restaurant. I wouldn't buy an expensive car: I don't really need one.",
  },
  {
    id: 'b1-s-consigli',
    livello: 'B1',
    unitaId: 'b1-u3',
    titolo: 'Consigli a un amico',
    consegna: "Un amico ti scrive che è sempre stanco e stressato. Rispondi con almeno quattro consigli.",
    spunti: ['Dovrebbe dormire di più?', 'Che cosa non dovrebbe fare?', 'Che cosa faresti tu al suo posto?', 'Che cosa potrebbe succedere se non cambia?'],
    parole: [
      { en: 'You should…', it: 'Dovresti…' },
      { en: "You shouldn't…", it: 'Non dovresti…' },
      { en: 'If I were you, I would…', it: 'Se fossi in te, …-ei' },
      { en: "You'd better…", it: 'Faresti meglio a…' },
    ],
    esempio:
      "Hi Luca, I'm sorry you feel tired. I think you should go to bed earlier and you shouldn't look at your phone at night. If I were you, I would go for a walk every day after work. You could also try yoga: it might help you relax. And you'd better take a holiday soon! If you don't rest, you might get ill.",
  },
  {
    id: 'b1-s-citta',
    livello: 'B1',
    unitaId: 'b1-u4',
    titolo: 'La mia città',
    consegna: 'Presenta la tua città a un turista: un monumento (quando è stato costruito, da chi), un posto dove andare, che cosa si mangia.',
    spunti: ['Qual è il monumento più famoso?', 'Quando è stato costruito?', 'Qual è il posto dove vanno i giovani?', 'Che cosa si mangia di tipico?'],
    parole: [
      { en: 'It was built in…', it: 'È stato costruito nel…' },
      { en: 'It is visited by…', it: 'È visitato da…' },
      { en: 'the place where…', it: 'il posto dove…' },
      { en: 'is made with…', it: 'si fa con…' },
    ],
    esempio:
      'I live in Verona, a city which is visited by millions of tourists every year. The most famous monument is the Arena, which was built by the Romans. Operas are performed there every summer. There is also a house where, people say, Juliet lived. A typical dish is risotto, which is made with local wine. Verona is a city that you will never forget.',
  },
  {
    id: 'b1-s-persona',
    livello: 'B1',
    unitaId: 'b1-u4',
    titolo: 'Una persona importante',
    consegna: 'Descrivi una persona che è stata importante per te: chi è, che cosa fa, perché è importante.',
    spunti: ['Chi è?', 'Dove vive e che lavoro fa?', 'Che cosa ti ha insegnato?', 'Che cosa ti piace di lei o di lui?'],
    parole: [
      { en: 'a person who…', it: 'una persona che…' },
      { en: 'whose…', it: 'il cui, la cui…' },
      { en: 'the thing that I like most', it: 'la cosa che mi piace di più' },
      { en: 'I was taught by…', it: 'Mi ha insegnato…' },
    ],
    esempio:
      "The person who has been most important for me is my grandmother Rosa. She's a woman whose life wasn't easy: she started working when she was fourteen. She lives in a small village where everybody knows her. I was taught to cook by her. The thing that I like most about her is that she is always positive. Life is hard, she says, but people are good.",
  },
  {
    id: 'b1-s-riferire',
    livello: 'B1',
    unitaId: 'b1-u5',
    titolo: 'Che cosa ti hanno detto?',
    consegna: 'Riferisci una conversazione importante che hai avuto: con un medico, un capo, un insegnante o un amico. Che cosa ti ha detto? Che cosa ti ha chiesto?',
    spunti: ['Con chi hai parlato?', 'Che cosa ti ha detto?', 'Che cosa ti ha chiesto?', 'Che cosa ti ha consigliato di fare?'],
    parole: [
      { en: 'He/She said (that)…', it: 'Ha detto che…' },
      { en: 'He/She told me to…', it: 'Mi ha detto di…' },
      { en: 'He/She asked me if…', it: 'Mi ha chiesto se…' },
      { en: 'He/She asked me where…', it: 'Mi ha chiesto dove…' },
    ],
    esempio:
      "Last week I had a meeting with my boss. She said that she was happy with my work. She asked me if I wanted to work in the London office for six months. I told her that I needed some time to think. She asked me when I could give her an answer. Then she told me not to worry and said I could talk to my family first.",
  },
  {
    id: 'b1-s-tempo-libero',
    livello: 'B1',
    unitaId: 'b1-u5',
    titolo: 'Il mio tempo libero',
    consegna: 'Racconta che cosa ti piace fare nel tempo libero, che cosa eviti di fare e che cosa hai deciso di imparare.',
    spunti: ['Che cosa ti piace molto fare?', 'Che cosa non sopporti?', 'Che cosa hai deciso di imparare?', 'Che cosa non vedi l\'ora di fare?'],
    parole: [
      { en: 'I enjoy…ing', it: 'Mi piace molto…' },
      { en: "I can't stand…ing", it: 'Non sopporto…' },
      { en: "I've decided to…", it: 'Ho deciso di…' },
      { en: "I'm looking forward to…ing", it: "Non vedo l'ora di…" },
    ],
    esempio:
      "In my free time I enjoy cooking and going for long walks. I can't stand watching TV for hours, so I avoid doing it. I love reading too, especially before going to sleep. This year I've decided to learn the piano. It isn't easy, but I practise every day and I'm making progress. I'm looking forward to playing a song for my friends.",
  },
];
