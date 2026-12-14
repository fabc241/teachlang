import { MEMORIA_MINIMA, memoriaSufficiente } from '../src/ai/dispositivo';

describe('memoria del telefono per il Prof', () => {
  it('iPhone da 4 GB o più: il Prof si può usare', () => {
    expect(memoriaSufficiente(3_750_000_000)).toBe(true); // iPhone 11–13
    expect(memoriaSufficiente(5_700_000_000)).toBe(true); // iPhone 14 Pro
    expect(memoriaSufficiente(MEMORIA_MINIMA)).toBe(true);
  });

  it('iPhone da 2–3 GB: il Prof resta spento', () => {
    expect(memoriaSufficiente(2_960_000_000)).toBe(false); // iPhone XR, SE 2nd gen.
    expect(memoriaSufficiente(2_000_000_000)).toBe(false); // iPhone 8
  });

  it('memoria sconosciuta (browser): si prova', () => {
    expect(memoriaSufficiente(null)).toBe(true);
  });
});
