// C1 writing prompts: texts of 8-12 sentences (at most 700 characters), two per unit,
// with the words and grammar of the lessons.

import type { Traccia } from '../tipi';

export const TRACCE_C1: Traccia[] = [
  {
    id: 'c1-s-recensione',
    livello: 'C1',
    unitaId: 'c1-u1',
    titolo: 'Una recensione',
    consegna: 'Scrivi la recensione di un ristorante, di un albergo o di un film che ti ha colpito, in bene o in male. Metti in risalto quello che conta.',
    spunti: ['Che cosa hai provato o visto?', 'Che cosa ti è piaciuto di più, o di meno?', 'Che cosa ti ha sorpreso?', 'Lo consiglieresti?'],
    parole: [
      { en: 'Never have I…', it: 'Non ho mai…' },
      { en: 'What I liked most was…', it: 'Quello che mi è piaciuto di più è stato…' },
      { en: 'Not only… but also…', it: 'Non solo… ma anche…' },
      { en: 'by far', it: 'di gran lunga' },
    ],
    esempio:
      "Last Saturday I went to a small restaurant near the river. Never have I eaten such good fish! Not only was the food excellent, but the staff were also very friendly. What I liked most was the view: our table was right next to the water. The only problem was the noise, because the room was quite small. I do think it's a bit expensive, but it's by far the best place in town for a special dinner. I would definitely go back.",
  },
  {
    id: 'c1-s-persona',
    livello: 'C1',
    unitaId: 'c1-u1',
    titolo: 'Una persona importante',
    consegna: 'Racconta una persona che ha cambiato qualcosa nella tua vita: chi era, che cosa ha fatto, perché è stata importante.',
    spunti: ['Chi è questa persona?', 'Che cosa ti ha insegnato?', 'Che cosa ricordi di lei, in particolare?', 'Come sarebbe la tua vita senza di lei?'],
    parole: [
      { en: 'It was… who…', it: 'È stato/a… a…' },
      { en: 'What I remember most is…', it: 'Quello che ricordo di più è…' },
      { en: 'I do believe that…', it: 'Credo davvero che…' },
      { en: 'to teach somebody to…', it: 'insegnare a qualcuno a…' },
    ],
    esempio:
      "It was my English teacher at school who made me love languages. Her name was Mrs Rossi, and she was strict but fair. What I remember most is the way she told stories: every lesson felt like a journey. She didn't just teach us grammar; she taught us to be curious. Rarely have I met someone so patient. When I was about to give up, she encouraged me to keep going. I do believe that without her I wouldn't be writing this in English today.",
  },
  {
    id: 'c1-s-lettera-formale',
    livello: 'C1',
    unitaId: 'c1-u2',
    titolo: 'Una lettera di reclamo',
    consegna: "Scrivi una lettera formale a un'azienda per lamentarti di un servizio o di un prodotto e dire che cosa preferiresti che facessero.",
    spunti: ['Che cosa hai comprato o prenotato?', 'Che cosa è andato storto?', 'Che cosa avresti fatto se lo avessi saputo prima?', 'Che cosa chiedi?'],
    parole: [
      { en: 'Dear Sir or Madam,', it: 'Gentili signori,' },
      { en: 'Had I known…', it: 'Se avessi saputo…' },
      { en: 'I would prefer you to…', it: 'Preferirei che voi…' },
      { en: 'I insist that…', it: 'Insisto che…' },
      { en: 'Yours faithfully,', it: 'Distinti saluti,' },
    ],
    esempio:
      "Dear Sir or Madam,\nI am writing to complain about the washing machine I bought from your website on 3 May. It arrived two weeks late and, after only three days, it stopped working. Had I known about your delivery problems, I would have bought it elsewhere. I have called your customer service four times, but nobody has helped me. I would prefer you to replace the machine rather than repair it. I insist that it be collected as soon as possible.\nYours faithfully,\nAnna Conti",
  },
  {
    id: 'c1-s-consiglio',
    livello: 'C1',
    unitaId: 'c1-u2',
    titolo: "È ora di cambiare",
    consegna: 'Un amico ti scrive che non è contento del suo lavoro ma non si decide a cambiarlo. Rispondigli con i tuoi consigli.',
    spunti: ['Che cosa pensi della sua situazione?', 'Che cosa faresti al suo posto?', 'Che cosa dovrebbe fare subito?', 'Che cosa preferiresti per lui?'],
    parole: [
      { en: "It's high time you…", it: 'È proprio ora che tu…' },
      { en: 'Were I you, I would…', it: 'Se fossi in te…' },
      { en: "I'd rather you…", it: 'Preferirei che tu…' },
      { en: 'as if', it: 'come se' },
    ],
    esempio:
      "Hi Marco,\nThanks for your message. To be honest, it's high time you did something about your job. You've been complaining about it for two years! You talk as if you had no choice, but you're good at what you do. Were I you, I would update my CV this weekend and start looking. I'd rather you didn't leave before finding something new, of course. Should you need help, just call me: my company is looking for people.\nTake care,\nGiulia",
  },
  {
    id: 'c1-s-previsioni',
    livello: 'C1',
    unitaId: 'c1-u3',
    titolo: 'Come sarà fra vent\'anni',
    consegna: 'Scrivi come pensi che cambierà la tua città (o il mondo del lavoro) nei prossimi vent\'anni: che cosa succederà di sicuro e che cosa difficilmente.',
    spunti: ['Che cosa cambierà di sicuro?', 'Che cosa è probabile?', 'Che cosa difficilmente cambierà?', 'Sei ottimista?'],
    parole: [
      { en: 'is bound to…', it: '… di sicuro' },
      { en: 'is likely to… / is unlikely to…', it: 'probabilmente / difficilmente' },
      { en: "There's a good chance that…", it: 'È molto probabile che…' },
      { en: 'Chances are…', it: 'Con ogni probabilità…' },
    ],
    esempio:
      "In twenty years my city is bound to look very different. There are likely to be fewer cars in the centre, because more people will use bikes and electric buses. There's a good chance that many offices will close, as people tend to work from home. On the other hand, the old town is unlikely to change: it has been the same for centuries. Chances are it will be even more crowded with tourists. Overall, I'm quite optimistic about the future.",
  },
  {
    id: 'c1-s-disavventura',
    livello: 'C1',
    unitaId: 'c1-u3',
    titolo: 'Una disavventura',
    consegna: "Racconta una giornata in cui niente è andato come previsto: che cosa dovevi fare, che cosa stava per succedere, com'è finita.",
    spunti: ['Che cosa avevi intenzione di fare?', 'Che cosa è andato storto?', 'Che cosa stava per succedere?', "Com'è finita?"],
    parole: [
      { en: 'I was going to…', it: 'Avevo intenzione di…' },
      { en: 'We were supposed to…', it: 'Dovevamo…' },
      { en: 'I was about to…', it: 'Stavo per…' },
      { en: 'Having…', it: 'Dopo aver…' },
    ],
    esempio:
      "Last summer I was going to spend a quiet day at the beach with my friends. We were supposed to meet at the station at nine, but I overslept. Having missed the train, I decided to drive. Just as I was about to arrive, my car broke down in the middle of the road. Not knowing what to do, I called my brother, who came to help me. By the time I reached the beach, my friends were leaving! I knew it would be one of those days.",
  },
  {
    id: 'c1-s-pro-contro',
    livello: 'C1',
    unitaId: 'c1-u4',
    titolo: 'Un breve saggio',
    consegna: "Scrivi un breve saggio: lavorare da casa è meglio che lavorare in ufficio? Presenta i pro, i contro e la tua opinione, con prudenza.",
    spunti: ['Quali sono i vantaggi?', 'Quali sono gli svantaggi?', 'Che cosa dicono di solito le persone?', 'Qual è la tua conclusione?'],
    parole: [
      { en: 'Moreover, / Furthermore,', it: 'Inoltre,' },
      { en: 'Nevertheless,', it: 'Ciononostante,' },
      { en: 'It could be argued that…', it: 'Si potrebbe sostenere che…' },
      { en: 'to some extent', it: 'fino a un certo punto' },
      { en: 'to draw a conclusion', it: 'trarre una conclusione' },
    ],
    esempio:
      "Working from home has become very common. Its main advantage is clear: people save time and money on travel. Moreover, many workers seem to be more productive at home. Nevertheless, there are some problems. Colleagues tend to see each other less, and new employees often feel alone. It could be argued that the office is still the best place to learn. To some extent, both sides are right. Therefore, the best solution is probably a mix of the two.",
  },
  {
    id: 'c1-s-relazione',
    livello: 'C1',
    unitaId: 'c1-u4',
    titolo: 'Una relazione di lavoro',
    consegna: 'Scrivi una breve relazione al tuo capo su un progetto o un evento: che cosa è stato fatto, che cosa no, che cosa bisogna fare adesso.',
    spunti: ['Di che progetto si tratta?', 'Che cosa è stato fatto?', 'Che cosa avrebbe dovuto essere fatto e non lo è stato?', 'Che cosa proponi?'],
    parole: [
      { en: 'should have been done', it: 'avrebbe dovuto essere fatto' },
      { en: 'needs improving', it: 'va migliorato' },
      { en: 'to meet the deadline', it: 'rispettare la scadenza' },
      { en: 'As a result,', it: 'Di conseguenza,' },
    ],
    esempio:
      "This report describes the progress of our new website. The design was finished in April and the first pages have been written. However, the online shop should have been tested last month, and it has not been tested yet. As a result, we are unlikely to meet the deadline of 30 June. Furthermore, the search function needs improving. I would suggest that two more people be added to the team. Bearing in mind the budget, I believe this is the best option.",
  },
  {
    id: 'c1-s-email-amico',
    livello: 'C1',
    unitaId: 'c1-u5',
    titolo: 'Una mail a un amico',
    consegna: 'Scrivi una mail informale a un amico inglese: raccontagli un periodo difficile e come lo hai superato, in modo naturale, con qualche modo di dire.',
    spunti: ['Che cosa è successo?', 'Che cosa non sopportavi più?', 'Che idea ti è venuta?', 'Come va adesso?'],
    parole: [
      { en: 'under the weather', it: 'poco bene' },
      { en: 'the last straw', it: 'la goccia che fa traboccare il vaso' },
      { en: 'to put up with', it: 'sopportare' },
      { en: 'to come up with', it: 'farsi venire in mente' },
    ],
    esempio:
      "Hi Jack,\nSorry I haven't written for ages. It's been a tough month! First I was under the weather for a week, then my landlord decided to put up the rent. I couldn't put up with it any more, so I started looking for a new flat. The last straw was when the heating broke in December. Luckily, my sister came up with a great idea: we're now sharing a flat near the park. It was a piece of cake to move, and I'm much happier.\nSpeak soon,\nLuca",
  },
  {
    id: 'c1-s-lingua',
    livello: 'C1',
    unitaId: 'c1-u5',
    titolo: 'Imparare una lingua',
    consegna: "Racconta il tuo percorso con l'inglese: che cosa è stato facile, che cosa difficile, che consigli daresti a chi comincia.",
    spunti: ['Quando hai cominciato?', 'Che cosa hai capito male, all\'inizio?', 'Che cosa ti ha aiutato di più?', 'Che cosa consiglieresti?'],
    parole: [
      { en: 'to misunderstand', it: 'capire male' },
      { en: 'helpful / useless', it: 'utile / inutile' },
      { en: 'to look up to', it: 'ammirare' },
      { en: 'to catch up with', it: 'mettersi in pari con' },
    ],
    esempio:
      "I started learning English at school, but I didn't take it seriously. At first I often misunderstood people, and phrasal verbs seemed impossible. What really helped me was watching films with English subtitles. I also had a teacher I really looked up to. Grammar books were useful, but speaking was even more helpful. Now I read the news in English every morning to catch up with what is happening. My advice is simple: don't be afraid of mistakes, and never give up.",
  },
];
