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

  it('Android: stessa soglia, sul totale che il sistema dichiara', () => {
    expect(memoriaSufficiente(3_650_000_000)).toBe(true); // "4 GB" phone, part reserved by the system
    expect(memoriaSufficiente(7_400_000_000)).toBe(true); // "8 GB" phone
    expect(memoriaSufficiente(2_800_000_000)).toBe(false); // "3 GB" phone
  });

  it('memoria sconosciuta (browser): si prova', () => {
    expect(memoriaSufficiente(null)).toBe(true);
  });
});
