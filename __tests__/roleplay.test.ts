import { erroriDalleRegole } from '../src/ai/regole';
import {
  battutaDiRipiego,
  controllaBattuta,
  finisciBattuta,
  fineConversazione,
  messaggiPersonaggio,
  obiettiviRaggiunti,
  promptPersonaggio,
  pulisciBattuta,
  punteggioConversazione,
  suggerimentiStudente,
} from '../src/ai/roleplay';
import { MAX_PAROLE_BATTUTA, SCENARI, TURNI_MASSIMI, TURNI_MINIMI, scenarioPerId } from '../src/content/scenari';
import { ORDINE_LIVELLI } from '../src/content';
import { normalizza } from '../src/engine/check';
import { pezziDaTesto, testoDaLeggere } from '../src/ai/voce-logica';
import { PROGRESSI_INIZIALI, registraConversazione } from '../src/progress/logica';
import { MEDAGLIE, aggiornaMedaglie } from '../src/progress/medaglie';

const bar = scenarioPerId('a1-bar')!;
const parole = (t: string) => t.split(/\s+/).filter(Boolean).length;

describe('scenari del role-play', () => {
  it('id unici, tutti i livelli coperti, almeno 8 scenari', () => {
    expect(new Set(SCENARI.map((s) => s.id)).size).toBe(SCENARI.length);
    expect(SCENARI.length).toBeGreaterThanOrEqual(8);
    for (const l of ORDINE_LIVELLI) expect(SCENARI.some((s) => s.livello === l)).toBe(true);
  });

  it.each(SCENARI.map((s) => [s.id, s] as const))('%s: ha tre obiettivi, aiuti, apertura e chiusura leggibili', (_id, s) => {
    expect(s.obiettivi).toHaveLength(3);
    expect(new Set(s.obiettivi.map((o) => o.id)).size).toBe(3);
    expect(s.aiuti.length).toBeGreaterThanOrEqual(3);
    expect(s.agenda.length).toBeGreaterThanOrEqual(3);
    for (const t of [s.titolo, s.descrizione, s.nome]) expect(t.trim()).not.toBe('');
    for (const frase of [s.apertura, s.chiusura, ...s.obiettivi.map((o) => o.domanda), ...s.aiuti.map((a) => a.en)]) {
      expect(testoDaLeggere(frase)).not.toBe('');
      expect(pezziDaTesto(frase).length).toBe(1);
    }
    for (const a of s.aiuti) expect(a.it.trim()).not.toBe('');
  });

  it.each(SCENARI.map((s) => [s.id, s] as const))('%s: le battute scritte a mano non hanno errori e non sono troppo lunghe', (_id, s) => {
    const max = MAX_PAROLE_BATTUTA[s.livello];
    for (const frase of [s.apertura, s.chiusura, ...s.obiettivi.map((o) => o.domanda)]) {
      expect(erroriDalleRegole(frase)).toEqual([]);
      expect(parole(frase)).toBeLessThanOrEqual(Math.round(max * 1.4));
      expect(controllaBattuta(frase, s)).toEqual({ ok: true });
    }
    // The sentences suggested to the student must be correct too.
    for (const a of s.aiuti) expect(erroriDalleRegole(a.en)).toEqual([]);
  });

  it.each(SCENARI.map((s) => [s.id, s] as const))('%s: ogni obiettivo si raggiunge con le frasi di aiuto, e nessun aiuto li fa scattare tutti insieme', (_id, s) => {
    const fatti = new Set<string>();
    for (const a of s.aiuti) {
      const nuovi = obiettiviRaggiunti(a.en, s, fatti);
      expect(nuovi.length).toBeLessThan(s.obiettivi.length);
      nuovi.forEach((id) => fatti.add(id));
    }
    expect([...fatti].sort()).toEqual(s.obiettivi.map((o) => o.id).sort());
  });

  it('gli obiettivi non scattano con frasi qualunque', () => {
    for (const s of SCENARI) {
      expect(obiettiviRaggiunti('Yes', s, new Set())).toEqual([]);
      expect(obiettiviRaggiunti('Sorry I do not understand', s, new Set())).toEqual([]);
      expect(obiettiviRaggiunti('', s, new Set())).toEqual([]);
    }
  });
});

describe('obiettivi e fine', () => {
  it('un obiettivo già raggiunto non conta di nuovo', () => {
    expect(obiettiviRaggiunti('Hello, a coffee please', bar, new Set())).toEqual(['saluta', 'ordina']);
    expect(obiettiviRaggiunti('Hello, a coffee please', bar, new Set(['saluta']))).toEqual(['ordina']);
  });

  it('con la trascrizione di Whisper (maiuscole, punteggiatura) funziona uguale', () => {
    expect(obiettiviRaggiunti("How much is it?", bar, new Set())).toEqual(['prezzo']);
    expect(obiettiviRaggiunti('HOW MUCH IS IT', bar, new Set())).toEqual(['prezzo']);
  });

  it('la conversazione finisce con tutti gli obiettivi dopo qualche scambio, o a tempo', () => {
    const tutti = new Set(bar.obiettivi.map((o) => o.id));
    expect(fineConversazione(bar, tutti, TURNI_MINIMI - 1)).toBe(false);
    expect(fineConversazione(bar, tutti, TURNI_MINIMI)).toBe(true);
    expect(fineConversazione(bar, new Set(['saluta']), TURNI_MASSIMI - 1)).toBe(false);
    expect(fineConversazione(bar, new Set(['saluta']), TURNI_MASSIMI)).toBe(true);
  });

  it('la battuta di ripiego porta al primo obiettivo che manca', () => {
    expect(battutaDiRipiego(bar, new Set())).toBe(bar.obiettivi[0].domanda);
    expect(battutaDiRipiego(bar, new Set(['saluta']))).toBe(bar.obiettivi[1].domanda);
    expect(battutaDiRipiego(bar, new Set(), 'non-capito')).toMatch(/say that again/);
    expect(battutaDiRipiego(bar, new Set(bar.obiettivi.map((o) => o.id)))).toMatch(/again/);
  });

  it('punteggio: percentuale degli obiettivi', () => {
    expect(punteggioConversazione(0, 3)).toBe(0);
    expect(punteggioConversazione(2, 3)).toBe(67);
    expect(punteggioConversazione(3, 3)).toBe(100);
  });
});

describe('prompt e messaggi', () => {
  it('il prompt dice chi è il personaggio, il livello e l\'agenda', () => {
    const p = promptPersonaggio(bar);
    expect(p).toContain(bar.personaggio);
    expect(p).toContain('A1');
    for (const a of bar.agenda) expect(p).toContain(a);
    expect(p).toContain(`at most ${MAX_PAROLE_BATTUTA.A1} words`);
  });

  it('i messaggi alternano personaggio e studente; l\'ultimo scambio ha l\'avviso', () => {
    const storia = [
      { autore: 'personaggio' as const, testo: bar.apertura },
      { autore: 'studente' as const, testo: 'A coffee, please.' },
    ];
    const m = messaggiPersonaggio(bar, storia);
    expect(m.map((x) => x.role)).toEqual(['system', 'assistant', 'user']);
    expect(m[2].content).toBe('A coffee, please.');
    expect(messaggiPersonaggio(bar, storia, true)[2].content).toContain('last exchange');
  });
});

describe('pulizia e controllo delle battute del modello', () => {
  it('toglie nome, virgolette, didascalie, emoji e le righe in più', () => {
    expect(pulisciBattuta('Barista: "What would you like?"', bar)).toBe('What would you like?');
    expect(pulisciBattuta('*smiles* Hello there! 😊', bar)).toBe('Hello there!');
    expect(pulisciBattuta('Sure, a coffee.\nStudent: Thanks', bar)).toBe('Sure, a coffee.');
    expect(pulisciBattuta('<think>hmm</think>Here you are.', bar)).toBe('Here you are.');
  });

  it('tiene al massimo due frasi', () => {
    expect(pulisciBattuta('One. Two. Three. Four.', bar)).toBe('One. Two.');
  });

  it('una battuta tagliata a metà si chiude sull\'ultima frase intera', () => {
    expect(finisciBattuta('Here is your coffee. Would you like')).toBe('Here is your coffee.');
    expect(finisciBattuta('Here is your coffee.')).toBe('Here is your coffee.');
    expect(finisciBattuta('Hello')).toBe('Hello.');
  });

  it('rifiuta italiano, errori, troppo lunga, vuota e ripetizioni', () => {
    expect(controllaBattuta('What would you like?', bar)).toEqual({ ok: true });
    expect(controllaBattuta('', bar).ok).toBe(false);
    expect(controllaBattuta('Yes', bar).ok).toBe(false);
    expect(controllaBattuta('Buongiorno, vorrei un caffè', bar).ok).toBe(false);
    expect(controllaBattuta('Che cosa desidera?', bar).ok).toBe(false);
    expect(controllaBattuta('She have two coffees for you.', bar).ok).toBe(false);
    expect(controllaBattuta('This is a very very very long sentence that goes on and on and on for far too many words indeed.', bar).ok).toBe(false);
    expect(controllaBattuta('A coffee, please.', bar, 'A coffee, please.').ok).toBe(false);
    expect(controllaBattuta('What would you like?', bar, '', ['what would you like']).ok).toBe(false);
    expect(controllaBattuta('Here is **your** coffee.', bar).ok).toBe(false);
  });

  it('il controllo accetta tutte le battute scritte a mano di tutti gli scenari', () => {
    for (const s of SCENARI) for (const frase of [s.apertura, s.chiusura]) expect(controllaBattuta(frase, s)).toEqual({ ok: true });
  });
});

describe('riepilogo', () => {
  it('segnala solo le frasi dello studente con un errore che le regole riconoscono', () => {
    const r = suggerimentiStudente([
      { autore: 'personaggio', testo: 'She have a coffee.' },
      { autore: 'studente', testo: 'I have 25 years.' },
      { autore: 'studente', testo: 'I would like a coffee, please.' },
    ]);
    expect(r).toHaveLength(1);
    expect(r[0].frase).toBe('I have 25 years.');
    expect(r[0].errori[0].spiegazione.length).toBeGreaterThan(5);
  });

  it('le frasi di aiuto non vengono mai segnalate', () => {
    for (const s of SCENARI) {
      expect(suggerimentiStudente(s.aiuti.map((a) => ({ autore: 'studente' as const, testo: a.en })))).toEqual([]);
    }
  });
});

describe('progressi della conversazione', () => {
  it('XP: 10 la prima volta + 3 per obiettivo, poi 5 + 3 per obiettivo', () => {
    const a = registraConversazione(PROGRESSI_INIZIALI, 'a1-bar', 2, 3, '2026-12-13');
    expect(a.xp).toBe(16);
    expect(a.progressi.conversazioni['a1-bar']).toEqual({ migliori: 2, totale: 3, volte: 1, ultimaVolta: '2026-12-13' });
    const b = registraConversazione(a.progressi, 'a1-bar', 1, 3, '2026-12-14');
    expect(b.xp).toBe(8);
    expect(b.progressi.conversazioni['a1-bar'].migliori).toBe(2);
    expect(b.progressi.conversazioni['a1-bar'].volte).toBe(2);
    expect(b.progressi.xp).toBe(24);
  });

  it('le medaglie della conversazione arrivano', () => {
    const p1 = registraConversazione(PROGRESSI_INIZIALI, 'a1-bar', 3, 3, '2026-12-13').progressi;
    const { nuove } = aggiornaMedaglie(p1, '2026-12-13');
    expect(nuove).toContain('conversazione-1');
    expect(nuove).toContain('conversazione-tutti-obiettivi');
    expect(nuove).not.toContain('conversazione-5');
    expect(MEDAGLIE.filter((m) => m.id.startsWith('conversazione')).length).toBe(3);
  });

  it('normalizza è la stessa usata dagli obiettivi (apostrofi e maiuscole)', () => {
    expect(normalizza("What's the price?")).toBe("what's the price");
  });
});
