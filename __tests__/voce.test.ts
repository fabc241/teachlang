import { ASCOLTI, CORSI, LEZIONI, SCHEDE, consegna, ultimaSulDialogo } from '../src/content';
import type { Esercizio } from '../src/content/tipi';
import { conAudio, pezziEsercizio } from '../src/engine/audio';
import { valuta } from '../src/engine/valuta';
import { PROGRESSI_INIZIALI, registraAscolto } from '../src/progress/logica';
import { VELOCITA, hash, nomeFileAudio, ordinePreparazione, ordineRichieste, pezziDaTesto, testoDaLeggere } from '../src/ai/voce-logica';
import { pcm16ToWav } from '../src/ai/wav';

const ascii = (b: Uint8Array, da: number, n: number) => String.fromCharCode(...b.slice(da, da + n));

describe('WAV dalla voce (PCM int16 mono)', () => {
  const campioni = [0, 1000, -1000, 32767, -32768, 40000, -40000, 12.6];
  const wav = pcm16ToWav(campioni, 44100);
  const v = new DataView(wav.buffer);

  it('ha l\'intestazione RIFF/WAVE di 44 byte giusta', () => {
    expect(wav.length).toBe(44 + campioni.length * 2);
    expect(ascii(wav, 0, 4)).toBe('RIFF');
    expect(v.getUint32(4, true)).toBe(36 + campioni.length * 2);
    expect(ascii(wav, 8, 4)).toBe('WAVE');
    expect(ascii(wav, 12, 4)).toBe('fmt ');
    expect(v.getUint32(16, true)).toBe(16);
    expect(v.getUint16(20, true)).toBe(1); // PCM
    expect(v.getUint16(22, true)).toBe(1); // mono
    expect(v.getUint32(24, true)).toBe(44100);
    expect(v.getUint32(28, true)).toBe(88200); // bytes per second
    expect(v.getUint16(32, true)).toBe(2);
    expect(v.getUint16(34, true)).toBe(16);
    expect(ascii(wav, 36, 4)).toBe('data');
    expect(v.getUint32(40, true)).toBe(campioni.length * 2);
  });

  it('scrive i campioni little-endian, arrotondati e limitati a 16 bit', () => {
    const letti = campioni.map((_, i) => v.getInt16(44 + i * 2, true));
    expect(letti).toEqual([0, 1000, -1000, 32767, -32768, 32767, -32768, 13]);
  });

  it('funziona con altre frequenze e senza campioni', () => {
    const vuoto = pcm16ToWav([], 24000);
    const dv = new DataView(vuoto.buffer);
    expect(vuoto.length).toBe(44);
    expect(dv.getUint32(24, true)).toBe(24000);
    expect(dv.getUint32(28, true)).toBe(48000);
    expect(dv.getUint32(40, true)).toBe(0);
  });
});

describe('testo per la voce e cache', () => {
  it('toglie evidenziatori', () => {
    expect(testoDaLeggere('hello / hi')).toBe('hello, hi');
    expect(testoDaLeggere('Everything (that) he said')).toBe('Everything that he said');
    expect(testoDaLeggere('==I am== happy')).toBe('I am happy');
    expect(testoDaLeggere('How old…?')).toBe('How old...?');
    expect(testoDaLeggere('  Nice to ___ you. ')).toBe('Nice to ... you.');
  });

  it('"a / b" diventa due frasi lette una dopo l\'altra', () => {
    expect(pezziDaTesto('man / woman', 'M1')).toEqual([
      { testo: 'man', voce: 'M1' },
      { testo: 'woman', voce: 'M1' },
    ]);
    expect(pezziDaTesto("I'm 20. / I'm 20 years old.")).toEqual([
      { testo: "I'm 20.", voce: 'F1' },
      { testo: "I'm 20 years old.", voce: 'F1' },
    ]);
    expect(pezziDaTesto('Hello, Mr Brown!')).toEqual([{ testo: 'Hello, Mr Brown!', voce: 'F1' }]);
  });

  it('la Veloce riusa l\'audio della Normale, riprodotto più in fretta', () => {
    expect(VELOCITA.veloce.voce).toBe(VELOCITA.normale.voce);
    expect(VELOCITA.veloce.ritmo).toBeGreaterThan(1);
    expect(VELOCITA.lenta.voce).toBeLessThan(VELOCITA.normale.voce);
  });

  it('il nome del file cambia con testo, voce e velocità, ed è stabile', () => {
    const p = { testo: 'Good morning!', voce: 'F1' as const };
    const nome = nomeFileAudio(p, VELOCITA.normale.voce);
    expect(nome).toBe(nomeFileAudio({ ...p }, VELOCITA.normale.voce));
    expect(nome).toMatch(/^F1-90-[0-9a-f]{8}-\d+\.wav$/);
    expect(nomeFileAudio({ ...p, voce: 'M1' }, VELOCITA.normale.voce)).not.toBe(nome);
    expect(nomeFileAudio(p, VELOCITA.lenta.voce)).not.toBe(nome);
    expect(nomeFileAudio({ ...p, testo: 'Good evening!' }, VELOCITA.normale.voce)).not.toBe(nome);
    // The same text read the same way (highlighting, spaces) uses the same file.
    expect(nomeFileAudio({ ...p, testo: ' ==Good morning!== ' }, VELOCITA.normale.voce)).toBe(nome);
  });

  it('hash FNV-1a noto', () => {
    expect(hash('')).toBe('811c9dc5');
    expect(hash('a')).toBe('e40c292c');
  });

  it('prepara una voce alla volta, senza doppioni', () => {
    const ordine = ordinePreparazione([
      { testo: 'A', voce: 'M1' },
      { testo: 'B', voce: 'F1' },
      { testo: 'C', voce: 'M1' },
      { testo: 'A', voce: 'M1' },
      { testo: 'A', voce: 'F1' },
      { testo: '  ', voce: 'F1' },
    ]);
    expect(ordine).toEqual([
      { testo: 'A', voce: 'M1' },
      { testo: 'C', voce: 'M1' },
      { testo: 'B', voce: 'F1' },
      { testo: 'A', voce: 'F1' },
    ]);
  });
});

describe('ordine in cui si chiede l\'audio mentre si ascolta', () => {
  it('dopo la prima battuta, prima tutte quelle della stessa voce, poi le altre', () => {
    const dialogo = ['M1', 'F1', 'M1', 'F1', 'M1'].map((voce, i) => ({ testo: `battuta ${i}`, voce: voce as 'M1' | 'F1' }));
    expect(ordineRichieste(dialogo)).toEqual([2, 4, 1, 3]);
  });

  it('una voce sola: nell\'ordine del testo; una frase sola: niente altro', () => {
    expect(ordineRichieste([0, 1, 2].map((i) => ({ testo: `${i}`, voce: 'F1' as const })))).toEqual([1, 2]);
    expect(ordineRichieste([{ testo: 'Hi', voce: 'F1' }])).toEqual([]);
    expect(ordineRichieste([])).toEqual([]);
  });
});

describe('esercizi di ascolto', () => {
  const dettato: Esercizio = { id: 'd1', tipo: 'dettato', testo: "I'm from Italy.", traduzione: "Vengo dall'Italia." };
  const ascolta: Esercizio = {
    id: 'a1',
    tipo: 'ascolta',
    audio: [
      { chi: 'Tom', voce: 'uomo', en: 'Hi!', it: 'Ciao!' },
      { chi: 'Anna', voce: 'donna', en: 'Hello!', it: 'Ciao!' },
    ],
    opzioni: ['x', 'y'],
    corretta: 1,
  };

  it('dettato: tollera maiuscole, punteggiatura, contrazioni e una lettera sbagliata', () => {
    expect(valuta(dettato, { testo: 'i am from italy' }).corretto).toBe(true);
    expect(valuta(dettato, { testo: "I'm from Itlay" })).toMatchObject({ corretto: true, quasi: true });
    expect(valuta(dettato, { testo: "I'm in Italy" })).toMatchObject({ corretto: false, atteso: "I'm from Italy." });
  });

  it('ascolta e scegli si valuta come una scelta multipla', () => {
    expect(valuta(ascolta, { indice: 1 })).toMatchObject({ corretto: true, atteso: 'y' });
    expect(valuta(ascolta, { indice: 0 }).corretto).toBe(false);
  });

  it('un dialogo diventa una frase per battuta, con la voce giusta', () => {
    expect(pezziEsercizio(ascolta)).toEqual([
      { testo: 'Hi!', voce: 'M1' },
      { testo: 'Hello!', voce: 'F1' },
    ]);
    expect(pezziEsercizio(dettato)).toEqual([{ testo: "I'm from Italy.", voce: 'F1' }]);
  });

  it('un ascolto finito dà i punti di una lezione e non conta come lezione del corso', () => {
    const { progressi, xp } = registraAscolto(PROGRESSI_INIZIALI, { lezioneId: 'a1-asc-1', primoColpo: 9, totale: 9, errori: 0 }, '2026-12-10');
    expect(xp).toBe(15);
    expect(progressi.ascolti['a1-asc-1']).toEqual({ migliorPunteggio: 100, volte: 1, ultimaVolta: '2026-12-10' });
    expect(progressi.lezioni).toEqual({});
    expect(registraAscolto(progressi, { lezioneId: 'a1-asc-1', primoColpo: 5, totale: 9, errori: 4 }, '2026-12-11').xp).toBe(5);
  });
});

describe('contenuti di ascolto', () => {
  const unita = new Set(CORSI.flatMap((c) => c.unita.map((u) => u.id)));
  const tutti = ASCOLTI.flatMap((a) => a.esercizi);

  it('ogni serie è legata a un\'unità del corso, ha almeno 6 esercizi e solo esercizi con audio', () => {
    for (const a of ASCOLTI) {
      expect(unita.has(a.unitaId)).toBe(true);
      expect(a.esercizi.length).toBeGreaterThanOrEqual(6);
      for (const e of a.esercizi) expect(conAudio(e)).toBe(true);
      expect(a.esercizi.some((e) => e.tipo === 'dettato')).toBe(true);
      expect(a.esercizi.some((e) => e.tipo === 'ascolta' && typeof e.audio !== 'string')).toBe(true);
    }
  });

  it('id unici anche insieme al corso e alle schede', () => {
    const ids = [...ASCOLTI.map((a) => a.id), ...tutti.map((e) => e.id), ...LEZIONI.map((l) => l.id), ...LEZIONI.flatMap((l) => l.esercizi.map((e) => e.id)), ...SCHEDE.map((s) => s.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(tutti.map((e) => [e.id, e] as const))('%s è valido', (_id, e) => {
    expect(consegna(e).length).toBeGreaterThan(3);
    for (const p of pezziEsercizio(e)) {
      expect(testoDaLeggere(p.testo).length).toBeGreaterThan(1);
      expect(p.testo).not.toMatch(/==|___/);
    }
    if (e.tipo === 'dettato') {
      expect(valuta(e, { testo: e.testo }).corretto).toBe(true);
      for (const alt of e.alternative ?? []) expect(valuta(e, { testo: alt }).corretto).toBe(true);
      expect(e.traduzione.length).toBeGreaterThan(0);
    }
    if (e.tipo === 'ascolta') {
      expect(e.opzioni.length).toBeGreaterThanOrEqual(2);
      expect(e.corretta).toBeGreaterThanOrEqual(0);
      expect(e.corretta).toBeLessThan(e.opzioni.length);
      expect(new Set(e.opzioni.map((o) => o.trim())).size).toBe(e.opzioni.length);
      // "Which sentence did you hear?": the right answer is exactly the sentence read aloud.
      if (!e.domanda && typeof e.audio === 'string') expect(e.opzioni[e.corretta]).toBe(e.audio);
      if (typeof e.audio !== 'string') for (const r of e.audio) expect(r.it.length).toBeGreaterThan(0);
    }
  });
});

describe('testo del dialogo dopo le domande', () => {
  it('si mostra solo dopo l\'ultima domanda su quel dialogo', () => {
    for (const a of ASCOLTI) {
      const dialoghi = a.esercizi.filter((e) => e.tipo === 'ascolta' && typeof e.audio !== 'string');
      expect(dialoghi.filter(ultimaSulDialogo)).toEqual([dialoghi[dialoghi.length - 1]]);
      for (const e of a.esercizi.filter((x) => x.tipo === 'dettato' || (x.tipo === 'ascolta' && typeof x.audio === 'string'))) {
        expect(ultimaSulDialogo(e)).toBe(true);
      }
    }
  });
});
