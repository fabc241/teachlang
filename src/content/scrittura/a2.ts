// A2 writing prompts: short texts (6-10 sentences), two per unit, with the words and grammar of the lessons.

import type { Traccia } from '../tipi';

export const TRACCE_A2: Traccia[] = [
  {
    id: 'a2-s-giornata',
    livello: 'A2',
    unitaId: 'a2-u1',
    titolo: 'La mia giornata',
    consegna: 'Racconta una tua giornata normale, dalla mattina alla sera.',
    spunti: ['A che ora ti alzi?', 'Che cosa fai la mattina?', 'Dove lavori o studi? Come ci vai?', 'Che cosa fai la sera?'],
    parole: [
      { en: 'I get up at…', it: 'Mi alzo alle…' },
      { en: 'I usually…', it: 'Di solito…' },
      { en: 'in the morning / in the evening', it: 'la mattina / la sera' },
      { en: 'by bus / on foot', it: 'in autobus / a piedi' },
    ],
    esempio:
      'I usually get up at seven. I have a coffee and some toast, then I go to work by bus. I work in an office in the centre. I have lunch at one o\'clock with my colleagues. In the evening I cook dinner and I watch TV. I go to bed at eleven.',
  },
  {
    id: 'a2-s-abitudini',
    livello: 'A2',
    unitaId: 'a2-u1',
    titolo: 'Le abitudini di un amico',
    consegna: 'Descrivi le abitudini di una persona che conosci: che cosa fa, quanto spesso, che cosa non fa mai.',
    spunti: ['Che lavoro fa?', 'Che cosa fa nel fine settimana?', 'Che cosa fa sempre? Che cosa non fa mai?', 'Che cosa non le piace?'],
    parole: [
      { en: 'She always…', it: 'Lei… sempre' },
      { en: 'He never…', it: 'Lui non… mai' },
      { en: "She doesn't like…", it: 'Non le piace…' },
      { en: 'once a week', it: 'una volta alla settimana' },
    ],
    esempio:
      'My friend Laura is a nurse. She works in a hospital and she often works at night. She always goes to the gym on Monday and Thursday. She doesn\'t eat meat and she never drinks coffee. On Sundays she visits her parents. She plays tennis once a week.',
  },
  {
    id: 'a2-s-casa',
    livello: 'A2',
    unitaId: 'a2-u2',
    titolo: 'La mia casa',
    consegna: "Descrivi la tua casa: quante stanze ci sono, che cosa c'è e dove.",
    spunti: ['Abiti in una casa o in un appartamento?', 'Quante stanze ci sono?', "Che cosa c'è in cucina e in salotto?", "C'è un giardino o un balcone?"],
    parole: [
      { en: 'There is… / There are…', it: "C'è… / Ci sono…" },
      { en: 'a flat on the second floor', it: 'un appartamento al secondo piano' },
      { en: 'next to the window', it: 'accanto alla finestra' },
      { en: "There isn't a garden.", it: "Non c'è un giardino." },
    ],
    esempio:
      'I live in a flat on the third floor. There are four rooms: a kitchen, a living room, a bedroom and a bathroom. In the living room there is a big sofa and there are some plants. My desk is next to the window. There isn\'t a garden, but there is a small balcony.',
  },
  {
    id: 'a2-s-quartiere',
    livello: 'A2',
    unitaId: 'a2-u2',
    titolo: 'Il mio quartiere',
    consegna: 'Descrivi la zona dove abiti a un amico che viene a trovarti.',
    spunti: ['Che negozi ci sono?', "C'è un parco?", "Dov'è la fermata dell'autobus?", "Che cosa non c'è?"],
    parole: [
      { en: 'There are some shops.', it: 'Ci sono dei negozi.' },
      { en: "There aren't any…", it: 'Non ci sono…' },
      { en: 'opposite', it: 'di fronte a' },
      { en: 'between… and…', it: 'tra… e…' },
    ],
    esempio:
      'My street is quiet, but there are a lot of shops near my house. There is a supermarket opposite my flat and there is a bakery between the bank and the pharmacy. The bus stop is next to the park. There aren\'t any cinemas, but there are some nice restaurants.',
  },
  {
    id: 'a2-s-adesso',
    livello: 'A2',
    unitaId: 'a2-u3',
    titolo: 'In questo momento',
    consegna: 'Scrivi un messaggio a un amico: racconta che cosa stai facendo tu e che cosa fanno le persone intorno a te.',
    spunti: ['Dove sei?', 'Che cosa stai facendo?', 'Che cosa fanno le altre persone?', 'Che tempo fa?'],
    parole: [
      { en: "I'm sitting…", it: 'Sono seduto / seduta…' },
      { en: "She's reading.", it: 'Sta leggendo.' },
      { en: "It's raining.", it: 'Sta piovendo.' },
      { en: 'at the moment', it: 'in questo momento' },
    ],
    esempio:
      "Hi Marco! I'm sitting in a café in the centre. It's raining, so I'm drinking a hot chocolate. A man is reading a newspaper next to me and two girls are talking. The waiter is cleaning the tables. What are you doing at the moment?",
  },
  {
    id: 'a2-s-regole',
    livello: 'A2',
    unitaId: 'a2-u3',
    titolo: 'Le regole',
    consegna: 'Scrivi le regole della tua casa, della tua scuola o del tuo lavoro: che cosa si deve fare e che cosa non si può fare.',
    spunti: ['Che cosa devi fare ogni giorno?', 'Che cosa è vietato?', 'Che cosa si può fare?', 'Che cosa non è obbligatorio?'],
    parole: [
      { en: 'We have to…', it: 'Dobbiamo…' },
      { en: "You mustn't…", it: 'Non si può… (è vietato)' },
      { en: 'You can…', it: 'Puoi… / Si può…' },
      { en: "You don't have to…", it: 'Non è obbligatorio…' },
    ],
    esempio:
      'In my office we have to start work at nine. We must wear a badge. We can have a coffee break at eleven. You mustn\'t eat at your desk, but you can eat in the kitchen. You don\'t have to wear a suit on Fridays.',
  },
  {
    id: 'a2-s-weekend',
    livello: 'A2',
    unitaId: 'a2-u4',
    titolo: 'Lo scorso fine settimana',
    consegna: 'Racconta che cosa hai fatto lo scorso fine settimana.',
    spunti: ['Dove sei andato o andata?', 'Con chi eri?', 'Che cosa hai fatto?', "Com'era il tempo?"],
    parole: [
      { en: 'I went to…', it: 'Sono andato / andata…' },
      { en: 'It was…', it: 'Era… / È stato…' },
      { en: 'We had lunch.', it: 'Abbiamo pranzato.' },
      { en: 'last Saturday', it: 'sabato scorso' },
    ],
    esempio:
      'Last Saturday I went to the lake with my sister. The weather was beautiful and it was very hot. We had lunch in a small restaurant and we ate fish. In the afternoon we walked by the lake. On Sunday I stayed at home and I read a book.',
  },
  {
    id: 'a2-s-vacanza',
    livello: 'A2',
    unitaId: 'a2-u4',
    titolo: 'Una vacanza',
    consegna: 'Racconta una vacanza che ricordi: dove, quando, con chi e che cosa hai visto.',
    spunti: ['Dove sei andato o andata, e quando?', 'Come hai viaggiato?', 'Che cosa hai visto?', "Ti è piaciuta? Perché?"],
    parole: [
      { en: 'two years ago', it: 'due anni fa' },
      { en: 'I saw…', it: 'Ho visto…' },
      { en: 'We took the train.', it: 'Abbiamo preso il treno.' },
      { en: 'It was amazing.', it: 'È stato fantastico.' },
    ],
    esempio:
      "Two years ago I went to Scotland with my friends. We took the plane to Edinburgh. We visited the castle and we saw a lot of beautiful places. The weather wasn't very good and it rained every day. But the people were very friendly and I loved the trip.",
  },
  {
    id: 'a2-s-progetti',
    livello: 'A2',
    unitaId: 'a2-u5',
    titolo: 'I miei progetti',
    consegna: "Racconta i tuoi progetti per la prossima estate o per l'anno prossimo.",
    spunti: ['Che cosa farai?', 'Dove andrai? Con chi?', 'Che cosa ti piacerebbe vedere o fare?', 'Come pensi che andrà?'],
    parole: [
      { en: "I'm going to…", it: 'Ho intenzione di… / Farò…' },
      { en: 'I think it will be…', it: 'Penso che sarà…' },
      { en: 'next summer', it: "l'estate prossima" },
      { en: "I'd like to…", it: 'Mi piacerebbe…' },
    ],
    esempio:
      "Next summer I'm going to visit my cousins in Canada. I'm going to stay there for three weeks. I'd like to see the mountains and the lakes. I think it will be a great holiday. Next year I'm going to start a new English course.",
  },
  {
    id: 'a2-s-citta',
    livello: 'A2',
    unitaId: 'a2-u5',
    titolo: 'Due città',
    consegna: 'Confronta due città o due paesi che conosci: quale è più grande, più cara, più bella?',
    spunti: ['Quale città è più grande?', 'Dove è più caro vivere?', 'Quale ti piace di più? Perché?'],
    parole: [
      { en: 'bigger than', it: 'più grande di' },
      { en: 'more expensive than', it: 'più caro di' },
      { en: 'the best', it: 'il migliore' },
      { en: 'I prefer…', it: 'Preferisco…' },
    ],
    esempio:
      'I know Milan and Bologna. Milan is bigger than Bologna and it is more expensive. Bologna is smaller, but it is more relaxing. The food in Bologna is the best in Italy! I think Milan is more interesting for work, but I prefer Bologna.',
  },
];
