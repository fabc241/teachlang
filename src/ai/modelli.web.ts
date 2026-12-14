// Browser preview: the models are not really there, but the screen can be tried out.
import { useParlato } from './statoParlato';
import { useProf } from './statoProf';
import { useVoce } from './statoVoce';

export type IdModello = 'prof' | 'whisper' | 'voce';
export type Modello = { id: IdModello; sulTelefono: boolean; bytes: number };

const DIMENSIONI: Record<IdModello, number> = { prof: 1_329_851_808, whisper: 82_666_909, voce: 126_745_792 };
const presenti: Record<IdModello, boolean> = { prof: true, whisper: true, voce: true };
let inutili = 3 * 1_000_000_000;
let audio = 48_000_000;

export async function elencaModelli(): Promise<Modello[]> {
  return (Object.keys(DIMENSIONI) as IdModello[]).map((id) => ({ id, sulTelefono: presenti[id], bytes: presenti[id] ? DIMENSIONI[id] : 0 }));
}
export async function modelliInutili() {
  return { quanti: inutili ? 4 : 0, bytes: inutili };
}
export async function eliminaInutili() {
  inutili = 0;
}
export async function eliminaModello(id: IdModello) {
  presenti[id] = false;
  if (id === 'prof') useProf.setState({ fase: 'da-scaricare' });
  if (id === 'whisper') useParlato.setState({ fase: 'da-scaricare' });
  if (id === 'voce') useVoce.setState({ fase: 'da-scaricare' });
}
export const spazioAudio = () => audio;
export function svuotaAudio() {
  audio = 0;
}
