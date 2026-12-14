import type { Livello } from './tipi';

// The placement test questions, from A1 to C2. The test asks 15 of them, chosen according to the answers
// (src/engine/ingresso.ts): right → a question from the level above, wrong → from the level below.
// Every question must have only one right answer without needing context.

export type DomandaIngresso = {
  id: string;
  livello: Livello;
  /** English sentence with ___ in place of the missing part, or a question in Italian. */
  domanda: string;
  opzioni: string[];
  corretta: number;
  /** The topic, in Italian: it is shown in the result among the things to review. */
  argomento: string;
};

type Dati = Omit<DomandaIngresso, 'id' | 'livello'>;

const livello = (l: Livello, domande: Dati[]): DomandaIngresso[] =>
  domande.map((d, i) => ({ ...d, livello: l, id: `ing-${l.toLowerCase()}-${i + 1}` }));

export const DOMANDE_INGRESSO: DomandaIngresso[] = [
  ...livello('A1', [
    { domanda: 'She ___ my sister.', opzioni: ['are', 'is', 'am'], corretta: 1, argomento: 'Il verbo essere' },
    { domanda: "I'm from Italy. I'm ___.", opzioni: ['Italy', 'Italian', 'Italia'], corretta: 1, argomento: 'Paesi e nazionalità' },
    { domanda: 'This is ___ umbrella.', opzioni: ['a', 'an', 'some'], corretta: 1, argomento: 'Gli articoli' },
    { domanda: 'Come si dice "Ho 20 anni"?', opzioni: ['I have 20 years.', "I'm 20.", "I've 20 years."], corretta: 1, argomento: "Dire l'età" },
    { domanda: 'Two ___ are playing in the garden.', opzioni: ['child', 'childs', 'children'], corretta: 2, argomento: 'Il plurale' },
    { domanda: '___ you a student?', opzioni: ['Is', 'Are', 'Do'], corretta: 1, argomento: 'Domande con essere' },
    { domanda: 'This is my brother. ___ name is Luca.', opzioni: ['His', 'Her', 'Its'], corretta: 0, argomento: 'I possessivi' },
    { domanda: 'Look at ___ birds over there!', opzioni: ['this', 'these', 'those'], corretta: 2, argomento: 'This, that, these, those' },
  ]),
  ...livello('A2', [
    { domanda: 'He ___ in a bank.', opzioni: ['work', 'works', 'working'], corretta: 1, argomento: 'Il present simple' },
    { domanda: '___ you like coffee?', opzioni: ['Are', 'Do', 'Does'], corretta: 1, argomento: 'Do e does' },
    { domanda: 'We ___ to the cinema yesterday.', opzioni: ['go', 'went', 'goed'], corretta: 1, argomento: 'Il past simple' },
    { domanda: 'There ___ two bedrooms in my flat.', opzioni: ['is', 'are', 'be'], corretta: 1, argomento: 'There is e there are' },
    { domanda: 'My car is ___ than yours.', opzioni: ['more old', 'older', 'oldest'], corretta: 1, argomento: 'I comparativi' },
    { domanda: "I don't have ___ money.", opzioni: ['some', 'any', 'no'], corretta: 1, argomento: 'Some e any' },
    { domanda: 'Look at those black clouds! It ___ rain.', opzioni: ['is going to', 'goes to', 'rains'], corretta: 0, argomento: 'Il futuro' },
    { domanda: "The film starts ___ eight o'clock.", opzioni: ['in', 'on', 'at'], corretta: 2, argomento: 'In, on, at' },
  ]),
  ...livello('B1', [
    { domanda: 'I ___ in Milan since 2019.', opzioni: ['live', 'lived', 'have lived'], corretta: 2, argomento: 'Il present perfect' },
    { domanda: 'If it rains tomorrow, we ___ at home.', opzioni: ['stay', 'will stay', 'would stay'], corretta: 1, argomento: 'Il primo condizionale' },
    { domanda: 'The Mona Lisa ___ by Leonardo.', opzioni: ['painted', 'was painted', 'has painting'], corretta: 1, argomento: 'Il passivo' },
    { domanda: "That's the woman ___ lives next door.", opzioni: ['which', 'who', 'what'], corretta: 1, argomento: 'Le frasi relative' },
    { domanda: "I've known him ___ ten years.", opzioni: ['since', 'for', 'from'], corretta: 1, argomento: 'Since e for' },
    { domanda: 'If I ___ rich, I would travel the world.', opzioni: ['am', 'were', 'will be'], corretta: 1, argomento: 'Il secondo condizionale' },
    { domanda: 'She enjoys ___ in the mountains.', opzioni: ['to walk', 'walking', 'walk'], corretta: 1, argomento: 'Verbo + -ing' },
    { domanda: 'Have you ever ___ to London?', opzioni: ['went', 'been', 'go'], corretta: 1, argomento: 'Il present perfect' },
    { domanda: 'Can you ___ me a favour?', opzioni: ['make', 'do', 'give'], corretta: 1, argomento: 'Make o do' },
  ]),
  ...livello('B2', [
    { domanda: 'If I had studied harder, I ___ the exam.', opzioni: ['would pass', 'would have passed', 'had passed'], corretta: 1, argomento: 'Il terzo condizionale' },
    { domanda: 'I wish I ___ more free time.', opzioni: ['have', 'had', 'will have'], corretta: 1, argomento: 'Wish' },
    { domanda: "He's very late. He ___ missed the train.", opzioni: ['must have', 'should', 'must'], corretta: 0, argomento: 'Must have, could have' },
    { domanda: "I'm not used to ___ up so early.", opzioni: ['get', 'getting', 'got'], corretta: 1, argomento: 'Be used to' },
    { domanda: '___ the rain, we went for a walk.', opzioni: ['Although', 'Despite', 'However'], corretta: 1, argomento: 'Despite e although' },
    { domanda: 'You ___ have told me! I would have helped you.', opzioni: ['should', 'must', 'can'], corretta: 0, argomento: 'Should have' },
    { domanda: 'The meeting has been ___ until next week.', opzioni: ['put off', 'put up', 'put out'], corretta: 0, argomento: 'I phrasal verbs' },
    { domanda: 'By the time we arrived, the film ___.', opzioni: ['already started', 'had already started', 'has already started'], corretta: 1, argomento: 'Il past perfect' },
    { domanda: "I'm tired because I ___ all day.", opzioni: ['work', 'have been working', 'am working'], corretta: 1, argomento: 'Il present perfect continuous' },
  ]),
  ...livello('C1', [
    { domanda: 'Never ___ such a beautiful sunset.', opzioni: ['I have seen', 'have I seen', 'I saw'], corretta: 1, argomento: "L'inversione" },
    { domanda: "I'd rather you ___ smoke in here.", opzioni: ["don't", "didn't", "won't"], corretta: 1, argomento: 'Would rather' },
    { domanda: "It's high time we ___ home.", opzioni: ['go', 'went', 'will go'], corretta: 1, argomento: "It's time + passato" },
    { domanda: 'Had I known about the problem, I ___ you.', opzioni: ['would help', 'would have helped', 'had helped'], corretta: 1, argomento: 'Il condizionale con inversione' },
    { domanda: "If she hadn't missed the flight, she ___ here now.", opzioni: ['would be', 'would have been', 'will be'], corretta: 0, argomento: 'Il condizionale misto' },
    { domanda: 'Not only ___ late, but he also forgot the tickets.', opzioni: ['he was', 'was he', 'he is'], corretta: 1, argomento: "L'inversione" },
    { domanda: 'What I really need ___ a long holiday.', opzioni: ['is', 'are', 'be'], corretta: 0, argomento: 'Le frasi scisse' },
    { domanda: 'The new law will ___ effect next month.', opzioni: ['make', 'take', 'have'], corretta: 1, argomento: 'Le collocazioni' },
    { domanda: 'Hardly ___ the house when it started to rain.', opzioni: ['I had left', 'had I left', 'did I leave'], corretta: 1, argomento: "L'inversione" },
  ]),
  ...livello('C2', [
    { domanda: 'No sooner had we sat down ___ the phone rang.', opzioni: ['when', 'than', 'that'], corretta: 1, argomento: 'No sooner … than' },
    { domanda: '___ it not for your help, I would have given up.', opzioni: ['Had', 'Were', 'Should'], corretta: 1, argomento: 'Were it not for' },
    { domanda: 'Be that ___ it may, we still have to make a decision.', opzioni: ['as', 'so', 'how'], corretta: 0, argomento: 'Le espressioni fisse' },
    { domanda: "His argument doesn't hold ___.", opzioni: ['water', 'ground', 'fire'], corretta: 0, argomento: 'Le espressioni idiomatiche' },
    { domanda: "Whether we go or not is a ___ point now: the shop's closed.", opzioni: ['moot', 'mute', 'mood'], corretta: 0, argomento: 'Il lessico ricercato' },
    { domanda: 'He was ___ to admit that he had made a mistake.', opzioni: ['loath', 'loathe', 'loathing'], corretta: 0, argomento: 'Il lessico ricercato' },
    { domanda: 'Little ___ that he was being watched.', opzioni: ['he knew', 'did he know', 'he did know'], corretta: 1, argomento: "L'inversione" },
    { domanda: 'Smartphones have become ___: you see them everywhere.', opzioni: ['ubiquitous', 'unanimous', 'ambiguous'], corretta: 0, argomento: 'Il lessico ricercato' },
  ]),
];
