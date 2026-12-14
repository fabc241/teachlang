// The typical errors Italians make when writing in English, as hand-written and verified rules.
// They serve the Writing correction in two ways:
//  - `trova`: looks for the error in the student's text (even if the model did not see it);
//  - `riconosci`: recognises a correction made by the model (e.g. "have" → "has") and gives it
//    the right explanation, in place of the one written by the model (which is sometimes wrong).
// The rules are cautious: better to miss an error than to flag one that is not there.
// A test checks that they never fire on the course's (correct) English sentences.

export type Trovato = { inizio: number; fine: number; corretto: string };

export type Regola = {
  id: string;
  schedaId?: string;
  spiegazione: string;
  trova?: (testo: string) => Trovato[];
  /** `o` and `c`: the changed words (original and corrected); `prima`: the (at most) two words before; `dopo`: the word after. */
  riconosci?: (o: string, c: string, prima: string, dopo: string) => boolean;
};

// ── Words ──

const NUMERI = ['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'twenty', 'many', 'several'];

const IRREGOLARI_PLURALE: Record<string, string> = { child: 'children', man: 'men', woman: 'women', person: 'people', foot: 'feet', tooth: 'teeth', mouse: 'mice' };
const PLURALI_SBAGLIATI: Record<string, string> = {
  childs: 'children', childrens: 'children', mans: 'men', womans: 'women', womens: 'women', mens: 'men',
  peoples: 'people', foots: 'feet', tooths: 'teeth', informations: 'information', advices: 'advice',
};
const NOMI = [
  'brother', 'sister', 'son', 'daughter', 'friend', 'cousin', 'parent', 'child', 'man', 'woman', 'person', 'boy', 'girl',
  'book', 'room', 'bedroom', 'dog', 'cat', 'house', 'car', 'apple', 'egg', 'key', 'year', 'day', 'hour', 'week', 'month',
  'minute', 'student', 'teacher', 'bag', 'box', 'city', 'country', 'language', 'pen', 'phone', 'table', 'chair', 'window',
  'shoe', 'song', 'film', 'museum', 'ticket', 'bottle', 'glass', 'cup', 'sandwich', 'pizza', 'game', 'picture', 'orange',
];

export function plurale(n: string): string {
  if (IRREGOLARI_PLURALE[n]) return IRREGOLARI_PLURALE[n];
  if (/(s|ss|sh|ch|x|z)$/.test(n)) return `${n}es`;
  if (/[^aeiou]y$/.test(n)) return `${n.slice(0, -1)}ies`;
  return `${n}s`;
}

/** Verbs that take -s after he/she/it. Excluding those whose past equals the present (read, put, cost…). */
const VERBI = [
  'like', 'love', 'live', 'work', 'play', 'go', 'do', 'have', 'want', 'need', 'cook', 'stay', 'speak', 'eat', 'drink',
  'write', 'watch', 'study', 'come', 'know', 'think', 'make', 'get', 'take', 'see', 'look', 'help', 'teach', 'drive',
  'walk', 'sleep', 'open', 'close', 'start', 'finish', 'wash', 'run', 'swim', 'dance', 'sing', 'listen', 'wear', 'buy',
  'try', 'prefer', 'hate', 'visit', 'leave', 'arrive', 'travel', 'call', 'wait', 'rain', 'understand', 'remember', 'lift',
  'carry', 'clean', 'fix', 'use', 'bring', 'send', 'sell', 'tell', 'say', 'pay', 'give', 'find', 'keep', 'learn', 'move',
  'stop', 'walk', 'ask', 'answer', 'meet', 'win', 'lose', 'sit', 'stand', 'fly', 'ride', 'climb', 'jump', 'laugh', 'smile',
  'belong',
];

/** "Regularised" pasts that do not exist: goed → went. */
const PASSATI_INVENTATI: Record<string, string> = {
  goed: 'went', swimmed: 'swam', buyed: 'bought', eated: 'ate', drinked: 'drank', writed: 'wrote', speaked: 'spoke',
  runned: 'ran', comed: 'came', taked: 'took', maked: 'made', haved: 'had', sleeped: 'slept', teached: 'taught',
  thinked: 'thought', catched: 'caught', readed: 'read', knowed: 'knew', getted: 'got', gived: 'gave', leaved: 'left',
  finded: 'found', telled: 'told', sayed: 'said', meeted: 'met', bringed: 'brought', feeled: 'felt', sitted: 'sat',
  standed: 'stood', winned: 'won', losed: 'lost', sended: 'sent', spended: 'spent', singed: 'sang', drived: 'drove',
  flyed: 'flew', forgetted: 'forgot', breaked: 'broke', choosed: 'chose', falled: 'fell', heared: 'heard', keeped: 'kept',
  selled: 'sold', understanded: 'understood', waked: 'woke', wore: 'wore', weared: 'wore', putted: 'put', cutted: 'cut',
  doed: 'did', becomed: 'became', beginned: 'began', builded: 'built', costed: 'cost', hitted: 'hit', hurted: 'hurt',
  letted: 'let', shutted: 'shut', throwed: 'threw', growed: 'grew', drawed: 'drew', blowed: 'blew', };
const MODALI = "can|can't|cannot|could|couldn't|must|mustn't|should|shouldn't|will|won't|would|wouldn't|may|might";

export function terzaPersona(v: string): string {
  if (v === 'have') return 'has';
  if (v === 'do' || v === 'go') return `${v}es`;
  if (/(s|ss|sh|ch|x|z|o)$/.test(v)) return `${v}es`;
  if (/[^aeiou]y$/.test(v)) return `${v.slice(0, -1)}ies`;
  return `${v}s`;
}

const PASSATO: Record<string, string> = {
  go: 'went', see: 'saw', eat: 'ate', have: 'had', do: 'did', make: 'made', take: 'took', come: 'came', buy: 'bought',
  drink: 'drank', write: 'wrote', meet: 'met', get: 'got', give: 'gave', find: 'found', leave: 'left', say: 'said',
  tell: 'told', sleep: 'slept', swim: 'swam', run: 'ran', speak: 'spoke', drive: 'drove', fly: 'flew', sing: 'sang',
  sit: 'sat', wear: 'wore', win: 'won', lose: 'lost', pay: 'paid', send: 'sent', spend: 'spent', teach: 'taught',
  bring: 'brought', feel: 'felt', forget: 'forgot', begin: 'began', break: 'broke', hear: 'heard', sell: 'sold',
  play: 'played', watch: 'watched', visit: 'visited', work: 'worked', cook: 'cooked', stay: 'stayed', walk: 'walked',
  study: 'studied', start: 'started', finish: 'finished', call: 'called', travel: 'travelled', listen: 'listened',
  dance: 'danced', arrive: 'arrived', is: 'was', am: 'was', are: 'were',
};

/** Words after which a verb changing form is not a past simple: participle, passive, wish, if, used to… */
const NON_PASSATO_DOPO = /\b(have|has|had|having|['’]ve|['’]d|be|been|being|is|are|was|were|am|isn['’]t|aren['’]t|wasn['’]t|weren['’]t|['’]m|['’]re|['’]s|wish(?:es|ed)?\s+\w+|if\s+\w+|ever|never|just|already|to)\s*$/i;

const COMPARATIVI: Record<string, string> = {
  easy: 'easier', big: 'bigger', small: 'smaller', tall: 'taller', old: 'older', young: 'younger', cheap: 'cheaper',
  fast: 'faster', happy: 'happier', nice: 'nicer', good: 'better', bad: 'worse', long: 'longer', short: 'shorter',
  hot: 'hotter', cold: 'colder', new: 'newer', high: 'higher', large: 'larger', busy: 'busier', funny: 'funnier',
  heavy: 'heavier', early: 'earlier', late: 'later', strong: 'stronger', rich: 'richer', poor: 'poorer', clean: 'cleaner',
  quick: 'quicker', slow: 'slower', warm: 'warmer', safe: 'safer', better: 'better', pretty: 'prettier',
};

const MESTIERI = [
  'doctor', 'teacher', 'student', 'nurse', 'engineer', 'cook', 'chef', 'waiter', 'waitress', 'lawyer', 'architect',
  'artist', 'actor', 'actress', 'farmer', 'driver', 'pilot', 'journalist', 'dentist', 'baker', 'manager', 'secretary',
  'singer', 'writer', 'programmer', 'accountant', 'hairdresser', 'mechanic', 'electrician', 'vet', 'scientist',
  'musician', 'photographer', 'policeman', 'policewoman', 'businessman', 'businesswoman', 'shop assistant',
];

const NAZIONALITA = [
  'italian', 'english', 'spanish', 'french', 'german', 'american', 'british', 'chinese', 'japanese', 'russian',
  'portuguese', 'greek', 'irish', 'scottish', 'canadian', 'australian', 'indian', 'brazilian', 'mexican', 'dutch',
  'swiss', 'polish', 'turkish', 'egyptian', 'moroccan', 'argentinian', 'swedish', 'norwegian', 'danish', 'european',
];
const GIORNI_MESI = [
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday', 'january', 'february', 'april',
  'june', 'july', 'august', 'september', 'october', 'november', 'december',
];

/** Male and female names and relatives, for his/her ("Marco and her sister" → his). */
export const MASCHILI = [
  'Marco', 'Paolo', 'Luca', 'Giovanni', 'Francesco', 'Matteo', 'Alessandro', 'Lorenzo', 'Davide', 'Stefano', 'Roberto',
  'Giuseppe', 'Antonio', 'Mario', 'Pietro', 'Carlo', 'Giorgio', 'Tom', 'John', 'David', 'Mark', 'Peter', 'Paul', 'James',
  'Michael', 'Mr Brown', 'my father', 'my brother', 'my husband', 'my son', 'my uncle', 'my grandfather', 'my boyfriend',
];
export const FEMMINILI = [
  'Anna', 'Laura', 'Giulia', 'Sara', 'Francesca', 'Chiara', 'Maria', 'Elena', 'Paola', 'Silvia', 'Valentina', 'Martina',
  'Lucia', 'Alice', 'Sofia', 'Emma', 'Mary', 'Kate', 'Lisa', 'Jane', 'Sarah', 'Mrs Brown', 'my mother', 'my sister',
  'my wife', 'my daughter', 'my aunt', 'my grandmother', 'my girlfriend',
];
const POSSEDUTI = '(?:sister|brother|mother|father|wife|husband|son|daughter|children|friend|friends|family|parents|dog|cat|car|house)';

/** Irregular participles (the others: -ed). */
const PARTICIPI: Record<string, string> = {
  tell: 'told', see: 'seen', go: 'gone', eat: 'eaten', write: 'written', speak: 'spoken', know: 'known', give: 'given',
  find: 'found', say: 'said', buy: 'bought', bring: 'brought', send: 'sent', forget: 'forgotten', meet: 'met', take: 'taken',
  make: 'made', do: 'done', leave: 'left', lose: 'lost', win: 'won', pay: 'paid', drink: 'drunk', swim: 'swum',
  drive: 'driven', fly: 'flown', sing: 'sung', wear: 'worn', break: 'broken', choose: 'chosen', fall: 'fallen',
  hear: 'heard', sell: 'sold', sleep: 'slept', teach: 'taught', think: 'thought', feel: 'felt', spend: 'spent',
  begin: 'begun', get: 'got', have: 'had', build: 'built', steal: 'stolen', be: 'been', sit: 'sat', stand: 'stood',
  understand: 'understood', catch: 'caught', keep: 'kept', grow: 'grown', throw: 'thrown', show: 'shown', ride: 'ridden',
  wake: 'woken', forgive: 'forgiven', hide: 'hidden', bite: 'bitten', come: 'come', become: 'become', run: 'run',
  put: 'put', cut: 'cut', read: 'read', let: 'let', hit: 'hit', set: 'set', cost: 'cost', shut: 'shut', hurt: 'hurt',
};
const RADDOPPIANO = /^(stop|plan|prefer|travel|shop|drop|swim|run|sit|get|put|begin|forget|cut)$/;
export function participio(v: string): string {
  if (PARTICIPI[v]) return PARTICIPI[v];
  if (v.endsWith('e')) return `${v}d`;
  if (/[^aeiou]y$/.test(v)) return `${v.slice(0, -1)}ied`;
  return RADDOPPIANO.test(v) ? `${v}${v.slice(-1)}ed` : `${v}ed`;
}
export function formaIng(v: string): string {
  if (v === 'be') return 'being';
  if (v.endsWith('ie')) return `${v.slice(0, -2)}ying`;
  if (v.endsWith('e') && !v.endsWith('ee')) return `${v.slice(0, -1)}ing`;
  return RADDOPPIANO.test(v) ? `${v}${v.slice(-1)}ing` : `${v}ing`;
}
/** The past of a verb, starting from the participle (seen → saw, arrived → arrived). */
const passatoDaParticipio = (p: string) => Object.keys(PASSATO).find((b) => participio(b) === p && !['is', 'am', 'are'].includes(b));
const SOGG = '(?:I|you|we|they|he|she)';
/** Pasts that differ from the participle (went/gone, ate/eaten): after have they are always wrong. */
const PASSATI_NON_PARTICIPI = Object.keys(PASSATO)
  .filter((b) => !['is', 'am', 'are'].includes(b) && PASSATO[b] !== participio(b))
  .map((b) => PASSATO[b]);
/** Verbs that cannot be nouns after have/has/had ("we have swim lessons" no: swim is excluded). */
const DOPO_HAVE = 'tell|see|go|eat|write|speak|know|give|find|say|buy|bring|send|forget|meet|take|do|finish|arrive|decide|repair|invite|choose|steal|lose|win|begin|sing|teach|sell|think|hear|spend|build';
/** Verbs that take the participle after is/was (passive). */
const PASSIVI = 'say|build|write|steal|speak|sell|teach|find|give|take|choose|invite|repair|make|know|paint|discover|invent';
/** Base verbs that are safe after enjoy, avoid, look forward to… (they cannot be nouns). */
const VERBI_ING = 'swim|go|do|write|speak|meet|see|listen|sing|stay|take|get|live|watch|learn|eat|make|hear|find|buy|have|come|leave';
const FAMOSI = [
  'Dante', 'Shakespeare', 'Leonardo', 'Michelangelo', 'Raphael', 'Mozart', 'Beethoven', 'Verdi', 'Puccini', 'Manzoni',
  'Picasso', 'Fellini', 'Galileo', 'Marconi', 'Tolkien', 'Rowling', 'Dickens', 'Austen', 'Hemingway', 'Monet',
  'Caravaggio', 'Botticelli', 'Giotto', 'Vivaldi', 'Bach', 'Edison', 'Einstein', 'Newton', 'Boccaccio', 'Petrarca',
  ...MASCHILI.filter((n) => /^[A-Z][a-z]+$/.test(n)),
  ...FEMMINILI.filter((n) => /^[A-Z][a-z]+$/.test(n)),
];
const NOMI_PERSONE = 'man|woman|boy|girl|person|people|men|women|children|teacher|doctor|student|lady|guy|friend|friends|neighbou?r|neighbou?rs';

/** Two versions of words or forms that are both correct: the model sometimes "corrects" one into the other. */
const SINONIMI: [string, string][] = [
  ['cook', 'chef'], ['hello', 'hi'], ['film', 'movie'], ['films', 'movies'], ['holiday', 'vacation'], ['flat', 'apartment'],
  ['mum', 'mom'], ['colour', 'color'], ['favourite', 'favorite'], ['centre', 'center'], ['theatre', 'theater'],
  ['travelled', 'traveled'], ['big', 'large'], ['nice', 'kind'], ['very', 'really'], ['shop', 'store'], ['autumn', 'fall'],
];
export const sonoSinonimi = (o: string, c: string) =>
  SINONIMI.some(([x, y]) => (l(o) === x && l(c) === y) || (l(o) === y && l(c) === x));

const AGGETTIVI_ESSERE = ['hungry', 'thirsty', 'cold', 'hot', 'sleepy', 'afraid', 'right', 'wrong'];

// ── Tools ──

const alt = (parole: string[]) => parole.map((p) => p.replace(/ /g, '\\s+')).join('|');
/** Same initial capitalisation as the original. */
const comeOriginale = (originale: string, nuovo: string) =>
  /^[A-Z]/.test(originale) ? nuovo[0].toUpperCase() + nuovo.slice(1) : nuovo;
const soggettoBe = (s: string) => {
  const l = s.toLowerCase();
  return l === 'i' ? 'am' : ['you', 'we', 'they'].includes(l) ? 'are' : 'is';
};
const PERSONE_SINGOLARI =
  'mother|father|mum|mom|dad|sister|brother|son|daughter|wife|husband|grandmother|grandfather|uncle|aunt|cousin|friend|teacher|boss|boyfriend|girlfriend|dog|cat';
const PERSONE_UMANE = PERSONE_SINGOLARI.replace('|dog|cat', '');
const AUSILIARI = /\b(have|has|had|do|does|did|don't|doesn't|didn't|can|can't|could|will|won't|would|should|must|may|might|to|let|make|makes|made|help|helps|see|saw|watch|hear|heard|that)\s+$/i;

/** All occurrences of `re` (with the g flag), turned into errors by `f` (null = not an error). */
function cerca(testo: string, re: RegExp, f: (m: RegExpExecArray) => Trovato | null): Trovato[] {
  const fuori: Trovato[] = [];
  for (const m of testo.matchAll(re)) {
    const t = f(m as RegExpExecArray);
    if (t) fuori.push(t);
  }
  return fuori;
}

/** The text's sentences with their position. */
function frasi(testo: string): { frase: string; inizio: number }[] {
  return [...testo.matchAll(/[^.!?]+[.!?]*/g)].map((m) => ({ frase: m[0], inizio: m.index ?? 0 }));
}

const l = (s: string) => s.toLowerCase();

// ── Words for the C1 rules ──

/** Verbs after needs: "needs cut" → "needs cutting". */
const NEED_ING: Record<string, string> = Object.fromEntries(
  ['cut', 'clean', 'wash', 'fix', 'repair', 'paint', 'check', 'iron', 'tidy', 'water', 'replace'].flatMap((v) => [
    [v, formaIng(v)],
    [participio(v), formaIng(v)],
  ]),
);
/** Prepositions after which the verb takes -ing. */
const PREPOSIZIONI_ING =
  'in addition to|instead of|apart from|besides|despite|in spite of|before|after|without|thanks for|thank you for|interested in|good at|tired of|afraid of|capable of|insist on|insists on|insisted on|succeed in|how about|what about|think of|thinking of|thinking about';
/** Base verbs that are safe after a preposition (they cannot be nouns: no work, study, swim…). */
const VERBI_DOPO_PREP = 'go|do|write|speak|meet|see|sing|take|get|eat|make|hear|find|buy|have|come|say|tell|pay|lose|win|spend|learn|ask|wait';
/** Wrong negative prefixes (words that do not exist). */
const PREFISSI_SBAGLIATI: Record<string, string> = {
  unpossible: 'impossible', inpossible: 'impossible', unpolite: 'impolite', inpolite: 'impolite', unpatient: 'impatient',
  unperfect: 'imperfect', unmature: 'immature', unmoral: 'immoral', unlegal: 'illegal', inlegal: 'illegal',
  unlogical: 'illogical', unregular: 'irregular', inregular: 'irregular', unresponsible: 'irresponsible',
  unrelevant: 'irrelevant', unrational: 'irrational', unformal: 'informal', uncorrect: 'incorrect', uncomplete: 'incomplete',
  unexpensive: 'inexpensive', unhonest: 'dishonest', unagree: 'disagree', infair: 'unfair', inusual: 'unusual',
};
/** Adjectives used in place of the noun ("thank you for your kind" → kindness). */
const NOMI_DA_AGGETTIVI: Record<string, string> = {
  kind: 'kindness', happy: 'happiness', sad: 'sadness', honest: 'honesty', generous: 'generosity', polite: 'politeness', lonely: 'loneliness',
};

// ── The rules ──

export const REGOLE: Regola[] = [
  // ── C2 errors ──
  {
    id: 'mind-ing',
    schedaId: 'c2-diplomazia',
    spiegazione: 'Dopo would you mind serve la forma in -ing: Would you mind opening the window?',
    trova: (t) =>
      cerca(t, /\b(?:would|do|did|could) (?:you|he|she|they|I|we) mind (?:to )?(open|close|turn|help|wait|move|lend|give|pass|tell|call|send|take|bring|shut|switch|check|come|stop|keep|put)\b(?![-'’])/gi, (m) => {
        const fine = m.index + m[0].length;
        return { inizio: /\bmind to /i.test(m[0]) ? fine - m[1].length - 3 : fine - m[1].length, fine, corretto: formaIng(l(m[1])) };
      }),
    riconosci: (o, c, prima) => /\bmind\s*$/i.test(prima) && /^(to )?[a-z]+$/i.test(o) && l(c) === formaIng(l(o.replace(/^to /i, ''))) && l(o) !== l(c),
  },
  {
    id: 'neither-ausiliare',
    schedaId: 'c2-ellissi',
    spiegazione: 'Dopo neither (e so) si ripete lo stesso ausiliare della frase prima, prima del soggetto: I don\'t smoke, and neither does my brother.',
    trova: (t) =>
      frasi(t).flatMap(({ frase, inizio }) => {
        const m = /\b(don['’]t|doesn['’]t|didn['’]t|haven['’]t|hasn['’]t|can['’]t|won['’]t)\b[^.!?]*?\bneither (is|are|am|was|were|do|does|did|have|has|can|will|would) (he|she|it|I|you|we|they|my [a-z]+|his [a-z]+|her [a-z]+|the [a-z]+)\b/i.exec(frase);
        if (!m) return [];
        const sing = /^(he|she|it)$/i.test(m[3]) || (/ /.test(m[3]) && !/s$/i.test(m[3]));
        const attesa: Record<string, string> = {
          "don't": sing ? 'does' : 'do', "doesn't": sing ? 'does' : 'do', "didn't": 'did',
          "haven't": sing ? 'has' : 'have', "hasn't": sing ? 'has' : 'have', "can't": 'can', "won't": 'will',
        };
        const giusto = attesa[l(m[1]).replace('’', "'")];
        if (!giusto || l(m[2]) === giusto) return [];
        const pos = inizio + m.index + m[0].length - m[3].length - 1 - m[2].length;
        return [{ inizio: pos, fine: pos + m[2].length, corretto: giusto }];
      }),
    riconosci: (o, c, prima) =>
      /\bneither\s*$/i.test(prima) && /^(is|are|am|was|were|do|does|did|have|has|can|will|would)$/i.test(o) && /^(is|are|am|was|were|do|does|did|have|has|can|will|would)$/i.test(c) && l(o) !== l(c),
  },
  {
    id: 'afraid-that',
    schedaId: 'c2-diplomazia',
    spiegazione: "I'm afraid è seguito direttamente dalla frase, senza of: I'm afraid that it is not possible (o anche solo I'm afraid it is not possible).",
    trova: (t) =>
      cerca(t, /\bafraid (of) (that|this|it|there|we|you|they|I|he|she) (?=is\b|are\b|was\b|will\b|would\b|can\b|cannot\b|won['’]t\b|isn['’]t\b|can['’]t\b|am\b|have\b|has\b|do\b|did\b|could\b|should\b|must\b)/gi, (m) => {
        const inizio = m.index + m[0].indexOf(m[1]);
        const oggetto = l(m[2]);
        return { inizio, fine: inizio + m[1].length + 1 + m[2].length, corretto: oggetto === 'that' || oggetto === 'this' ? m[2] : `that ${m[2]}` };
      }),
    riconosci: (o, c, prima) => /\bafraid\s*$/i.test(prima) && /^of( (that|this|it|there|we|you|they|I|he|she))?$/i.test(o) && /^(that|this|it|there|we|you|they|I|he|she)( .+)?$/i.test(c) && l(o) !== l(c),
  },
  {
    id: 'enquiry',
    schedaId: 'c2-registro',
    spiegazione: 'Enquiry (o inquiry) è il nome, il verbo è enquire (o inquire): I am writing to enquire about the course.',
    trova: (t) => cerca(t, /\bto (enquiry|inquiry)\b/gi, (m) => ({ inizio: m.index + 3, fine: m.index + m[0].length, corretto: comeOriginale(m[1], m[1].replace(/y$/i, 'e')) })),
    riconosci: (o, c, prima) => /^(enquiry|inquiry)$/i.test(o) && /^(enquire|inquire)$/i.test(c) && /\bto\s*$/i.test(prima),
  },
  {
    id: 'the-more-most',
    schedaId: 'c2-comparativi',
    spiegazione: 'Più… più… si dice the more… the more…: The more you study, the more you learn (more, non most).',
    trova: (t) => cerca(t, /\b[Tt]he more [^.!?,]*, the (most)\b/g, (m) => ({ inizio: m.index + m[0].length - 4, fine: m.index + m[0].length, corretto: 'more' })),
    riconosci: (o, c, prima) => l(o) === 'most' && l(c) === 'more' && /\bthe\s*$/i.test(prima),
  },
  {
    id: 'no-matter-how-hardly',
    schedaId: 'c2-concessive',
    spiegazione: 'Hard è anche avverbio: si dice however hard (per quanto…), no matter how hard. Hardly vuol dire "a malapena".',
    trova: (t) => cerca(t, /\b(?:no matter how|however) (hardly)\b/gi, (m) => ({ inizio: m.index + m[0].length - 6, fine: m.index + m[0].length, corretto: 'hard' })),
    riconosci: (o, c, prima) => l(o) === 'hardly' && l(c) === 'hard' && /\b(how|however)\s*$/i.test(prima),
  },
  {
    id: 'no-use-ing',
    schedaId: 'c2-ing-fisse',
    spiegazione: "Dopo it's no use, it's no good e there's no point (in) il verbo va in -ing: It's no use complaining, There's no point waiting.",
    trova: (t) =>
      cerca(t, /\b(?:it['’]s|it is) no (?:use|good) (complain|argue|worry|wait|try|talk|cry|shout|go|ask|think|pretend|fight|hope|say|explain|blame|hurry)\b(?![-'’])|\bthere(?:['’]?s| is) no point (?:in )?(complain|argue|worry|wait|try|talk|cry|shout|go|ask|think|pretend|fight|hope|say|explain|blame|hurry)\b(?![-'’])/gi, (m) => {
        const verbo = m[1] ?? m[2];
        const inizio = m.index + m[0].length - verbo.length;
        return { inizio, fine: inizio + verbo.length, corretto: formaIng(l(verbo)) };
      }),
    riconosci: (o, c, prima) => /\b(no (use|good|point)|point in)\s*$/i.test(prima) && /^[a-z]+$/i.test(o) && l(c) === formaIng(l(o)) && l(o) !== l(c),
  },
  {
    id: 'composto-singolare',
    schedaId: 'c2-composti',
    spiegazione: "Nell'aggettivo composto il nome resta singolare: a three-hour flight, a five-year-old boy (senza -s).",
    trova: (t) => [
      ...cerca(t, /\b(?:a|an) (?:[a-z]+ )?(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|forty|fifty|hundred)-(hours|minutes|days|weeks|months|years|miles|kilometres|kilometers|pounds|euros|floors|storeys)\b(?!-)/gi, (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: m[1].slice(0, -1) };
      }),
      ...cerca(t, /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|forty|fifty)-(years)-old\b/gi, (m) => {
        const inizio = m.index + m[0].indexOf('years');
        return { inizio, fine: inizio + 5, corretto: 'year' };
      }),
    ],
    riconosci: (o, c) => /-\w+s(-old)?$/i.test(o) && l(c) === l(o).replace(/-(\w+?)s(?=(-old)?$)/, '-$1') && l(o) !== l(c),
  },
  {
    id: 'cant-hardly',
    schedaId: 'c2-intensificatori',
    spiegazione: 'Hardly, barely e scarcely hanno già senso negativo: niente secondo negativo. Si dice I can hardly see, non I can\'t hardly see.',
    trova: (t) =>
      cerca(t, /\b(can['’]t|couldn['’]t|cannot|don['’]t|didn['’]t|doesn['’]t|won['’]t) (?:hardly|barely|scarcely)\b/gi, (m) => {
        const mappa: Record<string, string> = { "can't": 'can', "couldn't": 'could', cannot: 'can', "don't": 'do', "didn't": 'did', "doesn't": 'does', "won't": 'will' };
        const giusto = mappa[l(m[1]).replace('’', "'")];
        return { inizio: m.index, fine: m.index + m[1].length, corretto: giusto };
      }),
    riconosci: (o, c, _prima, dopo) => /^(can['’]t|couldn['’]t|cannot|don['’]t|didn['’]t|doesn['’]t|won['’]t)$/i.test(o) && /^(can|could|do|did|does|will)$/i.test(c) && /^(hardly|barely|scarcely)$/i.test(dopo),
  },
  {
    id: 'glance-gaze',
    schedaId: 'c2-verbi-sfumati',
    spiegazione: "Glance è uno sguardo rapido: per guardare a lungo si usa gaze o stare (She gazed at the stars for hours).",
    trova: (t) =>
      cerca(t, /\b(glanced|glances|glance|glancing) at (?:[a-z]+ ){1,3}for (?:hours|ages|a long time|an hour|a long while)\b/gi, (m) => {
        const mappa: Record<string, string> = { glanced: 'gazed', glances: 'gazes', glance: 'gaze', glancing: 'gazing' };
        return { inizio: m.index, fine: m.index + m[1].length, corretto: mappa[l(m[1])] };
      }),
    riconosci: (o, c, _prima, dopo) => /^glanc(e|ed|es|ing)$/i.test(o) && /^(gaz|star)(e|ed|es|ing)$/i.test(c) && /^at$/i.test(dopo),
  },
  {
    id: 'affect-effect',
    schedaId: 'c2-confondibili',
    spiegazione: 'Affect è il verbo (influenzare), effect è il nome (effetto): The weather will affect the match, The medicine had a good effect.',
    trova: (t) => [
      ...cerca(t, /\b(?:a|an|no|any|the|big|great|good|bad|positive|negative|strong|huge|major|serious|real|lasting|immediate|little|some)(?: (?:good|bad|positive|negative|strong|big|great|huge|major|serious|real|lasting|immediate|harmful|beneficial|powerful|terrible|nice|small|noticeable))? (affects?)(?= (?:on|of)\b)/gi, (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: comeOriginale(m[1], l(m[1]).replace('affect', 'effect')) };
      }),
      ...cerca(t, /\b(?:will|would|can|could|may|might|does not|did not|doesn['’]t|didn['’]t) (effect)(?= (?:the|my|our|your|his|her|their|us|me|him|them|you|how|everyone)\b)/gi, (m) => {
        const inizio = m.index + m[0].length - 6;
        return { inizio, fine: inizio + 6, corretto: comeOriginale(m[1], 'affect') };
      }),
    ],
    riconosci: (o, c, prima, dopo) =>
      (/^affects?$/i.test(o) && /^effects?$/i.test(c) && /\b(a|an|no|any|the|good|bad|big|great|positive|negative|strong|huge|major|serious|real|lasting|little|some)\s*$/i.test(prima) && /^(on|of)$/i.test(dopo)) ||
      (l(o) === 'effect' && l(c) === 'affect' && /\b(will|would|can|could|may|might|not|didn['’]t|doesn['’]t)\s*$/i.test(prima)),
  },
  {
    id: 'rob-steal',
    schedaId: 'c2-confondibili',
    spiegazione: 'Si ruba una cosa (steal) e si deruba una persona o un luogo (rob): Someone stole my phone, He robbed a bank.',
    trova: (t) =>
      cerca(t, /\b(robbed|robs|robbing|rob) (?:my|his|her|our|their|your) (?:phone|bag|wallet|car|bike|bicycle|watch|purse|laptop|keys|money|passport|jewellery|jewelry|camera|ring|handbag)\b/gi, (m) => {
        const mappa: Record<string, string> = { robbed: 'stole', robs: 'steals', robbing: 'stealing', rob: 'steal' };
        return { inizio: m.index, fine: m.index + m[1].length, corretto: mappa[l(m[1])] };
      }),
    riconosci: (o, c, _prima, dopo) => /^rob(bed|s|bing)?$/i.test(o) && /^(stole|steals?|stealing)$/i.test(c) && /^(my|his|her|our|their|your|the|a|an)$/i.test(dopo),
  },
  {
    id: 'comply-with',
    schedaId: 'c2-verbi-formali',
    spiegazione: 'Questi verbi formali vogliono una preposizione fissa: comply with (rispettare), abide by (attenersi a).',
    trova: (t) => [
      ...cerca(t, /\b(?:comply|complies|complied|complying) (to|for|in|at|by) /gi, (m) => {
        const inizio = m.index + m[0].length - 1 - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: 'with' };
      }),
      ...cerca(t, /\b(?:comply|complies|complied|complying) (with) (?:to|for|in|of) /gi, (m) => ({ inizio: m.index + m[0].indexOf(m[1]), fine: m.index + m[0].length - 1, corretto: 'with' })),
      ...cerca(t, /\b(?:abide|abides|abided|abiding) (with|to|for|in) /gi, (m) => {
        const inizio = m.index + m[0].length - 1 - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: 'by' };
      }),
    ],
    riconosci: (o, c, prima) =>
      (/^(to|for|in|at|by)$/i.test(o) && l(c) === 'with' && /\bcompl(y|ies|ied|ying)\s*$/i.test(prima)) || (/^(to|for|in|of)\b/i.test(o) && /\bcompl(y|ies|ied|ying) with\s*$/i.test(prima)) || (/^(with|to|for|in)$/i.test(o) && l(c) === 'by' && /\babid(e|es|ed|ing)\s*$/i.test(prima)),
  },
  {
    id: 'rise-in',
    schedaId: 'c2-nominalizzazione',
    spiegazione: "Dopo rise, increase, fall, drop e decline si usa in: a rise in prices, an increase in unemployment.",
    trova: (t) =>
      cerca(t, /\b(?:a|an) (?:(?:sharp|steady|sudden|big|huge|slight|marked|significant|dramatic) )?(?:rise|increase|fall|drop|decline|decrease|reduction) (of|on|to) (?=prices|unemployment|crime|sales|temperatures|costs|rents|inflation|tax|taxes|fuel|petrol|pollution|salaries|wages|numbers)/gi, (m) => {
        const inizio = m.index + m[0].length - 1 - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: 'in' };
      }),
    riconosci: (o, c, prima) => /^(of|on|to)$/i.test(o) && l(c) === 'in' && /\b(rise|increase|fall|drop|decline|decrease|reduction)\s*$/i.test(prima),
  },
  {
    id: 'writing-to-enquire',
    schedaId: 'c2-lettera-formale',
    spiegazione: 'Per dire perché scrivi si usa to + verbo: I am writing to enquire about the course.',
    trova: (t) =>
      cerca(t, /\bwriting (for) (?=enquire\b|inquire\b|ask\b|complain\b|apply\b|request\b|inform\b|confirm\b|apologise\b|apologize\b|thank\b|book\b|cancel\b|invite\b)/gi, (m) => {
        const inizio = m.index + m[0].length - 1 - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: 'to' };
      }),
    riconosci: (o, c, prima) => l(o) === 'for' && l(c) === 'to' && /\bwriting\s*$/i.test(prima),
  },
  {
    id: 'however-congiunzione',
    schedaId: 'c2-argomentare',
    spiegazione: 'However non unisce due frasi con la virgola: serve but (The plan is expensive, but it is worth it) oppure un punto e virgola prima di however.',
    trova: (t) =>
      frasi(t).flatMap(({ frase, inizio }) => {
        const m = /[a-z], (however) (?:it|he|she|they|we|I|this|that|there|(?:the|a|my|his|her|our|their) [a-z]+) [a-z]+\b/.exec(frase);
        if (!m) return [];
        const dopo = frase.slice(m.index + m[0].length);
        if (/,/.test(dopo)) return [];
        const pos = inizio + m.index + m[0].indexOf('however');
        return [{ inizio: pos, fine: pos + 7, corretto: 'but' }];
      }),
    riconosci: (o, c) => l(o) === 'however' && l(c) === 'but',
  },
  {
    id: 'be-not-verbo',
    schedaId: 'c2-understatement',
    spiegazione: "Con i verbi come agree, know, understand il negativo si fa con do not, non con be: I do not agree, She does not know.",
    trova: (t) =>
      cerca(t, /\b(?:I( am|['’]m)|(?:you|we|they)( are|['’]re)|(?:he|she|it)( is|['’]s)) not (agree|know|think|want|understand|believe|remember|need|hate)\b/gi, (m) => {
        const be = m[1] ?? m[2] ?? m[3];
        const terza = m[3] !== undefined;
        const inizio = m.index + m[0].indexOf(be);
        return { inizio, fine: m.index + m[0].length, corretto: `${terza ? ' does' : ' do'} not ${m[4]}` };
      }),
    riconosci: (o, c, _prima, dopo) =>
      (/^(am|are|is)$/i.test(o) && /^(do|does)$/i.test(c) && l(dopo) === 'not') || (/^(am|are|is) not$/i.test(o) && /^(do|does) not$/i.test(c)),
  },
  {
    id: 'so-neither-accordo',
    schedaId: 'c2-ellissi',
    spiegazione: "Dopo so e neither l'ausiliare si accorda con il soggetto che segue: so do I, so does he, neither do they.",
    trova: (t) =>
      cerca(t, /\b(?:so|neither) (does (?:I|you|we|they)|do (?:he|she|it))\b/gi, (m) => {
        const [aus] = m[1].split(' ');
        const giusto = l(aus) === 'does' ? 'do' : 'does';
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + aus.length, corretto: giusto };
      }),
    riconosci: (o, c, prima) => /\b(so|neither)\s*$/i.test(prima) && ((l(o) === 'does' && l(c) === 'do') || (l(o) === 'do' && l(c) === 'does')),
  },
  {
    id: 'neither-inversione',
    schedaId: 'c2-ellissi',
    spiegazione: "Dopo neither (e so) l'ausiliare viene prima del soggetto: neither can I, so do they.",
    trova: (t) =>
      cerca(t, /\b(?:and|but|,|\.) ?neither (I|you|he|she|it|we|they) (can|could|will|would|do|does|did|have|has|am|is|are|was|were)\b(?! not\b)/gi, (m) => {
        const inizio = m.index + m[0].length - m[1].length - 1 - m[2].length;
        return { inizio, fine: m.index + m[0].length, corretto: `${m[2]} ${m[1]}` };
      }),
    riconosci: (o, c, prima) => /\bneither\s*$/i.test(prima) && o.split(' ').length === 2 && l(o.split(' ')[0]) === l(c.split(' ')[1] ?? '') && l(o.split(' ')[1]) === l(c.split(' ')[0]),
  },
  {
    id: 'no-point-to',
    schedaId: 'c2-ing-fisse',
    spiegazione: "Dopo no point si usa in + -ing (o direttamente -ing) e dopo it's no use si usa -ing: There is no point (in) waiting, It's no use crying.",
    trova: (t) =>
      cerca(t, /\b(?:there(?:['’]s| is)|it(?:['’]s| is)) no (point|use|good) (to) (complain|argue|worry|wait|try|talk|cry|shout|go|ask|think|pretend|fight|hope|say|explain|blame|hurry|stay|look|look|pay|stand|run)\b(?![-'’])/gi, (m) => {
        const inizio = m.index + m[0].length - m[3].length - 1 - m[2].length;
        const ing = formaIng(l(m[3]));
        return { inizio, fine: m.index + m[0].length, corretto: l(m[1]) === 'point' ? `in ${ing}` : ing };
      }),
    riconosci: (o, c, prima) => /\bno (point|use|good)\s*$/i.test(prima) && /^to [a-z]+$/i.test(o) && /^(in )?[a-z]+ing$/i.test(c),
  },
  {
    id: 'however-aggettivo',
    schedaId: 'c2-concessive',
    spiegazione: 'Dopo however e no matter how l\'ordine è aggettivo + soggetto + verbo: However hard the exam is, I will pass it.',
    trova: (t) =>
      cerca(t, /\b(?:however|no matter how) ([a-z]+) (is|are|was|were) (the [a-z]+|it|he|she|this|that|my [a-z]+|his [a-z]+|her [a-z]+|our [a-z]+|their [a-z]+)\b(?=[ ,;.!?])/gi, (m) => {
        if (/^(the|a|an|my|his|her|our|their)$/i.test(m[1])) return null;
        const inizio = m.index + m[0].indexOf(m[1]);
        return { inizio, fine: m.index + m[0].length, corretto: `${m[1]} ${m[3]} ${m[2]}` };
      }),
  },
  {
    id: 'barely-negativo',
    schedaId: 'c2-intensificatori',
    spiegazione: 'Barely, hardly e scarcely hanno già senso negativo: niente secondo negativo. Si dice He barely saw the sign, non barely didn\'t see.',
    trova: (t) =>
      cerca(t, /\b(?:hardly|barely|scarcely) (didn['’]t|don['’]t|doesn['’]t|couldn['’]t|can['’]t) ([a-z]+)\b/gi, (m) => {
        const neg = l(m[1]).replace('’', "'");
        const v = l(m[2]);
        let corretto: string | undefined;
        if (neg === "didn't") corretto = PASSATO[v] && !['is', 'am', 'are'].includes(v) ? PASSATO[v] : undefined;
        else if (neg === "don't") corretto = v;
        else if (neg === "doesn't") corretto = terzaPersona(v);
        else if (neg === "couldn't") corretto = `could ${v}`;
        else if (neg === "can't") corretto = `can ${v}`;
        if (!corretto || !VERBI.includes(v)) return null;
        const inizio = m.index + m[0].length - m[2].length - 1 - m[1].length;
        return { inizio, fine: m.index + m[0].length, corretto };
      }),
  },
  {
    id: 'rob-luoghi',
    schedaId: 'c2-confondibili',
    spiegazione: 'Si ruba una cosa (steal) e si deruba una persona o un luogo (rob): Someone stole my phone, Two men robbed the bank.',
    trova: (t) =>
      cerca(t, /\b(stole|steals|stealing|steal) (?:the|a|an|our|their) (?:local |main |small |big |old )?(?:bank|shop|store|supermarket|post office|museum|casino|pharmacy|petrol station|jeweller['’]?s|jewellery shop|restaurant)\b/gi, (m) => {
        const mappa: Record<string, string> = { stole: 'robbed', steals: 'robs', stealing: 'robbing', steal: 'rob' };
        return { inizio: m.index, fine: m.index + m[1].length, corretto: mappa[l(m[1])] };
      }),
    riconosci: (o, c, _prima, dopo) => /^(stole|steals?|stealing)$/i.test(o) && /^rob(bed|s|bing)?$/i.test(c) && /^(the|a|an|our|their)$/i.test(dopo),
  },
  {
    id: 'dwell-on',
    schedaId: 'c2-verbi-formali',
    spiegazione: 'Dwell vuole on: dwell on the past (rimuginare sul passato).',
    trova: (t) =>
      cerca(t, /\b(?:dwell|dwells|dwelt|dwelled|dwelling) (about|over|upon) /gi, (m) => {
        const inizio = m.index + m[0].length - 1 - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: 'on' };
      }),
    riconosci: (o, c, prima) => /^(about|over)$/i.test(o) && l(c) === 'on' && /\bdwel(l|ls|t|led|ling)\s*$/i.test(prima),
  },
  {
    id: 'yours-faithfully-sincerely',
    schedaId: 'c2-lettera-formale',
    spiegazione: 'Con Dear Sir or Madam si chiude con Yours faithfully; con un nome (Dear Mr Brown) si chiude con Yours sincerely.',
    trova: (t) => {
      const nome = /\bDear (?:Mr|Mrs|Ms|Miss|Dr|Professor)\.? [A-Z]/.test(t);
      const anonimo = /\bDear (?:Sir|Madam|Sir or Madam|Sir\/Madam|Sirs)\b/.test(t);
      if (nome === anonimo) return [];
      return cerca(t, nome ? /\bYours (faithfully)\b/gi : /\bYours (sincerely)\b/gi, (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: nome ? 'sincerely' : 'faithfully' };
      });
    },
    riconosci: (o, c, prima) => /\byours\s*$/i.test(prima) && ((l(o) === 'faithfully' && l(c) === 'sincerely') || (l(o) === 'sincerely' && l(c) === 'faithfully')),
  },
  {
    id: 'much-as',
    schedaId: 'c2-concessive',
    spiegazione: 'Nelle concessive con much e hard serve as: Much as I like her, I don\'t trust her (per quanto mi piaccia…).',
    trova: (t) =>
      cerca(t, /(?:^|[.!?,;]\s*)(Much|Hard|Little) (I|you|he|she|we|they) (like|admire|respect|love|enjoy|want|hate|dislike|appreciate|regret|try|tried|tries|work|worked|study|studied)\b/gi, (m) => {
        const inizio = m.index + m[0].indexOf(m[1]);
        return { inizio, fine: inizio + m[1].length + 1 + m[2].length, corretto: `${m[1]} as ${m[2]}` };
      }),
  },
  {
    id: 'the-more-the-more',
    schedaId: 'c2-comparativi',
    spiegazione: 'Più… più… si dice the more… the more…: la seconda parte vuole the anche lei (The more cars, the more pollution).',
    trova: (t) =>
      cerca(t, /\b[Tt]he (?:more|less|harder|longer|better) [^.!?,;]+, (more|less|harder|longer|better) /g, (m) => {
        const inizio = m.index + m[0].length - 1 - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: `the ${m[1]}` };
      }),
    riconosci: (o, c, prima) => /^(more|less|harder|longer|better)$/i.test(o) && l(c) === `the ${l(o)}` && /,\s*$/.test(prima + ','),
  },
  {
    id: 'historic-historical',
    schedaId: 'c2-confondibili',
    spiegazione: 'Historic è importante nella storia (a historic victory), historical riguarda il passato (a historical novel).',
    trova: (t) =>
      cerca(t, /\b(?:a|an) (historical) (?=victory|win|moment|triumph|achievement|breakthrough|occasion|agreement|day|decision)/gi, (m) => {
        return { inizio: m.index, fine: m.index + m[0].length - 1, corretto: comeOriginale(m[0], 'a historic') };
      }),
    riconosci: (o, c) => /^(an? )?historical$/i.test(o) && /^(an? )?historic$/i.test(c) && l(o) !== l(c),
  },
  {
    id: 'whose-whom',
    schedaId: 'c2-relative',
    spiegazione: 'Per dire "di cui" con un possessore si usa whose + nome: The man whose car was stolen called the police.',
    trova: (t) =>
      cerca(t, /\b(whom|who) (car|bike|dog|cat|mother|father|brother|sister|wife|husband|son|daughter|parents|name|wallet|passport|laptop|flat|apartment|garden|voice|eyes|hair|house|bag|friend|friends)\b(?<=whom \w+|who \w+(?= (?:was|were|is|are|has|had|got|broke|disappeared)\b))/gi, (m) => ({ inizio: m.index, fine: m.index + m[0].length, corretto: `whose ${m[2]}` })),
    riconosci: (o, c, _prima, dopo) => /^(whom|who)$/i.test(o) && l(c) === 'whose',
  },
  // ── C1 errors (before the others: they recognise more precise corrections, e.g. do → does after Rarely) ──
  {
    id: 'inversione-ausiliare',
    schedaId: 'c1-inversione',
    spiegazione: 'Dopo rarely, never, seldom, not only… l\'ausiliare va prima del soggetto e va d\'accordo con lui: Rarely does she complain, Never have we seen this.',
    trova: (t) =>
      frasi(t).flatMap(({ frase, inizio }) => {
        const m = /^(\s*(?:Rarely|Seldom|Never|Little|Hardly ever|Not only|Only then|Not once|Nowhere else) )(do|does) (he|she|it|I|you|we|they)\b/.exec(frase);
        if (!m) return [];
        const giusto = /^(he|she|it)$/i.test(m[3]) ? 'does' : 'do';
        if (l(m[2]) === giusto) return [];
        return [{ inizio: inizio + m[1].length, fine: inizio + m[1].length + m[2].length, corretto: giusto }];
      }),
    riconosci: (o, c, prima) =>
      // Only at the start of a sentence ("Rarely do she"): "She only have" stays a third-person error.
      /^\s*(rarely|seldom|never|little|not only|hardly ever|only then|not once)\s*$/i.test(prima) && /^(do|does|have|has)$/i.test(o) && /^(do|does|have|has)$/i.test(c) && l(o) !== l(c),
  },
  {
    id: 'frase-scissa-what',
    schedaId: 'c1-frasi-scisse',
    spiegazione: 'Nelle frasi con What… (quello che…) il verbo be va al singolare: What I need is a long holiday, What she wants is a new job.',
    trova: (t) =>
      frasi(t).flatMap(({ frase, inizio }) => {
        const m = /^(\s*What (?:I|you|we|they|he|she) (?:really )?(?:need|needs|needed|want|wants|wanted|like|likes|love|loves|hate|hates|mean|meant|miss|misses) )(are|were)(?= (?:a|an) )/i.exec(frase);
        if (!m) return [];
        return [{ inizio: inizio + m[1].length, fine: inizio + m[1].length + m[2].length, corretto: l(m[2]) === 'are' ? 'is' : 'was' }];
      }),
    riconosci: (o, c, prima) =>
      /^(are|were)$/i.test(o) && /^(is|was)$/i.test(c) && /\b(need|needs|needed|want|wants|wanted|like|likes|love|loves|hate|hates|mean|meant|miss|misses)\s*$/i.test(prima),
  },
  {
    id: 'enfasi-do',
    schedaId: 'c1-enfasi',
    spiegazione: 'Dopo do, does, did (anche quando servono a dare enfasi) il verbo resta nella forma base: She does speak French, I did tell you.',
    trova: (t) =>
      cerca(t, /\b(?:does|did|doesn['’]t|didn['’]t|does not|did not) ([a-z]+)\b(?![-'’])/gi, (m) => {
        const parola = l(m[1]);
        const base =
          VERBI.find((v) => v !== 'do' && terzaPersona(v) === parola) ??
          Object.keys(PASSATO).find((v) => !['is', 'am', 'are', 'do'].includes(v) && PASSATO[v] === parola && PASSATO[v] !== v && VERBI.includes(v));
        if (!base) return null;
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: base };
      }),
    riconosci: (o, c, prima) =>
      (/\b(do|does|did|doesn['’]t|didn['’]t)\s*$/i.test(prima) && VERBI.includes(l(c)) && (terzaPersona(l(c)) === l(o) || PASSATO[l(c)] === l(o))) ||
      // The model sometimes removes does instead of correcting the verb: "does speaks" → "speaks".
      (/^(does|did) [a-z]+$/i.test(o) && l(o).split(' ')[1] === l(c) && VERBI.some((v) => terzaPersona(v) === l(c) || PASSATO[v] === l(c))),
  },
  {
    id: 'would-rather',
    schedaId: 'c1-rather-prefer',
    spiegazione: 'Quando vuoi che sia un\'altra persona a fare qualcosa, dopo would rather il verbo va al past simple: I\'d rather you didn\'t smoke, I\'d rather he came tomorrow.',
    trova: (t) =>
      cerca(t, /\b(?:I|we|he|she|they)(?:['’]d| would) rather (?:you|he|she|they|we|I|[A-Z][a-z]+) (don['’]t|doesn['’]t|do not|does not|stay|come|go|tell|call|leave|wait|are|is|stays|comes|goes|tells|calls|leaves|waits)\b/g, (m) => {
        const verbo = m[1];
        const passato: Record<string, string> = {
          "don't": "didn't", 'don’t': 'didn’t', "doesn't": "didn't", 'doesn’t': 'didn’t', 'do not': 'did not', 'does not': 'did not',
          stay: 'stayed', come: 'came', go: 'went', tell: 'told', call: 'called', leave: 'left', wait: 'waited', are: 'were', is: 'were',
        };
        const giusto = passato[l(verbo)] ?? passato[l(verbo).replace(/s$/, '')] ?? passato[l(verbo).replace(/es$/, '')];
        if (!giusto) return null;
        const inizio = m.index + m[0].length - verbo.length;
        return { inizio, fine: inizio + verbo.length, corretto: giusto };
      }),
    riconosci: (o, c, prima) => {
      if (!/\brather\s+\w+\s*$/i.test(prima)) return false;
      const base = l(o).replace(/(es|s)$/, '');
      return (/^(don['’]t|doesn['’]t)$/i.test(o) && /^didn['’]t$/i.test(c)) || PASSATO[l(o)] === l(c) || PASSATO[base] === l(c) || (/^(is|are)$/i.test(o) && l(c) === 'were');
    },
  },
  {
    id: 'its-time',
    schedaId: 'c1-its-time-as-if',
    spiegazione: 'Dopo it\'s time + persona il verbo va al past simple, anche se si parla di adesso: It\'s time we went home, It\'s time you told her.',
    trova: (t) =>
      cerca(t, /\b(?:it['’]s|it is) (?:high |about )?time (?:we|you|they|I|he|she) (go|leave|start|stop|tell|call|do|get|have|make|take|buy|find|pay|think|learn|try|look)\b(?![-'’])/gi, (m) => {
        const verbo = l(m[1]);
        const passato: Record<string, string> = { leave: 'left', stop: 'stopped', think: 'thought', learn: 'learned', try: 'tried', look: 'looked' };
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: PASSATO[verbo] ?? passato[verbo] };
      }),
    riconosci: (o, c, prima) => /\btime\s+(I|you|we|they|he|she)\s*$/i.test(prima) && (PASSATO[l(o)] === l(c) || participio(l(o)) === l(c)) && l(o) !== l(c),
  },
  {
    id: 'as-if',
    schedaId: 'c1-its-time-as-if',
    spiegazione: '"Come se" si dice as if (o as though), non like if: He talks as if he knew everything.',
    trova: (t) =>
      cerca(t, /(?<!\b(?:would|['’]d|wouldn['’]t) )\b(like) if\b/gi, (m) => ({ inizio: m.index, fine: m.index + 4, corretto: comeOriginale(m[1], 'as') })),
    riconosci: (o, c, _prima, dopo) => (l(o) === 'like' && /^as$/i.test(c) && l(dopo) === 'if') || (l(o) === 'like if' && /^as (if|though)$/i.test(c)),
  },
  {
    id: 'inversione-had',
    schedaId: 'c1-condizionali-inversione',
    spiegazione: 'Had I known… vuol dire «se avessi saputo»: dopo had il verbo va al participio passato (Had I known, Had she called).',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(?:Had|had) (?:I|you|he|she|we|they) (?:not )?(${DOPO_HAVE}|call|finish)\\b(?![-'’])`, 'g'), (m) => {
        if (participio(l(m[1])) === l(m[1])) return null;
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: participio(l(m[1])) };
      }),
    riconosci: (o, c, prima) => /\bhad\s+(I|you|he|she|we|they|not)\s*$/i.test(prima) && participio(l(o)) === l(c) && l(o) !== l(c),
  },
  {
    id: 'likely',
    schedaId: 'c1-probabilita',
    spiegazione: 'Likely è un aggettivo: si dice be likely to (He is likely to be late) oppure will probably (He will probably be late).',
    trova: (t) =>
      cerca(t, /\b(I|you|we|they|he|she|it|[A-Z]?[a-z]+) (will) likely to\b/g, (m) => {
        const sogg = l(m[1]);
        const be = /^(i|you|we|they|he|she|it)$/.test(sogg) ? soggettoBe(sogg) : 'is';
        const inizio = m.index + m[1].length + 1;
        return { inizio, fine: inizio + 4, corretto: be };
      }),
    riconosci: (o, c, _prima, dopo) =>
      (l(o) === 'will' && /^(is|are|am)$/i.test(c) && l(dopo) === 'likely') || (/^(will|['’]ll) likely to$/i.test(o) && /^(is|are|am) likely to$/i.test(c)),
  },
  {
    id: 'futuro-nel-passato',
    schedaId: 'c1-futuro-nel-passato',
    spiegazione: 'Il futuro visto dal passato si fa con would: I knew he would be late (sapevo che sarebbe arrivato tardi), She said she would call.',
    trova: (t) =>
      cerca(t, /\b(?:I|you|we|they|he|she) (?:knew|thought|hoped|was sure|were sure|didn['’]t think|didn['’]t know) (?:that )?(?:I|you|we|they|he|she|it) (will|won['’]t)\b/gi, (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: l(m[1]) === 'will' ? 'would' : m[1].replace(/won/i, 'wouldn') };
      }),
    riconosci: (o, c, prima) =>
      /\b(knew|thought|said|hoped|promised|sure)\s+(I|you|we|they|he|she|it)\s*$/i.test(prima) && ((l(o) === 'will' && l(c) === 'would') || (/^won['’]t$/i.test(o) && /^wouldn['’]t$/i.test(c))),
  },
  {
    id: 'having-participio',
    schedaId: 'c1-participio',
    spiegazione: 'Having + participio passato vuol dire «dopo aver…»: Having finished the work, I went home.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(?:Having|having) (?:not )?(${DOPO_HAVE}|finish|call|complete)\\b(?![-'’])`, 'g'), (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: participio(l(m[1])) };
      }),
    riconosci: (o, c, prima) => /\bhaving(\s+not)?\s*$/i.test(prima) && participio(l(o)) === l(c) && l(o) !== l(c),
  },
  {
    id: 'not-ing',
    schedaId: 'c1-participio',
    spiegazione: 'In una frase con il verbo in -ing il negativo si fa con not, senza do: Not knowing the way, we got lost.',
    trova: (t) =>
      frasi(t).flatMap(({ frase, inizio }) => {
        const m = /^(\s*)(Don['’]t|Doesn['’]t|Didn['’]t) (?!(?:bring|sing|ring|swing|sting|cling|fling|sling|spring|string|wring)\b)[a-z]{2,}ing\b/.exec(frase);
        return m ? [{ inizio: inizio + m[1].length, fine: inizio + m[1].length + m[2].length, corretto: 'Not' }] : [];
      }),
    riconosci: (o, c, _prima, dopo) => /^(don['’]t|doesn['’]t|didn['’]t)$/i.test(o) && l(c) === 'not' && /ing$/i.test(dopo),
  },
  {
    id: 'need-ing',
    schedaId: 'c1-passivo-avanzato',
    spiegazione: 'Need + verbo in -ing ha un senso passivo: The grass needs cutting (l\'erba va tagliata), oppure needs to be cut.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(?:needs|needed) (${Object.keys(NEED_ING).join('|')})\\b(?=\\s*(?:[.!?,]|$|again\\b|now\\b|soon\\b|badly\\b|urgently\\b))`, 'gi'), (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: NEED_ING[l(m[1])] };
      }),
    riconosci: (o, c, prima) => /\bneed(s|ed)?\s*$/i.test(prima) && NEED_ING[l(o)] === l(c),
  },
  {
    id: 'heavy',
    schedaId: 'c1-collocazioni',
    spiegazione: 'Con rain, snow, traffic si dice heavy: heavy rain (pioggia forte), heavy traffic (traffico intenso), a heavy smoker.',
    trova: (t) =>
      cerca(t, /\b(?:(strong) (?:rain|rainfall|snow|snowfall|traffic|smoker)|(big) (?:rain|traffic))\b/gi, (m) => {
        const agg = m[1] ?? m[2];
        return { inizio: m.index, fine: m.index + agg.length, corretto: comeOriginale(agg, 'heavy') };
      }),
    riconosci: (o, c, _prima, dopo) => /^(strong|big)$/i.test(o) && l(c) === 'heavy' && /^(rain|rainfall|snow|snowfall|traffic|smoker)$/i.test(dopo),
  },
  {
    id: 'preposizione-ing',
    schedaId: 'c1-connettivi',
    spiegazione: 'Dopo una preposizione (in addition to, instead of, without, before, after…) il verbo va in -ing: In addition to being cheap, it is fast.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(?:${PREPOSIZIONI_ING}) (be|${VERBI_DOPO_PREP})\\b(?![-'’])`, 'gi'), (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: formaIng(l(m[1])) };
      }),
    // `prima` has at most two words: the last two of the preposition are checked (addition to, instead of).
    riconosci: (o, c, prima) =>
      new RegExp(`\\b(?:${PREPOSIZIONI_ING.split('|').map((p) => p.split(' ').slice(-2).join(' ')).join('|')})\\s*$`, 'i').test(prima) && l(c) === formaIng(l(o)),
  },
  {
    id: 'arm-and-leg',
    schedaId: 'c1-idiomi',
    spiegazione: 'I modi di dire non si cambiano: «costare un occhio della testa» si dice cost an arm and a leg.',
    trova: (t) =>
      cerca(t, /\ban arm and a (foot|hand|head)\b/gi, (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: 'leg' };
      }),
    riconosci: (o, c, prima) => /^(foot|hand|head)$/i.test(o) && l(c) === 'leg' && /\band an?\s*$/i.test(prima),
  },
  {
    id: 'phrasal-tre-parole',
    schedaId: 'c1-phrasal-tre-parole',
    spiegazione: 'Nei phrasal verb di tre parole la preposizione è fissa: come up with (farsi venire in mente), run out of (restare senza), put up with (sopportare).',
    trova: (t) => [
      ...cerca(t, /\b(?:come|comes|came|coming) up (for|to|of|on) (?:(?:a|an|the|some|another|this|that|my|his|her|our|their|any|no) )?(?:[a-z]+ )?(?:idea|ideas|solution|solutions|plan|plans|excuse|excuses|answer|answers|suggestion|suggestions|proposal|name)\b/gi, (m) => {
        const inizio = m.index + m[0].indexOf(` up ${m[1]} `) + 4;
        return { inizio, fine: inizio + m[1].length, corretto: 'with' };
      }),
      ...cerca(t, /\b(?:run|runs|ran|running) out (from|with) (?:(?:the|some|my|our|their) )?(?:milk|time|money|petrol|gas|bread|coffee|sugar|water|ideas|patience|food|space|paper|battery)\b/gi, (m) => {
        const inizio = m.index + m[0].indexOf(` out ${m[1]} `) + 5;
        return { inizio, fine: inizio + m[1].length, corretto: 'of' };
      }),
    ],
    riconosci: (o, c, prima) =>
      (/^(for|to|of|on)$/i.test(o) && l(c) === 'with' && /\b(come|comes|came|coming)\s+up\s*$/i.test(prima)) ||
      (/^(from|with)$/i.test(o) && l(c) === 'of' && /\b(run|runs|ran|running)\s+out\s*$/i.test(prima)),
  },
  {
    id: 'prefisso-negativo',
    schedaId: 'c1-formazione-parole',
    spiegazione: 'Il prefisso negativo cambia con la parola: davanti a p e m si usa im- (impossible, impatient), davanti a l il- (illegal), davanti a r ir- (irregular).',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(${Object.keys(PREFISSI_SBAGLIATI).join('|')})\\b`, 'gi'), (m) => ({
        inizio: m.index,
        fine: m.index + m[0].length,
        corretto: comeOriginale(m[0], PREFISSI_SBAGLIATI[l(m[0])]),
      })),
    riconosci: (o, c) => PREFISSI_SBAGLIATI[l(o)] === l(c),
  },
  {
    id: 'nome-da-aggettivo',
    schedaId: 'c1-formazione-parole',
    spiegazione: 'Dopo your, his, her… serve un nome, non un aggettivo: kind → kindness, happy → happiness, honest → honesty.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(?:for|of|thanks to) (?:your|his|her|their|our|my) (${Object.keys(NOMI_DA_AGGETTIVI).join('|')})(?=\\s*[.!?,]|\\s*$)`, 'gi'), (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: NOMI_DA_AGGETTIVI[l(m[1])] };
      }),
    riconosci: (o, c, prima) => NOMI_DA_AGGETTIVI[l(o)] === l(c) && /\b(your|his|her|their|our|my)\s*$/i.test(prima),
  },
  {
    id: 'eta',
    schedaId: 'a1-presentarsi',
    spiegazione: 'L\'età si dice con il verbo essere: I am 25 (years old), non "I have 25 years".',
    trova: (t) =>
      cerca(
        t,
        /\b(I|you|we|they|he|she|(?:my|your|his|her|our|their) [a-z]+) (have|has) (\d+|[a-z]+(?:-[a-z]+)?) years?(?: old)?\b(?!\s+(?:of|to|in|at|left|more|ago)\b)/gi,
        (m) => {
          const [tutto, sogg, , numero] = m;
          if (!/^\d+$/.test(numero) && !/^(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(-[a-z]+)?$/i.test(numero)) return null;
          return { inizio: m.index, fine: m.index + tutto.length, corretto: `${sogg} ${soggettoBe(sogg.split(' ').length > 1 ? 'he' : sogg)} ${numero} years old` };
        },
      ),
    riconosci: (o, c) => /\b(have|has)\b/i.test(o) && /\b(am|is|are)\b/i.test(c) && /\byears old\b|\d/.test(c),
  },
  {
    id: 'a-an',
    schedaId: 'a1-articoli',
    spiegazione: '"An" si usa davanti a un suono vocalico (an apple, an hour), "a" davanti a un suono consonantico (a car, a university).',
    trova: (t) => [
      ...cerca(t, /\b(a) ([aeiou][a-z]*)/gi, (m) => {
        const parola = l(m[2]);
        // Written with a vowel but pronounced with a consonant: a university, a one-way ticket.
        if (/^(uni|use|usu|ura|eu|one|once|ewe|ufo|utensil)/.test(parola)) return null;
        if (m[1] === 'A' && m.index > 0 && !/[.!?]\s*$/.test(t.slice(0, m.index))) return null; // "A" mid-sentence: an acronym
        return { inizio: m.index, fine: m.index + m[1].length, corretto: comeOriginale(m[1], 'an') };
      }),
      ...cerca(t, /\b(an) ([b-df-hj-np-tv-z][a-z]*)/gi, (m) => {
        if (/^(hour|honest|honou?r|heir)/.test(l(m[2]))) return null;
        return { inizio: m.index, fine: m.index + m[1].length, corretto: comeOriginale(m[1], 'a') };
      }),
    ],
    riconosci: (o, c) => {
      const [x, y] = [l(o).split(' '), l(c).split(' ')];
      return x.length === y.length && x.some((p, i) => (p === 'a' && y[i] === 'an') || (p === 'an' && y[i] === 'a')) && x.filter((p, i) => p !== y[i]).length === 1;
    },
  },
  {
    id: 'io-maiuscolo',
    spiegazione: 'Il pronome "I" (io) si scrive sempre con la maiuscola.',
    trova: (t) => cerca(t, /(?<![\p{L}.'’])i(?![\p{L}.])/gu, (m) => ({ inizio: m.index, fine: m.index + 1, corretto: 'I' })),
    riconosci: (o, c) => o === 'i' && c === 'I',
  },
  {
    id: 'nazionalita',
    schedaId: 'a1-nazionalita',
    spiegazione: 'In inglese nazionalità e lingue vogliono la maiuscola: Italian, English.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(${alt(NAZIONALITA)})\\b`, 'g'), (m) => ({ inizio: m.index, fine: m.index + m[0].length, corretto: m[0][0].toUpperCase() + m[0].slice(1) })),
    riconosci: (o, c) => NAZIONALITA.includes(o) && c === o[0].toUpperCase() + o.slice(1),
  },
  {
    id: 'giorni-mesi',
    spiegazione: 'In inglese giorni e mesi vogliono la maiuscola: Monday, January.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(${alt(GIORNI_MESI)})\\b`, 'g'), (m) => ({ inizio: m.index, fine: m.index + m[0].length, corretto: m[0][0].toUpperCase() + m[0].slice(1) })),
    riconosci: (o, c) => GIORNI_MESI.includes(o) && c === o[0].toUpperCase() + o.slice(1),
  },
  {
    id: 'passato',
    schedaId: 'a2-past-simple',
    spiegazione: 'Per un\'azione finita nel passato (yesterday, last week…) serve il past simple: go → went, see → saw, play → played.',
    trova: (t) =>
      frasi(t).flatMap(({ frase, inizio }) => {
        const segno = /\b(yesterday|last (night|week|month|year|summer|winter|spring|weekend|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|ago)\b/i.exec(frase);
        // "since yesterday", "since last week": it is a present perfect, correct.
        if (!segno || /\bsince\s+$/i.test(frase.slice(0, segno.index))) return [];
        // The past-time marker applies to the verbs that come after it ("Yesterday I go…") or, if it ends the sentence,
        // to the whole sentence ("I go to London last week."). "I am tired because yesterday…" stays correct.
        const allaFine = !frase.slice(segno.index + segno[0].length).replace(/[\s.!?]/g, '');
        return cerca(frase, new RegExp(`\\b(I|you|we|they|he|she) (${Object.keys(PASSATO).join('|')})(s|es)?\\b(?!['’])`, 'gi'), (m) => {
          if (AUSILIARI.test(frase.slice(0, m.index))) return null;
          if (!allaFine && m.index < segno.index) return null;
          const base = l(m[2]);
          if (m[3] && !VERBI.includes(base)) return null;
          if (['is', 'am', 'are'].includes(base) && m[3]) return null;
          const da = inizio + m.index + m[1].length + 1;
          return { inizio: da, fine: da + m[2].length + (m[3]?.length ?? 0), corretto: PASSATO[base] };
        });
      }),
    riconosci: (o, c, prima) => {
      // After have, be, wish, if… the change is not a past simple (would have told, it is said, I wish I had).
      if (NON_PASSATO_DOPO.test(prima)) return false;
      const base = l(o).replace(/(es|s)$/, '');
      return PASSATO[l(o)] === l(c) || (VERBI.includes(base) && PASSATO[base] === l(c));
    },
  },
  {
    id: 'terza-persona',
    schedaId: 'a2-present-simple',
    spiegazione: 'Al presente, con he, she, it (e con un nome singolare) il verbo prende la -s: she works, he goes, it has.',
    // Subject: he/she/it, or a singular relative or friend ("my sister have"; not "of my sister", "Marco and my sister").
    trova: (t) =>
      cerca(t, new RegExp(`(?<!\\b(?:of|and|or|with) )\\b(he|she|it|(?:my|your|his|her|our|their|the) (?:${PERSONE_SINGOLARI})) (${alt(VERBI)})\\b(?!['’])`, 'gi'), (m) => {
        if (AUSILIARI.test(t.slice(0, m.index))) return null;
        const inizio = m.index + m[1].length + 1;
        return { inizio, fine: inizio + m[2].length, corretto: terzaPersona(l(m[2])) };
      }),
    riconosci: (o, c) => VERBI.includes(l(o)) && l(c) === terzaPersona(l(o)),
  },
  {
    id: 'doesnt',
    schedaId: 'a2-present-simple',
    spiegazione: 'Con he, she, it (e con un nome singolare) la negazione è "doesn\'t", non "don\'t".',
    trova: (t) => cerca(t, /\b(he|she|it) (don['’]t|do not)\b/gi, (m) => {
      const inizio = m.index + m[1].length + 1;
      return { inizio, fine: inizio + m[2].length, corretto: m[2].startsWith('do not') ? 'does not' : "doesn't" };
    }),
    riconosci: (o, c) => /^don['’]t$/i.test(o) && /^doesn['’]t$/i.test(c) || (l(o) === 'do not' && l(c) === 'does not'),
  },
  {
    id: 'plurale-numero',
    schedaId: 'a1-plurale',
    spiegazione: 'Qui il nome va al plurale: two books, three brothers, many friends.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(${alt(NUMERI)}|[2-9]|\\d\\d+) (${alt(NOMI)})\\b(?![-'’])(?! old)`, 'gi'), (m) => {
        const inizio = m.index + m[1].length + 1;
        return { inizio, fine: inizio + m[2].length, corretto: plurale(l(m[2])) };
      }),
    riconosci: (o, c) => NOMI.includes(l(o)) && l(c) === plurale(l(o)) && !IRREGOLARI_PLURALE[l(o)],
  },
  {
    id: 'plurale-irregolare',
    schedaId: 'a1-plurale',
    spiegazione: 'Plurale irregolare: child → children, man → men, woman → women, person → people. People è già plurale.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(${Object.keys(PLURALI_SBAGLIATI).join('|')})\\b`, 'gi'), (m) => ({
        inizio: m.index,
        fine: m.index + m[0].length,
        corretto: comeOriginale(m[0], PLURALI_SBAGLIATI[l(m[0])]),
      })),
    riconosci: (o, c) => PLURALI_SBAGLIATI[l(o)] === l(c) || IRREGOLARI_PLURALE[l(o)] === l(c),
  },
  {
    id: 'plurale-are',
    schedaId: 'a1-to-be',
    spiegazione: 'Con un soggetto plurale il verbo è "are" (o "were"): people are, the keys are, they are.',
    trova: (t) => [
      ...cerca(t, /\b(people|children|men|women|they|we) (is|was)\b/gi, (m) => {
        const inizio = m.index + m[1].length + 1;
        return { inizio, fine: inizio + m[2].length, corretto: l(m[2]) === 'is' ? 'are' : 'were' };
      }),
      ...cerca(t, /\b(the|my|your|his|her|our|their|these|those) ([a-z]+[^su\s]s) is\b/gi, (m) => {
        if (/(ss|us|is|news|maths|physics|series)$/.test(l(m[2]))) return null;
        const inizio = m.index + m[0].length - 2;
        return { inizio, fine: inizio + 2, corretto: 'are' };
      }),
    ],
    riconosci: (o, c) => (l(o) === 'is' && l(c) === 'are') || (l(o) === 'was' && l(c) === 'were'),
  },
  {
    id: 'soggetto',
    schedaId: 'a1-to-be',
    spiegazione: 'In inglese il soggetto non si può sottintendere: "è molto bello" si dice "it is very nice".',
    trova: (t) => [
      ...frasi(t).flatMap(({ frase, inizio }) => {
        const m = /^(\s*)(Is) (?!it\b|he\b|she\b|this\b|that\b|there\b|your\b|my\b|his\b|her\b|our\b|their\b|the\b|a\b|an\b|you\b)/.exec(frase);
        if (!m || frase.trim().endsWith('?')) return [];
        const da = inizio + m[1].length;
        return [{ inizio: da, fine: da + 2, corretto: 'It is' }];
      }),
      ...cerca(t, /\b(?:No|Yes),\s+(is|was)\b/g, (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: `it ${m[1]}` };
      }),
      ...cerca(t, /(?<=\w[\s,]+)\b(because|if) is\b/gi, (m) => {
        const inizio = m.index + m[1].length + 1;
        return { inizio, fine: inizio + 2, corretto: 'it is' };
      }),
    ],
    riconosci: (o, c) => /^it (is|was)$/i.test(c) && /^(is|was)$/i.test(o),
  },
  {
    id: 'this-these',
    schedaId: 'a1-this-that',
    spiegazione: '"This" (questo) è singolare, "these" (questi) è plurale: this is my house, these are my books.',
    trova: (t) => [
      ...cerca(t, /\b(these) (is|was)\b/gi, (m) => ({ inizio: m.index, fine: m.index + 5, corretto: comeOriginale(m[1], 'this') })),
      ...cerca(t, /\b(this) ([a-z]+[^su\s]s) (are)\b/gi, (m) =>
        /(ss|us|is|news)$/.test(l(m[2])) ? null : { inizio: m.index, fine: m.index + 4, corretto: comeOriginale(m[1], 'these') },
      ),
    ],
    riconosci: (o, c) => ['this', 'these'].includes(l(o)) && ['this', 'these'].includes(l(c)) && l(o) !== l(c),
  },
  {
    id: 'his-her',
    schedaId: 'a1-possessivi',
    spiegazione: '"His" e "her" dipendono da chi possiede: his = di lui, her = di lei (Marco and his sister, Anna and her brother).',
    trova: (t) => [
      ...cerca(t, new RegExp(`\\b(?:${alt(MASCHILI)}) and (her) ${POSSEDUTI}\\b`, 'g'), (m) => {
        const inizio = m.index + m[0].lastIndexOf(' her ') + 1;
        return { inizio, fine: inizio + 3, corretto: 'his' };
      }),
      ...cerca(t, new RegExp(`\\b(?:${alt(FEMMINILI)}) and (his) ${POSSEDUTI}\\b`, 'g'), (m) => {
        const inizio = m.index + m[0].lastIndexOf(' his ') + 1;
        return { inizio, fine: inizio + 3, corretto: 'her' };
      }),
    ],
    riconosci: (o, c) => ['his', 'her'].includes(l(o)) && ['his', 'her'].includes(l(c)) && l(o) !== l(c),
  },
  {
    id: 'its',
    schedaId: 'a1-possessivi',
    spiegazione: '"Its" (senza apostrofo) è il possessivo di una cosa o di un animale; "it\'s" vuol dire "it is".',
    trova: (t) =>
      cerca(t, /\b(it['’]s) (name|colou?r|tail|eyes|head|food|owner|size|price|legs|ears|bed|house)\b/gi, (m) => ({
        inizio: m.index,
        fine: m.index + m[1].length,
        corretto: comeOriginale(m[1], 'its'),
      })),
    riconosci: (o, c) => /^it['’]s$/i.test(o) && /^its$/i.test(c),
  },
  {
    id: 'mestieri',
    schedaId: 'a1-articoli',
    spiegazione: 'Con i mestieri serve l\'articolo: I am a doctor, she is an engineer.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(am|is|are|I['’]m|he['’]s|she['’]s|you['’]re) (${alt(MESTIERI)})\\b`, 'gi'), (m) => {
        const inizio = m.index + m[1].length + 1;
        const art = /^[aeiou]/i.test(m[2]) ? 'an' : 'a';
        return { inizio, fine: inizio + m[2].length, corretto: `${art} ${m[2]}` };
      }),
    riconosci: (o, c) => MESTIERI.includes(l(o)) && new RegExp(`^an? ${l(o)}$`).test(l(c)),
  },
  {
    id: 'domanda',
    schedaId: 'a1-to-be-domande',
    spiegazione: 'Nelle domande il verbo essere va prima del soggetto: Where are you from? How old is she?',
    trova: (t) =>
      frasi(t).flatMap(({ frase, inizio }) => {
        if (!frase.trim().endsWith('?')) return [];
        const m = /^(\s*(?:Where|What|Who|How old|How)\s+)(you|they|we|he|she|it) (are|is)\b/i.exec(frase);
        if (!m) return [];
        const da = inizio + m[1].length;
        return [{ inizio: da, fine: da + m[2].length + 1 + m[3].length, corretto: `${l(m[3])} ${l(m[2])}` }];
      }),
    riconosci: (o, c) => {
      const [x, y] = [l(o).split(' '), l(c).split(' ')];
      return x.length === 2 && y.length === 2 && x[0] === y[1] && x[1] === y[0] && ['is', 'are', 'am'].includes(x[1]);
    },
  },
  {
    id: 'do-can',
    schedaId: 'a2-modali',
    spiegazione: 'Can fa la domanda da solo, senza do: Can you help me?',
    trova: (t) =>
      cerca(t, /\b(do|does) (you|I|we|they|he|she|it) can\b/gi, (m) => ({
        inizio: m.index,
        fine: m.index + m[0].length,
        corretto: comeOriginale(m[1], `can ${m[2]}`),
      })),
    riconosci: (o, c) => /^(do|does) \w+ can$/i.test(o) && /^can \w+$/i.test(c),
  },
  {
    id: 'agree',
    spiegazione: '"Essere d\'accordo" in inglese è un verbo: I agree, non "I am agree".',
    trova: (t) =>
      cerca(t, /\b(I am|I['’]m|we are|we['’]re|you are|you['’]re|they are|they['’]re|he is|he['’]s|she is|she['’]s) agree\b/gi, (m) => {
        const sogg = m[1].split(/[\s'’]/)[0];
        return { inizio: m.index, fine: m.index + m[0].length, corretto: `${sogg} ${/^(he|she)$/i.test(sogg) ? 'agrees' : 'agree'}` };
      }),
    riconosci: (o, c) => /\b(am|is|are)\b|['’](m|s|re)\b/i.test(o) && /\bagrees?$/i.test(c) && /\bagree$/i.test(o),
  },
  {
    id: 'avere-fame',
    schedaId: 'a1-to-be',
    spiegazione: '"Avere fame, sete, freddo, caldo, sonno, paura" in inglese si dice con essere: I am hungry, I am cold.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(I|you|we|they|he|she) (have|has) (${alt(AGGETTIVI_ESSERE)})\\b`, 'gi'), (m) => {
        const inizio = m.index + m[1].length + 1;
        return { inizio, fine: inizio + m[2].length, corretto: soggettoBe(m[1]) };
      }),
    riconosci: (o, c) => /^(have|has)$/i.test(o) && /^(am|is|are)$/i.test(c),
  },
  {
    id: 'passato-inventato',
    schedaId: 'a2-past-simple',
    spiegazione: 'È un verbo irregolare: il passato non si fa con -ed (go → went, swim → swam, buy → bought).',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(${Object.keys(PASSATI_INVENTATI).join('|')})\\b`, 'gi'), (m) => ({
        inizio: m.index,
        fine: m.index + m[0].length,
        corretto: comeOriginale(m[0], PASSATI_INVENTATI[l(m[0])]),
      })),
    riconosci: (o, c) => PASSATI_INVENTATI[l(o)] === l(c),
  },
  {
    id: 'modale-to',
    schedaId: 'a2-modali',
    spiegazione: 'Dopo can, must, should, will… il verbo va senza "to": I can come, I must work.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(${MODALI}) (to) [a-z]+`, 'gi'), (m) => {
        const inizio = m.index + m[1].length + 1;
        // "to " is removed (with the space after it): the correction is on the chunk "to come" → "come".
        const fine = m.index + m[0].length;
        return { inizio, fine, corretto: m[0].slice(m[1].length + 4) };
      }),
    riconosci: (o, c) => /^to \w+$/i.test(o) && l(o).slice(3) === l(c),
  },
  {
    id: 'modale-s',
    schedaId: 'a2-modali',
    spiegazione: 'Dopo can, must, should, will… il verbo resta base, senza -s: she can swim, he must go.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(${MODALI}) ([a-z]+?)(es|s)\\b`, 'gi'), (m) => {
        const base = l(m[2]) + (VERBI.includes(l(m[2])) ? '' : l(m[3]) === 'es' ? 'e' : '');
        const scelta = VERBI.includes(l(m[2])) ? l(m[2]) : VERBI.includes(base) ? base : null;
        if (!scelta) return null;
        const inizio = m.index + m[1].length + 1;
        return { inizio, fine: inizio + m[2].length + m[3].length, corretto: scelta };
      }),
    riconosci: (o, c, prima) => new RegExp(`\\b(${MODALI})\\s*$`, 'i').test(prima) && VERBI.includes(l(c)) && terzaPersona(l(c)) === l(o),
  },
  {
    id: 'giorni-on',
    schedaId: 'a2-preposizioni-tempo',
    spiegazione: 'Con i giorni si usa "on": on Monday, on Sunday morning.',
    trova: (t) =>
      cerca(t, /\b(in|at) (monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?\b/gi, (m) => ({
        inizio: m.index,
        fine: m.index + m[1].length,
        corretto: comeOriginale(m[1], 'on'),
      })),
    riconosci: (o, c, prima) => /^(in|at)$/i.test(o) && /^on$/i.test(c),
  },
  {
    id: 'andare-a',
    spiegazione: 'Con i verbi di movimento (go, come) si usa "to": go to the gym, go to school. Ma: go home.',
    trova: (t) =>
      cerca(t, /\b(go|goes|went|going|come|comes|came|coming) (at|in) (the|school|work|university|church|bed)\b/gi, (m) => {
        const inizio = m.index + m[1].length + 1;
        return { inizio, fine: inizio + m[2].length, corretto: 'to' };
      }),
    riconosci: (o, c, prima) => /^(at|in)$/i.test(o) && /^to$/i.test(c) && /\b(go|goes|went|going|come|comes|came|coming)\s*$/i.test(prima),
  },
  {
    id: 'eta-old',
    schedaId: 'a1-presentarsi',
    spiegazione: 'L\'età si dice "I am 35" oppure "I am 35 years old": "I am 35 years" da solo non si usa.',
    trova: (t) =>
      cerca(t, /\b(am|is|are|I['’]m|he['’]s|she['’]s) (\d+) (years)\b(?! old)/gi, (m) => {
        const inizio = m.index + m[0].length - 5;
        return { inizio, fine: inizio + 5, corretto: 'years old' };
      }),
    riconosci: (o, c) => /^years?$/i.test(o) && /^years? old$/i.test(c),
  },
  {
    id: 'sintomi',
    spiegazione: 'Con febbre, mal di testa e raffreddore si usa "a": I have a fever, I have a headache, I have a cold.',
    trova: (t) =>
      cerca(t, /\b(have|has|had) (the) (fever|headache|cold|cough|temperature|stomachache|toothache|backache|sore throat)\b/gi, (m) => {
        const inizio = m.index + m[1].length + 1;
        return { inizio, fine: inizio + 3, corretto: 'a' };
      }),
    riconosci: (o, c, prima) => /^the$/i.test(o) && /^a$/i.test(c) && /\b(have|has|had)\s*$/i.test(prima),
  },
  {
    id: 'comparativo',
    schedaId: 'a2-comparativi',
    spiegazione: 'Gli aggettivi corti fanno il comparativo con -er, senza more: easy → easier, big → bigger (good → better).',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(more) (${Object.keys(COMPARATIVI).join('|')})\\b`, 'gi'), (m) => ({
        inizio: m.index,
        fine: m.index + m[0].length,
        corretto: COMPARATIVI[l(m[2])],
      })),
    riconosci: (o, c) => {
      const m = /^more (\w+)$/i.exec(o);
      return !!m && COMPARATIVI[l(m[1])] === l(c);
    },
  },
  {
    id: 'since',
    schedaId: 'b1-since-for',
    spiegazione: 'Per una situazione che dura da un momento del passato fino a oggi si usa il present perfect: I have lived here since 2015.',
    trova: (t) =>
      cerca(t, /\b(I|you|we|they|he|she) (live|lives|work|works|study|studies|know|knows|am|is|are)\b(?=[^.!?]*\bsince (?:\d|last\b|yesterday\b|childhood\b|i was\b|we were\b|(?:january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b))/gi, (m) => {
        const base = l(m[2]).replace(/ies$/, 'y').replace(/s$/, '');
        const part: Record<string, string> = { live: 'lived', work: 'worked', study: 'studied', know: 'known', am: 'been', i: 'been', are: 'been' };
        const p = part[base] ?? (l(m[2]) === 'is' ? 'been' : undefined);
        if (!p) return null;
        const ha = /^(he|she)$/i.test(m[1]) ? 'has' : 'have';
        return { inizio: m.index, fine: m.index + m[0].length, corretto: `${m[1]} ${ha} ${p}` };
      }),
    riconosci: (o, c) => (/^(\w+ )?(live|work|study|know)s?$/i.test(o) && /\b(have|has) (lived|worked|studied|known)$/i.test(c)),
  },
  {
    id: 'very-much',
    spiegazione: '"Very much" va alla fine, dopo la cosa che ti piace: I like my city very much.',
    trova: (t) =>
      cerca(t, /\b(like|love|enjoy|likes|loves|enjoys) very much ((?:(?:my|the|your|his|her|our|their|this|that|these|those) )?(?!to\b)[a-z]+)/gi, (m) => ({
        inizio: m.index,
        fine: m.index + m[0].length,
        corretto: `${m[1]} ${m[2]} very much`,
      })),
    riconosci: (o, c) => /very much/i.test(o) && /very much$/i.test(c) && !/very much$/i.test(o),
  },
  {
    id: 'listen-to',
    spiegazione: 'Si dice "listen to": I listen to music, listen to me.',
    trova: (t) =>
      cerca(t, /\b(listen|listens|listened|listening) (music|the radio|songs|podcasts|me|him|her|us|them)\b/gi, (m) => ({
        inizio: m.index,
        fine: m.index + m[1].length,
        corretto: `${m[1]} to`,
      })),
    riconosci: (o, c) => /^listen(s|ed|ing)?$/i.test(o) && /^listen(s|ed|ing)? to$/i.test(c),
  },
  {
    id: 'articolo-possessivo',
    schedaId: 'a1-possessivi',
    spiegazione: 'Davanti al possessivo non si mette l\'articolo: my car, non "the my car".',
    trova: (t) =>
      cerca(t, /\b(the|a) (my|your|his|her|its|our|their)\b/gi, (m) => ({ inizio: m.index, fine: m.index + m[0].length, corretto: comeOriginale(m[1], l(m[2])) })),
    riconosci: (o, c) => /^(the|a) (my|your|his|her|its|our|their)$/i.test(o) && /^(my|your|his|her|its|our|their)$/i.test(c),
  },
  // ── B1 and B2 errors ──
  {
    id: 'participio-modale',
    schedaId: 'b2-modali-passato',
    spiegazione: 'Dopo would have, should have, could have, will have… il verbo va al participio passato: I would have told him, you should have called me.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(would|should|could|must|might|may|will|['’]ll|wouldn['’]t|shouldn['’]t|couldn['’]t|won['’]t) have (${DOPO_HAVE}|call|finish|be)\\b(?![-'’])`, 'gi'), (m) => {
        const inizio = m.index + m[0].length - m[2].length;
        return { inizio, fine: inizio + m[2].length, corretto: participio(l(m[2])) };
      }),
    riconosci: (o, c, prima) =>
      /\b(would|should|could|must|might|may|will|['’]ll|wouldn['’]t|shouldn['’]t|couldn['’]t|won['’]t)\s+have\s*$/i.test(prima) && participio(l(o)) === l(c) && l(o) !== l(c),
  },
  {
    id: 'participio',
    schedaId: 'b1-present-perfect',
    spiegazione: 'Dopo have, has, had il verbo va al participio passato: I have eaten, she has seen, the train had left.',
    trova: (t) => [
      ...cerca(t, new RegExp(`\\b${SOGG}(?: have| has| had|['’]ve)(?: (?:ever|never|just|already|not))? (${DOPO_HAVE})\\b(?![-'’])`, 'gi'), (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: participio(l(m[1])) };
      }),
      // The past in place of the participle: "I have went", "Have you ever ate…?"
      ...cerca(t, new RegExp(`\\b(?:${SOGG}(?: have| has| had|['’]ve)|(?:have|has|had) ${SOGG})(?: (?:ever|never|just|already|not))? (${PASSATI_NON_PARTICIPI.join('|')})\\b`, 'gi'), (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        const base = Object.keys(PASSATO).find((b) => PASSATO[b] === l(m[1]))!;
        return { inizio, fine: inizio + m[1].length, corretto: participio(base) };
      }),
    ],
    riconosci: (o, c, prima) => {
      if (!/\b(have|has|had|['’]ve|['’]d|ever|never|just|already)\s*$/i.test(prima) || l(o) === l(c)) return false;
      // "have tell" → "told", and also "have went" → "gone" (the past in place of the participle).
      const base = Object.keys(PASSATO).find((b) => PASSATO[b] === l(o)) ?? l(o);
      return participio(base) === l(c);
    },
  },
  {
    id: 'passivo',
    schedaId: 'b1-passivo',
    spiegazione: 'Al passivo (be + participio) il verbo va al participio passato: it is said, it was built, the bike was stolen.',
    trova: (t) => [
      ...cerca(t, new RegExp(`\\b(?:(?:it|this|that|he|she|they|which|who) (?:is|was|are|were|isn['’]t|wasn['’]t)|be|been|being) (${PASSIVI})\\b(?![-'’])`, 'gi'), (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: participio(l(m[1])) };
      }),
      // "The castle was build in 1500": with a noun subject only if in/by/on/at, a date or the end follows.
      ...cerca(t, /\b(?:the|a|this|that|my|his|her|our|their) [a-z]+ (?:was|were|is|are) (build|write|steal|paint|invent|discover|sell)\b(?=\s+(?:in|by|on|at|during|last|yesterday|\d)\b|\s*[.!?]|\s*$)/gi, (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: participio(l(m[1])) };
      }),
    ],
    riconosci: (o, c, prima) =>
      /\b(is|are|was|were|be|been|being|isn['’]t|aren['’]t|wasn['’]t|weren['’]t)\s*$/i.test(prima) && participio(l(o)) === l(c) && l(o) !== l(c),
  },
  {
    id: 'causativo',
    schedaId: 'b2-causativo',
    spiegazione: 'Quando un lavoro lo fa un\'altra persona per te: have + cosa + participio passato: I had my car repaired, she has her house painted.',
    trova: (t) =>
      cerca(t, /\b(?:have|has|had|having|get|gets|got|getting) (?:my|his|her|our|their|your|the) (?:car|bike|house|flat|roof|kitchen|computer|laptop|phone|watch|eyes|teeth|shoes|jacket|dress|suit|windows?) (repair|fix|paint|check|test|install|deliver)\b(?!\s+(?:shop|man|kit|costs?|bill)\b)/gi, (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: participio(l(m[1])) };
      }),
  },
  {
    id: 'passato-con-ago',
    schedaId: 'b1-present-perfect',
    spiegazione: 'Con ago, yesterday, last week… (un momento finito del passato) si usa il past simple, non il present perfect: I arrived two days ago.',
    trova: (t) =>
      frasi(t).flatMap(({ frase, inizio }) => {
        if (/\bsince\b/i.test(frase) || frase.trim().endsWith('?')) return [];
        return cerca(frase, new RegExp(`\\b(${SOGG})(['’]ve| have| has) ([a-z]+)\\b(?=([^.!?]*?)\\b(?:ago|yesterday|last (?:night|week|month|year|summer|winter|weekend|monday|tuesday|wednesday|thursday|friday|saturday|sunday))\\b)`, 'gi'), (m) => {
          // The time expression in the same simple clause (not after a comma, and, but…).
          if (/[,;]|\b(and|but|when|because|so|that)\b/i.test(m[4])) return null;
          const p = l(m[3]);
          const base = passatoDaParticipio(p);
          const passato = p === 'been' ? (/^(I|he|she)$/i.test(m[1]) ? 'was' : 'were') : base ? PASSATO[base] : p.endsWith('ed') ? p : undefined;
          if (!passato) return null;
          const da = inizio + m.index;
          return { inizio: da, fine: da + m[1].length + m[2].length + 1 + m[3].length, corretto: `${m[1]} ${passato}` };
        });
      }),
  },
  {
    id: 'since-for',
    schedaId: 'b1-since-for',
    spiegazione: 'Since si usa con un momento preciso (since 2015, since Monday); for con una durata (for an hour, for two years).',
    trova: (t) => [
      ...cerca(t, /\b(since) (?:an?|one|two|three|four|five|six|seven|eight|nine|ten|twenty|many|several|a few|\d+) (?:minutes?|hours?|days?|weeks?|months?|years?|ages)\b(?!\s+ago)/gi, (m) => ({
        inizio: m.index,
        fine: m.index + 5,
        corretto: comeOriginale(m[1], 'for'),
      })),
      ...cerca(t, /\b(?:have|has|['’]ve|haven['’]t|hasn['’]t) (?:lived|worked|known|studied|taught|stayed|played|had|been (?:here|there|in|at|married|friends|together))\b[^.!?,]*?\b(for) (?:19|20)\d\d\b/gi, (m) => {
        const inizio = m.index + m[0].length - 8;
        return { inizio, fine: inizio + 3, corretto: 'since' };
      }),
    ],
    riconosci: (o, c) => (l(o) === 'since' && l(c) === 'for') || (l(o) === 'for' && l(c) === 'since'),
  },
  {
    id: 'already-yet',
    schedaId: 'b1-just-already-yet',
    spiegazione: 'Nelle frasi negative e nelle domande si usa yet, alla fine: I haven\'t finished it yet. Already va nelle frasi affermative: I\'ve already finished.',
    trova: (t) =>
      frasi(t).flatMap(({ frase, inizio }) => {
        if (!/\b(haven['’]t|hasn['’]t|have not|has not)\b/i.test(frase) || frase.trim().endsWith('?')) return [];
        const m = /\b(already)(?=\s*[.!]?\s*$)/i.exec(frase);
        return m ? [{ inizio: inizio + m.index, fine: inizio + m.index + 7, corretto: 'yet' }] : [];
      }),
    riconosci: (o, c) => l(o) === 'already' && l(c) === 'yet',
  },
  {
    id: 'periodo-ipotetico',
    schedaId: 'b1-condizionali',
    spiegazione: 'Con if + presente, nell\'altra parte si usa will: If I see him, I will tell him. Con would, dopo if serve il passato: If I saw him, I would tell him.',
    trova: (t) =>
      frasi(t).flatMap(({ frase, inizio }) => {
        const m = new RegExp(`^(\\s*If ${SOGG} (?:am|is|are|have|has|see|sees|go|goes|know|knows|can|win|wins|find|finds|get|gets|need|needs|want|wants|come|comes|meet|meets|don['’]t|doesn['’]t)\\b[^,.!?]*,\\s*${SOGG} )(would)\\b(?!\\s+(?:like|love|prefer|recommend|suggest|advise|say|rather|be|appreciate)\\b)`, 'i').exec(frase);
        return m ? [{ inizio: inizio + m[1].length, fine: inizio + m[1].length + 5, corretto: 'will' }] : [];
      }),
    riconosci: (o, c, prima) => {
      if (!/\bif\s+\w+\s*$/i.test(prima)) return false;
      const base = l(o).replace(/(es|s)$/, '');
      return PASSATO[l(o)] === l(c) || PASSATO[base] === l(c) || (l(o) === 'can' && l(c) === 'could');
    },
  },
  {
    id: 'wish',
    schedaId: 'b2-wish',
    spiegazione: 'Dopo wish, per un desiderio sul presente, il verbo va al passato: I wish I had more time, I wish I could swim, I wish I were taller.',
    trova: (t) =>
      cerca(t, /\b(?:I|we) wish (?:I|we) (have|am|are|can|know|live|speak|don['’]t)\b/gi, (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        const passato: Record<string, string> = { have: 'had', am: 'were', are: 'were', can: 'could', know: 'knew', live: 'lived', speak: 'spoke', "don't": "didn't", 'don’t': 'didn’t' };
        return { inizio, fine: inizio + m[1].length, corretto: passato[l(m[1])] };
      }),
    riconosci: (o, c, prima) => {
      if (!/\bwish(es|ed)?\s+\w+\s*$/i.test(prima)) return false;
      const base = l(o).replace(/(es|s)$/, '');
      return PASSATO[l(o)] === l(c) || PASSATO[base] === l(c) || (l(o) === 'can' && l(c) === 'could') || (/^(am|is)$/i.test(o) && /^(was|were)$/i.test(c));
    },
  },
  {
    id: 'by',
    schedaId: 'b1-passivo',
    spiegazione: 'Al passivo, chi fa l\'azione si introduce con by: written by Dante, painted by Leonardo.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(?:written|painted|composed|directed|invented|discovered|designed|sung|built|founded) (from) (?:${FAMOSI.join('|')})\\b`, 'g'), (m) => {
        const inizio = m.index + m[0].indexOf(' from ') + 1;
        return { inizio, fine: inizio + 4, corretto: 'by' };
      }),
    riconosci: (o, c, prima) => /^(from|of)$/i.test(o) && l(c) === 'by' && /\b(written|painted|composed|directed|invented|discovered|designed|sung|built|founded|made|created)\s*$/i.test(prima),
  },
  {
    id: 'accuse-of',
    spiegazione: 'Si dice accuse someone of something: They accused him of lying (lo hanno accusato di mentire).',
    trova: (t) =>
      cerca(t, /\baccus(?:e|es|ed|ing) (?:me|you|him|her|us|them|[A-Z][a-z]+|(?:the|my|his|her|our|their) [a-z]+) (for) [a-z]+ing\b/g, (m) => {
        const inizio = m.index + m[0].lastIndexOf(' for ') + 1;
        return { inizio, fine: inizio + 3, corretto: 'of' };
      }),
    riconosci: (o, c, prima) => l(o) === 'for' && l(c) === 'of' && /\baccus\w*\s+\w+\s*$/i.test(prima),
  },
  {
    id: 'used-to',
    schedaId: 'b2-used-to',
    spiegazione: 'Per un\'abitudine del passato si usa used to + verbo: I used to play tennis. Per un\'abitudine di oggi si usa usually: I usually play tennis.',
    trova: (t) =>
      cerca(t, new RegExp(`(?<!\\b(?:did|didn['’]t|do|don['’]t|does|doesn['’]t) )\\b(?:I|you|we|they) (use) to (?:${alt(VERBI)})\\b(?![-'’])`, 'gi'), (m) => {
        const inizio = m.index + m[0].indexOf(' use ') + 1;
        return { inizio, fine: inizio + 3, corretto: 'used' };
      }),
    riconosci: (o, c, prima, dopo) => l(o) === 'use' && l(c) === 'used' && l(dopo) === 'to' && !/\b(did|didn['’]t)\s+\w+\s*$/i.test(prima),
  },
  {
    id: 'be-used-to',
    schedaId: 'b2-used-to',
    spiegazione: 'Be used to e get used to (essere abituato, abituarsi) vogliono il verbo in -ing: I\'m not used to getting up early.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(?:I['’]m|I am|you['’]re|you are|we['’]re|we are|they['’]re|they are|he['’]s|he is|she['’]s|she is|get|gets|got|getting)(?: not)? used to (${alt(VERBI)})\\b(?![-'’])`, 'gi'), (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: formaIng(l(m[1])) };
      }),
    riconosci: (o, c, prima) => /\bused to\s*$/i.test(prima) && l(c) === formaIng(l(o)),
  },
  {
    id: 'look-forward',
    schedaId: 'b1-gerundio-infinito',
    spiegazione: 'Dopo look forward to il verbo va in -ing (qui to è una preposizione): I\'m looking forward to seeing you.',
    trova: (t) =>
      cerca(t, new RegExp(`\\blook(?:ing|s|ed)? forward to (${VERBI_ING})\\b(?![-'’])`, 'gi'), (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: formaIng(l(m[1])) };
      }),
    riconosci: (o, c, prima) => /\bforward to\s*$/i.test(prima) && l(c) === formaIng(l(o)),
  },
  {
    id: 'enjoy-ing',
    schedaId: 'b1-gerundio-infinito',
    spiegazione: 'Dopo enjoy, avoid, finish, mind il verbo va in -ing: I enjoy swimming, she avoided answering.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(?:enjoy|enjoys|enjoyed|enjoying|avoid|avoids|avoided|avoiding|mind) (${VERBI_ING})\\b(?![-'’])`, 'gi'), (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: formaIng(l(m[1])) };
      }),
    riconosci: (o, c, prima) => /\b(enjoy|avoid|finish|mind)(s|es|ed|ing)?\s*$/i.test(prima) && l(c) === formaIng(l(o)),
  },
  {
    id: 'say-tell',
    schedaId: 'b1-discorso-indiretto',
    spiegazione: 'Tell vuole subito la persona (she told me that…); say no: si dice she said that… oppure she said to me.',
    trova: (t) =>
      cerca(t, /\b(said|says) (?:me|him|us)\b(?! to\b)/gi, (m) => ({
        inizio: m.index,
        fine: m.index + m[1].length,
        corretto: comeOriginale(m[1], l(m[1]) === 'said' ? 'told' : 'tells'),
      })),
    riconosci: (o, c, prima) =>
      (/^(said|says|say)$/i.test(o) && /^(told|tells|tell)$/i.test(c)) || (/^(me|him|her|us|them)$/i.test(o) && l(c) === `to ${l(o)}` && /\b(said|says|say)\s*$/i.test(prima)),
  },
  {
    id: 'make-mistake',
    schedaId: 'b1-make-do',
    spiegazione: 'Fare un errore si dice make a mistake (anche make a decision); do si usa per compiti e attività: do homework, do the shopping.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b${SOGG} (do|does|did)(?: a| an| some| many| lots of| a lot of| the same| no)?(?: big| huge| silly| stupid| terrible| small| few| serious)? (?:mistakes?|decisions?)\\b`, 'gi'), (m) => {
        const inizio = m.index + m[0].indexOf(` ${m[1]} `) + 1;
        const fare: Record<string, string> = { do: 'make', does: 'makes', did: 'made' };
        return { inizio, fine: inizio + m[1].length, corretto: fare[l(m[1])] };
      }),
    riconosci: (o, c, _prima, dopo) =>
      /^(do|does|did|doing|done)$/i.test(o) && /^(make|makes|made|making)$/i.test(c) && /^(a|an|the|my|many|some|mistakes?|decisions?|big|silly|lots)$/i.test(dopo),
  },
  {
    id: 'modale-con-s',
    schedaId: 'a2-modali',
    spiegazione: 'Can, must, should, might… non prendono mai la -s, neanche con he, she, it: she should see a doctor, it might rain.',
    trova: (t) => cerca(t, /\b(might|should|could|would)s\b/gi, (m) => ({ inizio: m.index, fine: m.index + m[0].length, corretto: m[0].slice(0, -1) })),
    riconosci: (o, c) => /^(can|could|must|should|might|may|will|would)$/i.test(c) && l(o) === `${l(c)}s`,
  },
  {
    id: 'asleep',
    schedaId: 'b1-past-continuous',
    spiegazione: 'Sleep è un verbo: si dice I was asleep (ero addormentato) oppure I was sleeping (stavo dormendo).',
    trova: (t) =>
      cerca(t, new RegExp(`\\b${SOGG}(?: was| were| am| are| is|['’]m|['’]re|['’]s) (sleep)\\b`, 'gi'), (m) => {
        const inizio = m.index + m[0].length - 5;
        return { inizio, fine: inizio + 5, corretto: 'asleep' };
      }),
    riconosci: (o, c) => l(o) === 'sleep' && /^(asleep|sleeping)$/i.test(c),
  },
  {
    id: 'while-during',
    schedaId: 'b1-past-continuous',
    spiegazione: 'While è seguito da una frase con il verbo (while I was watching the film); davanti a un nome si usa during: during the film.',
    trova: (t) =>
      // The whole chunk ("while the film" → "during the film"), so it does not add up with another correction at the same spot.
      cerca(t, /\b(while) ((?:the|my|his|her|our|their|a|an) [a-z]+)(?=\s*[.!?]|\s*$)/gi, (m) => ({ inizio: m.index, fine: m.index + m[0].length, corretto: `${comeOriginale(m[1], 'during')} ${m[2]}` })),
    riconosci: (o, c) => /^while\b/i.test(o) && /^during\b/i.test(c),
  },
  {
    id: 'who-persone',
    schedaId: 'b1-relative',
    spiegazione: 'Per le persone si usa who (the man who lives here); which si usa per le cose (the book which I read).',
    trova: (t) =>
      // "the man which", and also "my brother which" (It was my brother which broke the window).
      cerca(t, new RegExp(`\\b(?:(?:the|a|an|this|that) (?:${NOMI_PERSONE})|(?:my|your|his|her|our|their) (?:${PERSONE_UMANE})) (which)\\b`, 'gi'), (m) => {
        const inizio = m.index + m[0].length - 5;
        return { inizio, fine: inizio + 5, corretto: 'who' };
      }),
    riconosci: (o, c, prima) => l(o) === 'which' && /^(who|that)$/i.test(c) && new RegExp(`\\b(${NOMI_PERSONE}|${PERSONE_UMANE})\\s*$`, 'i').test(prima),
  },
  {
    id: 'whose',
    schedaId: 'b1-relative',
    spiegazione: 'Whose vuol dire «il cui, la cui»: that\'s the woman whose car was stolen.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(?:the|a) (?:${NOMI_PERSONE}|family) (who) (?:car|house|son|daughter|wife|husband|dog|cat|name|bag|phone|wallet|mother|father|children|parents|brother|sister|job|bike)\\b`, 'gi'), (m) => {
        const inizio = m.index + m[0].lastIndexOf(' who ') + 1;
        return { inizio, fine: inizio + 3, corretto: 'whose' };
      }),
    riconosci: (o, c) => l(o) === 'who' && l(c) === 'whose',
  },
  {
    id: 'relativa-virgole',
    schedaId: 'b2-relative-non-definenti',
    spiegazione: 'Tra due virgole (un\'informazione in più) non si usa that: si usa who per le persone e which per le cose. My father, who is a doctor, works in Rome.',
    trova: (t) =>
      cerca(t, new RegExp(`\\b(?:(?:my|his|her|our|their|your) (?:${PERSONE_SINGOLARI}|parents|grandparents|friends|neighbou?rs)|${[...MASCHILI, ...FEMMINILI].filter((n) => /^[A-Z][a-z]+$/.test(n)).join('|')}), (that)\\b(?!['’])`, 'gi'), (m) => {
        const inizio = m.index + m[0].length - 4;
        return { inizio, fine: inizio + 4, corretto: 'who' };
      }),
    riconosci: (o, c, prima) => l(o) === 'that' && /^(who|which)$/i.test(c) && /,\s*$/.test(prima),
  },
  {
    id: 'unless',
    schedaId: 'b2-unless-in-case',
    spiegazione: 'Unless vuol dire «a meno che» (I\'ll come unless it rains). Per dire «altrimenti» si usa otherwise o or: Hurry up, otherwise we\'ll miss the bus.',
    trova: (t) =>
      frasi(t).flatMap(({ frase, inizio }) => {
        const m = new RegExp(`^(\\s*(?:Hurry|Be quick|Be careful|Take|Bring|Leave|Go|Run|Call|Wear|Study|Walk|Drive|Eat|Don['’]t)\\b[^.!?]*?,\\s*)(unless) (?:I|you|we|they|he|she|it)(?:['’]ll| will)\\b`, 'i').exec(frase);
        return m ? [{ inizio: inizio + m[1].length, fine: inizio + m[1].length + 6, corretto: 'otherwise' }] : [];
      }),
    riconosci: (o, c) => l(o) === 'unless' && /^(otherwise|or)$/i.test(c),
  },
  {
    id: 'despite',
    schedaId: 'b2-despite',
    spiegazione: 'Although è seguito da una frase con il verbo (although it was raining); davanti a un nome si usa despite: despite the rain.',
    trova: (t) =>
      cerca(t, /\b(although|though|even though) ((?:the|my|his|her|their|our|your|all the) (?:(?:bad|heavy|terrible|awful|cold|hot|long|high|strong|big|small|great) )?([a-z]+)),/gi, (m) => {
        if (/ed$/.test(l(m[3])) || /^(is|was|are|were|has|had|did|does|do|can|will|would)$/.test(l(m[3]))) return null;
        // The whole chunk ("Although the rain" → "Despite the rain").
        return { inizio: m.index, fine: m.index + m[1].length + 1 + m[2].length, corretto: `${comeOriginale(m[1], 'despite')} ${m[2]}` };
      }),
    riconosci: (o, c) => /^(although|though|even though)\b/i.test(o) && /^(despite|in spite of)\b/i.test(c),
  },
  {
    id: 'such',
    schedaId: 'b2-so-such',
    spiegazione: 'Davanti a un nome si usa such (a): such a good film; so va da solo con l\'aggettivo: the film was so good.',
    trova: (t) =>
      cerca(t, /(?:\b(?:is|was|are|were|be|been)|['’](?:s|re)) (so (a|an) ([a-z]+))\b/gi, (m) => {
        const inizio = m.index + m[0].length - m[1].length;
        return { inizio, fine: inizio + m[1].length, corretto: `such ${m[2]} ${m[3]}` };
      }),
    riconosci: (o, c) => (l(o) === 'so' && l(c) === 'such') || (l(o) === 'so a' && l(c) === 'such a') || (l(o) === 'so an' && l(c) === 'such an'),
  },
  {
    id: 'question-tag',
    schedaId: 'b2-question-tags',
    spiegazione: 'Nella domandina finale (question tag) il verbo va d\'accordo con il soggetto: You\'re Italian, aren\'t you? She\'s Italian, isn\'t she?',
    trova: (t) => {
      const giusto: Record<string, string> = { "isn't": "aren't", "wasn't": "weren't", "aren't": "isn't", "weren't": "wasn't", "doesn't": "don't", "don't": "doesn't" };
      return cerca(t, /,\s*((isn|wasn|doesn)['’]t (?:you|we|they)|(aren|weren)['’]t (?:he|she|it)|(don)['’]t (?:he|she|it))\?/gi, (m) => {
        const verbo = m[1].split(' ')[0];
        const inizio = m.index + m[0].indexOf(verbo);
        const nuovo = giusto[l(verbo).replace('’', "'")];
        return { inizio, fine: inizio + verbo.length, corretto: verbo.includes('’') ? nuovo.replace("'", '’') : nuovo };
      });
    },
    riconosci: (o, c, _prima, dopo) =>
      /^(you|we|they|he|she|it|I)$/i.test(dopo) && [['isn', 'aren'], ['wasn', 'weren'], ['doesn', 'don']].some(([a, b]) => {
        const [x, y] = [l(o).replace(/['’]t$/, ''), l(c).replace(/['’]t$/, '')];
        return (x === a && y === b) || (x === b && y === a);
      }),
  },
  {
    id: 'wonder-if',
    schedaId: 'b2-domande-indirette',
    spiegazione: 'Dopo wonder (e nelle domande indirette con sì o no) si usa if o whether: I wonder if she\'s coming.',
    trova: (t) => cerca(t, /\bwonder(?:s|ed|ing)? (that)\b/gi, (m) => ({ inizio: m.index + m[0].length - 4, fine: m.index + m[0].length, corretto: 'if' })),
    riconosci: (o, c, prima) => l(o) === 'that' && /^(if|whether)$/i.test(c) && /\bwonder\w*\s*$/i.test(prima),
  },
  {
    id: 'futuro-continuo',
    schedaId: 'b2-futuro-continuo-perfetto',
    spiegazione: 'Dopo be (will be, I\'ll be…), per un\'azione in corso il verbo va in -ing: This time tomorrow I\'ll be lying on the beach.',
    riconosci: (o, c, prima) => /\b(will|['’]ll|won['’]t)\s+be\s*$/i.test(prima) && l(c) === formaIng(l(o)),
  },
  {
    id: 'past-perfect',
    schedaId: 'b1-past-perfect',
    spiegazione: 'Per un\'azione successa prima di un\'altra nel passato si usa il past perfect, had + participio: When we arrived, the train had left.',
    riconosci: (o, c, prima, dopo) =>
      /^(has|have)$/i.test(o) && l(c) === 'had' && !/\b(wish\w*|if)\s+\w+\s*$/i.test(prima) && (/ed$/i.test(dopo) || Object.values(PARTICIPI).includes(l(dopo))),
  },
  {
    id: 'genitivo',
    spiegazione: 'Per dire "di qualcuno" si usa \'s: my father\'s name (il nome di mio padre), Anna\'s car.',
    riconosci: (o, c) => /^[a-z]+$/i.test(o) && l(c) === `${l(o)}'s`,
  },
  {
    id: 'ing',
    spiegazione: 'Qui il verbo va nella forma in -ing: si usa così quando il verbo fa da nome, come in "My hobbies are reading and swimming" o "I like reading".',
    riconosci: (o, c) => {
      const v = l(o);
      const ing = v.endsWith('e') && !v.endsWith('ee') ? `${v.slice(0, -1)}ing` : /^(swim|run|sit|get|stop|shop|put)$/.test(v) ? `${v}${v.slice(-1)}ing` : `${v}ing`;
      return l(c) === ing || l(c).startsWith(`${ing} `);
    },
  },
];

/** All the errors found by the rules in the text, with no overlapping duplicates (the first one wins). */
export function erroriDalleRegole(testo: string): (Trovato & { regola: Regola })[] {
  const tutti = REGOLE.flatMap((regola) => (regola.trova?.(testo) ?? []).map((t) => ({ ...t, regola })));
  tutti.sort((a, b) => a.inizio - b.inizio || b.fine - a.fine);
  const fuori: typeof tutti = [];
  for (const t of tutti) {
    if (fuori.some((x) => t.inizio < x.fine && x.inizio < t.fine)) continue;
    // A correction that changes nothing (e.g. "it is" already written) is not an error.
    if (testo.slice(t.inizio, t.fine) === t.corretto) continue;
    fuori.push(t);
  }
  return fuori;
}

/** The rule that explains a correction (changed words `o` → `c`), if there is one. */
export function regolaPer(o: string, c: string, prima = '', dopo = ''): Regola | undefined {
  return REGOLE.find((r) => r.riconosci?.(o.trim(), c.trim(), prima, dopo));
}
