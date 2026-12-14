// B2 writing prompts: texts of 8-12 sentences (at most 700 characters), two per unit,
// with the words and grammar of the lessons.

import type { Traccia } from '../tipi';

export const TRACCE_B2: Traccia[] = [
  {
    id: 'b2-s-prima-e-ora',
    livello: 'B2',
    unitaId: 'b2-u1',
    titolo: "Com'era e com'è",
    consegna: "Racconta come è cambiata la tua vita: che cosa facevi una volta, a che cosa ti sei abituato, che cosa fai da un po' di tempo.",
    spunti: ['Dove abitavi e che cosa facevi da bambino?', 'Che cosa è cambiato da allora?', 'A che cosa ti sei dovuto abituare?', 'Che cosa stai facendo da qualche tempo?'],
    parole: [
      { en: 'I used to…', it: 'Una volta…' },
      { en: "I'm used to… / I got used to…", it: 'Sono abituato a… / Mi sono abituato a…' },
      { en: "I've been… -ing for…", it: '… da (un certo tempo)' },
      { en: 'nowadays', it: "oggi, al giorno d'oggi" },
    ],
    esempio:
      "When I was a child, I used to live in a small village near the sea. I used to walk to school and play outside all afternoon. Ten years ago I moved to Milan for work. At first it was hard: I wasn't used to the noise and the traffic. Now I've got used to the city and I love it. I've been working in the same office for eight years, and I've been learning to play the guitar since last summer. Nowadays I rarely go back to my village, but I miss the sea.",
  },
  {
    id: 'b2-s-abitudine-nuova',
    livello: 'B2',
    unitaId: 'b2-u1',
    titolo: "Un'abitudine nuova",
    consegna: "Racconta un'abitudine nuova che hai preso: da quanto tempo la fai, com'è stato abituarsi, che cosa ne pensi.",
    spunti: ['Che cosa hai cominciato a fare?', 'Da quanto tempo lo fai?', 'È stato difficile abituarsi?', 'Che cosa pensi adesso?'],
    parole: [
      { en: "I've been… -ing since…", it: '… da (un momento)' },
      { en: 'to get used to', it: 'abituarsi a' },
      { en: 'at first', it: "all'inizio" },
      { en: 'I feel much better', it: 'mi sento molto meglio' },
    ],
    esempio:
      "I've been going to the gym three times a week since January. At first it was really hard, because I wasn't used to doing exercise. I used to spend my evenings on the sofa! Now I'm getting used to it and I feel much better. I don't need as much coffee in the morning, and I sleep better. I think it's the best decision I've made this year. I believe everybody should find a sport they like.",
  },
  {
    id: 'b2-s-rimpianto',
    livello: 'B2',
    unitaId: 'b2-u2',
    titolo: 'Se potessi tornare indietro',
    consegna: 'Racconta una scelta del passato che oggi faresti in modo diverso: che cosa è successo, che cosa avresti dovuto fare, come sarebbe andata.',
    spunti: ['Che cosa hai fatto, o non hai fatto?', 'Che cosa avresti dovuto fare?', 'Che cosa sarebbe successo?', 'Che cosa ne pensi oggi?'],
    parole: [
      { en: 'I should have…', it: 'Avrei dovuto…' },
      { en: 'If I had…, I would have…', it: 'Se avessi…, avrei…' },
      { en: 'I wish I had…', it: 'Magari avessi…' },
      { en: 'looking back', it: 'ripensandoci' },
    ],
    esempio:
      "When I finished school, I decided not to go to university. I wanted to work and earn some money. Looking back, I think I should have studied a bit longer. If I had gone to university, I would have studied languages, and I might have lived abroad for a year. I wish I had been braver at that time. However, I don't regret everything: my job taught me a lot. And it's never too late: I've just started an English course!",
  },
  {
    id: 'b2-s-regole-di-casa',
    livello: 'B2',
    unitaId: 'b2-u2',
    titolo: 'Le regole di casa',
    consegna: 'Un amico viene a stare a casa tua mentre sei via. Scrivigli un messaggio con le regole: che cosa può fare, a quali condizioni, che cosa fare per precauzione.',
    spunti: ['Che cosa può usare?', 'A quali condizioni?', 'Che cosa deve fare per precauzione?', 'Chi deve chiamare se ci sono problemi?'],
    parole: [
      { en: 'as long as', it: 'purché' },
      { en: 'unless', it: 'a meno che non' },
      { en: 'in case', it: 'nel caso' },
      { en: 'otherwise', it: 'altrimenti' },
    ],
    esempio:
      "Hi Paolo! Thanks for looking after my flat. You can use the kitchen as long as you clean it afterwards. Please don't open the windows at night unless it's very hot, otherwise the mosquitoes come in. I've left some money on the table in case you need to buy food for the cat. Don't let her go out unless you're at home. The spare keys are in the drawer, in case you lose yours. If there's a problem, call my neighbour Anna. See you on Sunday!",
  },
  {
    id: 'b2-s-fra-dieci-anni',
    livello: 'B2',
    unitaId: 'b2-u3',
    titolo: 'Fra dieci anni',
    consegna: 'Immagina la tua vita fra dieci anni: che cosa starai facendo, che cosa avrai già fatto.',
    spunti: ['Dove abiterai?', 'Che lavoro starai facendo?', 'Che cosa avrai già fatto?', 'Che cosa non avrai ancora fatto?'],
    parole: [
      { en: "I'll be… -ing", it: 'starò…' },
      { en: "I'll have… (participio)", it: 'avrò…' },
      { en: 'by then', it: 'per allora' },
      { en: "in ten years' time", it: 'fra dieci anni' },
    ],
    esempio:
      "In ten years' time, I'll be living in a house by the sea. I hope I'll be working from home, so I'll be spending more time with my family. By then, I'll have learned English well, and I'll have visited at least twenty countries. I'll probably have bought a small boat! I won't have retired yet, of course. This time in ten years, I'll be planning my next trip. I'm looking forward to it!",
  },
  {
    id: 'b2-s-commissioni',
    livello: 'B2',
    unitaId: 'b2-u3',
    titolo: 'Una settimana di commissioni',
    consegna: 'Racconta una settimana piena di commissioni: che cosa ti sei fatto fare, che cosa hai rimandato, che cosa hai scoperto.',
    spunti: ['Che servizi hai chiesto (parrucchiere, meccanico, idraulico)?', 'Che cosa hai rimandato?', 'Che cosa hai finito?', 'Che cosa hai scoperto?'],
    parole: [
      { en: 'I had my… repaired', it: 'mi sono fatto riparare…' },
      { en: 'to put off', it: 'rimandare' },
      { en: 'to run out of', it: 'restare senza' },
      { en: 'to find out', it: 'scoprire' },
    ],
    esempio:
      "Last week was really busy. On Monday I had my car serviced, because it was making a strange noise. On Tuesday I had my hair cut, and on Wednesday a plumber came to fix the shower. I found out that the shower was very old, so I had a new one fitted. I wanted to paint the bedroom too, but I put it off until next month. On Friday we ran out of coffee, so I went shopping. By Sunday I was exhausted!",
  },
  {
    id: 'b2-s-notizia',
    livello: 'B2',
    unitaId: 'b2-u4',
    titolo: 'Una notizia',
    consegna: 'Racconta una notizia che hai letto o sentito, come se scrivessi per un giornale: che cosa è successo, che cosa si dice, che cosa hanno detto le persone.',
    spunti: ['Che cosa è successo, e dove?', 'Che cosa si dice o si crede?', 'Chi ha detto che cosa?', 'Che cosa ne pensi?'],
    parole: [
      { en: 'It is said that…', it: 'Si dice che…' },
      { en: '… is believed to…', it: 'Si crede che…' },
      { en: 'He admitted / denied…', it: 'Ha ammesso / negato…' },
      { en: 'despite', it: 'nonostante' },
    ],
    esempio:
      "A rare painting was stolen from the city museum last night. It is believed to be worth more than a million euros. Despite the alarm, the thieves escaped without being seen. The guard, who was working alone, admitted that he had fallen asleep. The police are thought to have found some important clues. The director refused to answer questions, but she promised to give more information tomorrow. It is said that the painting was stolen once before, many years ago.",
  },
  {
    id: 'b2-s-pro-e-contro',
    livello: 'B2',
    unitaId: 'b2-u4',
    titolo: 'Pro e contro',
    consegna: 'Scegli un argomento (vivere in città o in campagna, lavorare da casa o in ufficio…) e scrivi i pro e i contro, poi la tua opinione.',
    spunti: ['Quali sono i vantaggi?', 'Quali sono gli svantaggi?', 'Che cosa dice la gente?', 'Che cosa pensi tu?'],
    parole: [
      { en: 'although / even though', it: 'anche se' },
      { en: 'whereas', it: 'mentre, invece' },
      { en: 'however', it: 'però, tuttavia' },
      { en: 'on the other hand', it: "d'altra parte" },
    ],
    esempio:
      "Many people now work from home, which has advantages and disadvantages. Working from home saves time, because you don't have to travel. However, some people feel lonely. Although you can organise your day, it can be difficult to stop working in the evening. In an office you can talk to your colleagues, whereas at home you often only write emails. On the other hand, offices are noisy. In my opinion, the best solution is to work at home two or three days a week.",
  },
  {
    id: 'b2-s-mail-informazioni',
    livello: 'B2',
    unitaId: 'b2-u5',
    titolo: 'Una mail per chiedere informazioni',
    consegna: "Scrivi una mail gentile a una scuola di lingue (o a un albergo) per chiedere informazioni. Usa le domande indirette.",
    spunti: ['Che cosa vuoi sapere sui prezzi?', 'E sugli orari?', 'Ci sono sconti?', 'Come ti presenti e come saluti?'],
    parole: [
      { en: 'Could you tell me…?', it: 'Potrebbe dirmi…?' },
      { en: 'I would like to know…', it: 'Vorrei sapere…' },
      { en: 'I was wondering if…', it: 'Mi chiedevo se…' },
      { en: 'I look forward to hearing from you.', it: 'Aspetto una vostra risposta.' },
    ],
    esempio:
      "Dear Sir or Madam, I am interested in your summer English course. Could you tell me how much the course costs and when it starts? I would also like to know how many students there are in each class. I was wondering if you could help me find accommodation near the school. Finally, do you know whether there is a discount for students? Thank you in advance. I look forward to hearing from you. Best regards, Giulia Rossi",
  },
  {
    id: 'b2-s-serata',
    livello: 'B2',
    unitaId: 'b2-u5',
    titolo: 'Una serata da raccontare',
    consegna: 'Racconta una serata speciale (una festa, un concerto, una cena). Usa so, such, too ed enough.',
    spunti: ['Dove eri e con chi?', "Com'era il posto?", 'Che cosa è andato bene e che cosa no?', 'Come è finita?'],
    parole: [
      { en: 'so + aggettivo', it: 'così…' },
      { en: 'such a + aggettivo + nome', it: 'un… così…' },
      { en: 'too', it: 'troppo' },
      { en: 'enough', it: 'abbastanza' },
    ],
    esempio:
      "Last Saturday I went to my friend Marco's birthday party. It was such a great evening! The house was so beautiful, with lights everywhere in the garden. There were too many people for the small kitchen, but nobody cared. The food was delicious, although there wasn't enough cake for everyone. The music was so loud that we couldn't talk, so we danced all night. It was such fun that I didn't want to go home. We left at three, tired but happy.",
  },
];
