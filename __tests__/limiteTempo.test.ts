import { LIMITE_BATTUTA, limiteDiTempo } from '../src/ai/limiteTempo';

describe('limite di tempo per i modelli', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('scade se non arriva niente entro la prima parola', () => {
    const fermato = jest.fn();
    const l = limiteDiTempo(LIMITE_BATTUTA, fermato);
    jest.advanceTimersByTime(LIMITE_BATTUTA.primaParolaMs - 1);
    expect(l.eScaduto()).toBe(false);
    jest.advanceTimersByTime(1);
    expect(l.eScaduto()).toBe(true);
    expect(fermato).toHaveBeenCalledTimes(1);
  });

  it('con la prima parola arrivata conta solo il totale', () => {
    const fermato = jest.fn();
    const l = limiteDiTempo(LIMITE_BATTUTA, fermato);
    jest.advanceTimersByTime(5_000);
    l.arrivato();
    jest.advanceTimersByTime(LIMITE_BATTUTA.totaleMs - 5_000 - 1);
    expect(l.eScaduto()).toBe(false);
    jest.advanceTimersByTime(1);
    expect(l.eScaduto()).toBe(true);
    expect(fermato).toHaveBeenCalledTimes(1);
  });

  it('finito in tempo: non scade mai e non ferma niente', () => {
    const fermato = jest.fn();
    const l = limiteDiTempo(LIMITE_BATTUTA, fermato);
    jest.advanceTimersByTime(3_000);
    l.arrivato();
    l.fine();
    jest.advanceTimersByTime(60_000);
    expect(l.eScaduto()).toBe(false);
    expect(fermato).not.toHaveBeenCalled();
  });

  it('la promessa si risolve allo scadere (per non aspettare il modello lento)', async () => {
    const l = limiteDiTempo({ totaleMs: 10_000 });
    let fatto = false;
    void l.scaduto.then(() => (fatto = true));
    jest.advanceTimersByTime(10_000);
    await Promise.resolve();
    expect(fatto).toBe(true);
  });

  it('solo il limite totale, senza prima parola', () => {
    const l = limiteDiTempo({ totaleMs: 10_000 });
    jest.advanceTimersByTime(9_999);
    expect(l.eScaduto()).toBe(false);
    jest.advanceTimersByTime(1);
    expect(l.eScaduto()).toBe(true);
  });
});
