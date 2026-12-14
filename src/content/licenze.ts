// The third-party components inside TeachLang (or downloaded by the app) and their licences.
// The MIT, Apache 2.0 and OFL licences require crediting authors and licence; Supertonic's (OpenRAIL-M)
// also requires passing the usage restrictions on to users (see `limiti`).

export type Licenza = { nome: string; uso: string; autori: string; licenza: string; link: string };

export const LICENZE: Licenza[] = [
  {
    nome: 'Qwen3.5 2B',
    uso: 'Il Prof, la correzione e la conversazione',
    autori: 'Qwen Team, Alibaba Cloud (versione GGUF di Unsloth)',
    licenza: 'Apache 2.0',
    link: 'https://huggingface.co/Qwen/Qwen3.5-2B',
  },
  {
    nome: 'Whisper base.en',
    uso: 'Il riconoscimento della tua voce',
    autori: 'OpenAI (versione ggml di whisper.cpp)',
    licenza: 'MIT',
    link: 'https://github.com/openai/whisper',
  },
  {
    nome: 'Silero VAD',
    uso: 'Capire quando parli e quando fai una pausa',
    autori: 'Silero Team',
    licenza: 'MIT',
    link: 'https://github.com/snakers4/silero-vad',
  },
  {
    nome: 'Supertonic 3',
    uso: 'La voce inglese',
    autori: 'Supertone Inc.',
    licenza: 'BigScience OpenRAIL-M',
    link: 'https://huggingface.co/Supertone/supertonic-3',
  },
  {
    nome: 'llama.cpp, whisper.cpp e ggml',
    uso: 'Fanno funzionare i modelli sul telefono',
    autori: 'Georgi Gerganov e collaboratori',
    licenza: 'MIT',
    link: 'https://github.com/ggml-org/llama.cpp',
  },
  {
    nome: 'QVAC SDK',
    uso: 'Download e uso dei modelli',
    autori: 'Tether',
    licenza: 'Apache 2.0',
    link: 'https://github.com/tetherto/qvac',
  },
  {
    nome: 'Bare Kit',
    uso: 'Motore dei modelli dentro l\'app',
    autori: 'Holepunch',
    licenza: 'Apache 2.0',
    link: 'https://github.com/holepunchto/react-native-bare-kit',
  },
  {
    nome: 'Atkinson Hyperlegible Next',
    uso: 'Il carattere dei testi',
    autori: 'Braille Institute of America',
    licenza: 'SIL Open Font License 1.1',
    link: 'https://www.brailleinstitute.org/freefont/',
  },
  {
    nome: 'Ionicons',
    uso: 'Le icone',
    autori: 'Ionic',
    licenza: 'MIT',
    link: 'https://github.com/ionic-team/ionicons',
  },
  {
    nome: 'React Native ed Expo',
    uso: 'La base dell\'app',
    autori: 'Meta Platforms e 650 Industries (Expo)',
    licenza: 'MIT',
    link: 'https://github.com/expo/expo',
  },
];

/** The usage restrictions of the Supertonic voice (OpenRAIL-M, attachment A), in short. */
export const LIMITI_VOCE = [
  'La voce è generata da un\'intelligenza artificiale: non è una persona reale.',
  'Non si può usare per imitare una persona senza il suo consenso, per ingannare, molestare o diffamare, né per attività illegali.',
  'Chi diffonde audio generati con questa voce deve dire che sono generati da una macchina.',
];
