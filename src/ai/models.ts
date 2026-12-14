// QVAC models used by the app. The final LLM choice is made in Phase 0
// (see docs/technical-decisions.md); the candidates for the test stay here.

export const LLM_CANDIDATES = [
  { key: 'LLAMA_3_2_1B_INST_Q4_0', label: 'Llama 3.2 1B', mb: 773 },
  { key: 'QWEN3_1_7B_INST_Q4', label: 'Qwen3 1.7B', mb: 1057 },
  { key: 'QWEN3_5_2B_MTP_Q4_K_M', label: 'Qwen3.5 2B', mb: 1330 },
  { key: 'QWEN3_4B_INST_Q4_K_M', label: 'Qwen3 4B', mb: 2497 },
] as const;

export type LlmKey = (typeof LLM_CANDIDATES)[number]['key'];

/** The Prof's model, chosen in Phase 0 (docs/technical-decisions.md). */
export const LLM_MODEL: LlmKey = 'QWEN3_5_2B_MTP_Q4_K_M';

export const ASR_MODEL = 'WHISPER_EN_BASE_Q8_0'; // 82 MB, English only
export const VAD_MODEL = 'VAD_SILERO_5_1_2'; // 1 MB
// Supertonic 3 (127 MB): in the test of all the app's sentences it skips far fewer words than the
// English Supertonic of Phase 0 (11 suspicious sentences out of 239 instead of 49). See docs/phase-3.md.
export const TTS_MODEL = 'TTS_MULTILINGUAL_SUPERTONIC3_Q8_0';
/** The voice used up to the first version of Phase 3: it is deleted from the phone. */
export const TTS_MODEL_VECCHIO_FILE = '_supertonic-q8_0.gguf';

export const WHISPER_CONFIG = {
  audioFormat: 'f32le',
  strategy: 'greedy',
  language: 'en',
  translate: false,
  noTimestamps: true,
  suppressBlank: true,
  suppressNst: true,
  temperature: 0.0,
  vadParams: {
    threshold: 0.35,
    minSpeechDurationMs: 200,
    minSilenceDurationMs: 300,
    maxSpeechDurationS: 30.0,
    speechPadMs: 400,
  },
} as const;

/**
 * For speaking: Whisper also gives the words with their confidence (0–1), so a word
 * heard with difficulty is marked "almost right".
 */
export const WHISPER_CONFIG_PARLATO = { ...WHISPER_CONFIG, noTimestamps: false, tokenTimestamps: true } as const;

export const TTS_CONFIG = { ttsEngine: 'supertonic', language: 'en', voice: 'F1' } as const;
