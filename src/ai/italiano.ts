// Check of the Italian written by the model in the generated exercises (the sentence translations).
// The small model often gets Italian wrong ("Questo penna", "Quelli libri", "nel ospedale"):
// back-translation checks the meaning, not the grammar. Here, simple and safe rules:
//   - agreement between article/demonstrative/possessive/number and the following word (gender and number);
//   - forms before a vowel or "impure s" (il uomo, nel ospedale, il studente, una ora…);
//   - constructions that do not exist (ci è, quelli libri, quel sono);
//   - possessive with the article before family nouns (il mio fratello);
//   - calques from English (sono cinque for age, è freddo for people, sono da Francia);
//   - Italian words never seen in the content, not even in another form (catches made-up words,
//     English words or mistakes like "libbra" for libro: better to lose a few good sentences).
// Gender and number of words: from the course's Italian sentences (article + word) and from the ending
// (-o masculine, -a feminine, -i plural) for vocabulary words. When in doubt nothing is flagged.

import { testiItaliani } from '../content/frasi';
import { SCHEDE } from '../content/index';
import { NOMI_COMUNI, PAROLE_ITALIANE_COMUNI } from './vocabolarioItaliano';

/** Gender and number: ms = masculine singular, fs, mp, fp. */
type Forma = 'ms' | 'fs' | 'mp' | 'fp';
const TUTTE: Forma[] = ['ms', 'fs', 'mp', 'fp'];

/** The words that must agree with the following word, and the forms they allow. */
const DETERMINANTI: Record<string, Forma[]> = {};
const metti = (forme: Forma[], parole: string) => parole.split(' ').forEach((p) => (DETERMINANTI[p] = forme));
metti(['ms'], 'il un questo quel mio tuo suo nostro vostro del al nel dal sul nuovo vecchio piccolo altro primo ultimo');
metti(['fs'], "la una un' questa quella mia tua sua nostra vostra della alla nella dalla sulla nuova vecchia piccola altra prima ultima");
metti(['mp'], 'i gli questi quei quegli miei tuoi suoi nostri vostri dei degli ai agli nei negli dai dagli sui sugli nuovi vecchi piccoli altri molti tanti pochi primi');
metti(['fp'], 'le queste quelle mie tue sue nostre vostre delle alle nelle dalle sulle nuove vecchie piccole altre molte tante poche prime');
metti(['ms', 'fs'], "l' dell' all' nell' dall' sull' quell' ogni");
metti(['mp', 'fp'], 'due tre quattro cinque sette otto nove dieci undici dodici venti trenta cento');
// "gli" is also a pronoun (gli piace), and so is "le" (le parlo): they are only checked before known words.

/** Determiners from which the gender of words in the course sentences is learned (they are never pronouns). */
const PER_IMPARARE = new Set(
  "il un una un' la i le del della dei delle nel nella nei nelle al alla ai alle questo questa questi queste quel quei mio mia miei mie tuo tua tuoi tue suo sua suoi sue".split(' '),
);

const ARTICOLI = new Set('il la del della al alla nel nella dal dalla sul sulla'.split(' '));
const POSSESSIVI = new Set(
  'mio mia miei mie tuo tua tuoi tue suo sua suoi sue nostro nostra nostri nostre vostro vostra vostri vostre'.split(' '),
);
/** The words that can come before a possessive followed by a noun (articles, demonstratives). */
const PRIMA_DEL_POSSESSIVO = new Set(
  "il lo la i gli le un uno una un' l' del dello della dei degli delle al allo alla ai agli alle nel nello nella nei negli nelle dal dallo dalla dai dagli dalle sul sullo sulla sui sugli sulle questo questa questi queste quel quello quella quei quegli quelle dell' all' nell' dall' sull' quell'".split(
    ' ',
  ),
);
const POSSESSIVI_SINGOLARI = new Set('mio mia tuo tua suo sua nostro nostra vostro vostra'.split(' '));
const FAMIGLIA = new Set(
  'padre madre fratello sorella figlio figlia marito moglie zio zia nonno nonna cugino cugina nipote suocero suocera cognato cognata'.split(' '),
);

const NUMERI_IT =
  "due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici|tredici|quattordici|quindici|sedici|diciassette|diciotto|diciannove|venti|vent'|ventuno|trenta|quaranta|cinquanta|sessanta|settanta|ottanta|novanta|cento|\\d+";
const ESSERE = 'sono|sei|è|siamo|siete';
const PAESI =
  'italia|francia|germania|inghilterra|spagna|portogallo|grecia|irlanda|scozia|svizzera|austria|olanda|belgio|polonia|russia|cina|giappone|india|brasile|america|australia|canada|messico|argentina|egitto|turchia';
/** Wrong Italian constructions typical of word-for-word translations. */
const CALCHI: { re: RegExp; motivo: string }[] = [
  // "ci sono tre libri" is fine: only essere without "ci" in front.
  { re: new RegExp(`(^|[^a-zà-ù'])(?<!ci\\s)(${ESSERE})\\s+(${NUMERI_IT})(?![a-zà-ù])`), motivo: 'età con essere (si dice ho … anni)' },
  { re: new RegExp(`(^|[^a-zà-ù'])(${ESSERE})\\s+(molto\\s+)?(cald|fredd)[oaie](?![a-zà-ù])`), motivo: 'essere caldo/freddo (si dice avere caldo/freddo)' },
  { re: new RegExp(`(^|[^a-zà-ù'])(di|da)\\s+(${PAESI})(?![a-zà-ù])`), motivo: 'di/da + paese senza articolo' },
];

const VOCALE = /^[aeiouàèéìòù]/;
/** "Impure s", z, gn, ps, x, y: they take lo/uno/gli. */
const S_IMPURA = /^(s[bcdfgklmnpqrstvz]|z|gn|ps|x|y)/;

/** Feminine nouns ending in -o and masculine ones in -a (the ending is not enough). */
const ECCEZIONI: Record<string, Forma[]> = {
  mano: ['fs'], radio: ['fs'], foto: ['fs', 'fp'], moto: ['fs', 'fp'], auto: ['fs', 'fp'], bici: ['fs', 'fp'],
  problema: ['ms'], programma: ['ms'], sistema: ['ms'], tema: ['ms'], cinema: ['ms', 'mp'], clima: ['ms'],
  pigiama: ['ms'], pilota: ['ms', 'fs'], poeta: ['ms'], collega: ['ms', 'fs'], atleta: ['ms', 'fs'],
  mani: ['fp'], uomini: ['mp'], uova: ['fp'], braccia: ['fp'], dita: ['fp'], ginocchia: ['fp'],
};

/** Gender and number from the ending: only for -o, -a, -i (other endings are ambiguous). */
function dallaFinale(p: string): Forma[] {
  if (ECCEZIONI[p]) return ECCEZIONI[p];
  if (/(ista|isti|iste|cida)$/.test(p)) return [];
  if (/o$/.test(p)) return ['ms'];
  if (/a$/.test(p)) return ['fs'];
  if (/i$/.test(p)) return ['mp', 'fp'];
  return [];
}

export type LessicoItaliano = {
  /** The Italian words in the content. */
  parole: Set<string>;
  /** The known forms (gender and number) of nouns and adjectives. */
  forme: Map<string, Set<Forma>>;
};

/** Words of an Italian text: lowercase, with the apostrophe attached to the word before (l'ora → l' ora). */
export function paroleItaliane(testo: string): string[] {
  return testo
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/([a-zàèéìòù]+')(?=[a-zàèéìòù])/g, '$1 ')
    .split(/[^a-z0-9àèéìòù']+/)
    .map((p) => p.replace(/^'+/, ''))
    .filter(Boolean);
}

const NUMERI_IN_LETTERE =
  'zero uno una due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove venti ventuno ventidue ventitré trenta quaranta cinquanta sessanta settanta ottanta novanta cento mille';

const PAROLE_COMUNI_IT = (
  NUMERI_IN_LETTERE +
  ' ' +
  "io tu lui lei noi voi loro mi ti si ci vi ne lo la li le gli me te sé il i un uno una un' l' di a da in con su per tra fra " +
  "e ed o ma anche non no sì che chi come dove quando perché cosa quanto quanti quante quale quali molto poco tanto troppo " +
  'più meno già ancora sempre mai oggi ieri domani qui qua lì là bene male ecco ciao grazie prego scusa sono sei è siamo ' +
  "siete ho hai ha abbiamo avete hanno c' c'è ci sono questo questa questi queste quello quella quelli quelle del della " +
  "dei degli delle al alla ai agli alle nel nella nei negli nelle dal dalla dai dagli dalle sul sulla sui sugli sulle " +
  "dell' all' nell' dall' sull' quell' po' mio mia miei mie tuo tua tuoi tue suo sua suoi sue nostro nostra nostri nostre"
).split(' ');

let cache: LessicoItaliano | null = null;

/**
 * The Italian vocabulary of all the content (computed once). All levels, not only the student's:
 * they already know Italian, here it only serves to recognise words and genders.
 */
export function lessicoItaliano(): LessicoItaliano {
  if (cache) return cache;
  const testi = testiItaliani();
  const parole = new Set<string>(PAROLE_COMUNI_IT);
  const forme = new Map<string, Set<Forma>>();
  const aggiungi = (p: string, f: Forma[]) => {
    if (!f.length) return;
    const s = forme.get(p) ?? new Set<Forma>();
    f.forEach((x) => s.add(x));
    forme.set(p, s);
  };
  for (const t of testi) {
    const ps = paroleItaliane(t);
    ps.forEach((p) => parole.add(p));
    ps.forEach((p, i) => {
      const d = DETERMINANTI[p];
      const dopo = ps[i + 1];
      if (d && dopo && PER_IMPARARE.has(p) && !DETERMINANTI[dopo] && !PAROLE_COMUNI_IT.includes(dopo)) aggiungi(dopo, d);
    });
  }
  // The vocabulary words of the grammar cards (nouns and adjectives): gender from the ending as well.
  for (const s of SCHEDE) {
    for (const v of s.parole ?? []) {
      for (const pezzo of v.it.replace(/\([^)]*\)/g, '').split(/[,/]/)) {
        const ps = paroleItaliane(pezzo);
        if (ps.length === 1) aggiungi(ps[0], dallaFinale(ps[0]));
        if (ps.length === 2 && DETERMINANTI[ps[0]] && PER_IMPARARE.has(ps[0])) aggiungi(ps[1], DETERMINANTI[ps[0]]);
      }
    }
  }
  // Words that got a gender from the articles also take the one from the ending (e.g. "penna" → fs).
  // Common nouns (vocabolarioItaliano.ts), with their forms: telefono → telefoni, scarpa → scarpe.
  for (const n of NOMI_COMUNI) {
    aggiungi(n, dallaFinale(n));
    for (const a of altreForme(n)) if (!forme.has(a)) aggiungi(a, dallaFinale(a));
  }
  for (const [p, f] of forme) dallaFinale(p).forEach((x) => f.add(x));
  cache = { parole, forme };
  return cache;
}

/** The word's other forms (masculine/feminine, singular/plural): stanco → stanca, stanchi, stanche. */
export function altreForme(p: string): string[] {
  if (!/[oaie]$/.test(p)) return [];
  const radice = p.slice(0, -1);
  const forme = ['o', 'a', 'i', 'e'].map((v) => radice + v);
  if (/[cg]$/.test(radice)) forme.push(radice + 'hi', radice + 'he');
  if (/[cg]h$/.test(radice)) forme.push(...['o', 'a'].map((v) => radice.slice(0, -1) + v));
  return forme.filter((f) => f !== p);
}

/** The word is in the content (also in another form: gender and number), or is an article or similar. */
function parolaNota(p: string, lessico: LessicoItaliano): boolean {
  const nota = (x: string) => lessico.parole.has(x) || PAROLE_ITALIANE_COMUNI.has(x) || !!DETERMINANTI[x];
  // trent'anni, quell'uomo: the word without its last vowel.
  if (p.endsWith("'")) return nota(p) || ['a', 'o', 'e', 'i'].some((v) => nota(p.slice(0, -1) + v));
  return nota(p) || altreForme(p).some(nota);
}

/** The first problem with the sentence's Italian, or null if nothing is found. */
export function problemaItaliano(it: string, lessico: LessicoItaliano): string | null {
  const minuscolo = it.toLowerCase().replace(/[’`]/g, "'");
  if (/(^|[^a-zà-ù'])ci è(?![a-zà-ù])/.test(minuscolo)) return "ci è (si dice c'è)";
  for (const c of CALCHI) if (c.re.test(minuscolo)) return c.motivo;
  // "Questo è la mia penna", "Questi sono le scarpe": the demonstrative agrees with the noun.
  const copula = minuscolo.match(/(?:^|[^a-zà-ù'])(questo|questa|questi|queste|quello|quella|quelli|quelle) (?:è|sono) (il|lo|la|i|gli|le|un|uno|una|mio|mia|miei|mie|tuo|tua|tuoi|tue|suo|sua|suoi|sue)(?![a-zà-ù'])/);
  if (copula) {
    const dim = DETERMINANTI[copula[1].replace(/^quell([oaie])$/, (_, v) => ({ o: 'quel', a: 'quella', i: 'quei', e: 'quelle' })[v as 'o'])];
    const art = DETERMINANTI[copula[2]];
    if (dim && art && !dim.some((x) => art.includes(x))) return `${copula[1]} è/sono ${copula[2]}`;
  }
  if (/(^|[^a-zà-ù'])(quel|quei|quegli|un|una|il|i)\s+(è|sono)(?![a-zà-ù])/.test(minuscolo)) return 'articolo prima del verbo';
  const ps = paroleItaliane(it);
  for (let i = 0; i < ps.length - 1; i++) {
    const p = ps[i];
    const dopo = ps[i + 1];
    // "il mio fratello", "del mio figlio": with singular family nouns the possessive takes no article.
    if (ARTICOLI.has(p) && POSSESSIVI_SINGOLARI.has(dopo) && FAMIGLIA.has(ps[i + 2] ?? '')) return `${p} ${dopo} ${ps[i + 2]}`;
    // "ho tuo libro": before other nouns the possessive takes the article (after essere it may not: è mia amica).
    if (POSSESSIVI.has(dopo) && !PRIMA_DEL_POSSESSIVO.has(p) && !/^(è|sono|sei|siamo|siete)$/.test(p) && lessico.forme.has(ps[i + 2] ?? '') && !FAMIGLIA.has(ps[i + 2] ?? ''))
      return `${dopo} ${ps[i + 2]} senza articolo`;
    // Forms before a vowel and "impure s".
    if (/^(il|del|al|nel|dal|sul|quel)$/.test(p) && VOCALE.test(dopo)) return `${p} ${dopo}`;
    if (/^(il|un|del|al|nel|dal|sul|quel)$/.test(p) && S_IMPURA.test(dopo)) return `${p} ${dopo}`;
    if (/^(i)$/.test(p) && (VOCALE.test(dopo) || S_IMPURA.test(dopo))) return `${p} ${dopo}`;
    if (/^(la|lo|una|della|alla|nella|dalla|sulla)$/.test(p) && VOCALE.test(dopo) && lessico.forme.has(dopo)) return `${p} ${dopo}`;
    // "mi sorella": the possessive is mia/mio, not the pronoun.
    if (/^(mi|ti)$/.test(p) && FAMIGLIA.has(dopo)) return `${p} ${dopo}`;
    // The apostrophe only before a vowel: not "l' dottore".
    if (/^(l|dell|all|nell|dall|sull|quell|un)'$/.test(p) && !VOCALE.test(dopo) && !/^h/.test(dopo)) return `${p} ${dopo}`;
    if (p === 'quelli' && lessico.forme.has(dopo)) return `quelli ${dopo}`;
    // "quello telefono": before a consonant it is quel (quello only before impure s, z, gn…).
    if (p === 'quello' && lessico.forme.has(dopo) && !S_IMPURA.test(dopo) && !VOCALE.test(dopo)) return `quello ${dopo}`;
    // Gender and number agreement with the following word.
    const d = DETERMINANTI[p];
    const f = DETERMINANTI[dopo] ? undefined : lessico.forme.get(dopo);
    if (d && f && f.size < TUTTE.length && !d.some((x) => f.has(x))) return `${p} ${dopo}`;
  }
  const nomi = new Set([...it.matchAll(/(?<=\S\s+)([A-ZÀ-Ü][a-zà-ü]+)/g)].map((m) => m[1].toLowerCase()));
  const nuove = ps.filter((p) => !/^\d+$/.test(p) && !nomi.has(p) && !parolaNota(p, lessico));
  if (nuove.length) return `parole italiane nuove (${nuove.join(', ')})`;
  return null;
}
