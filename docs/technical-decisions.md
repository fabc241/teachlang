# Technical decisions — Phase 0

Status: **done** — measured on a Mac M4 and an iPhone 13.

## Platform
- Expo SDK 58 app (React Native 0.88) + `@qvac/sdk` 0.26 + `react-native-bare-kit` 0.17, JavaScriptCore engine on iOS (it can also be signed with a free Apple ID).
- Prebuild added `@qvac/fabric-ios`, `@qvac/asr-ggml-ios`, `@qvac/tts-ggml-ios` (+ the Android equivalents, required by the worker bundle).
- ✅ The app **builds for iPhone** (Debug `iphoneos` build, unsigned) with LLM + Whisper + TTS linked.
- ⚠️ No iOS simulator runtime is installed on this Mac.
- Environment note: `pod install` needs `LANG=en_US.UTF-8` on this Mac.

## 1. The "Prof" (LLM) — results on the Mac M4

Test: 20 typical doubts of Italian students (A1→C2), answers in Italian ([full report](../tools/eval/report.md)).

| Model | Size | Mac speed | Quality of "from memory" explanations |
|---|---|---|---|
| Llama 3.2 1B | 0.77 GB | 54 tok/s | ❌ Wrong almost every time ("since and for are past-tense verbs", "an means I") |
| Qwen3 1.7B | 1.06 GB | 39 tok/s | ❌ Good format, rules often wrong ("I am married since 2010" given as a correct example) |
| Qwen3.5 2B | 1.33 GB | 32 tok/s | ⚠️ Better, but gets a/an wrong and invents exceptions |
| Qwen3 4B | 2.50 GB | 17 tok/s | ⚠️ The best, but still serious errors ("a/an depends on gender", "He has 40 years") |

**Conclusion:** no model that fits on an iPhone is reliable as a teacher answering "from memory".

### Experiment: answers based on a verified grammar card
We gave the model the correct grammar card for the topic (5 cases where all of them had been wrong) — [report](../tools/eval/report-schede.md).

- All three (Qwen3 1.7B, Qwen3.5 2B, Qwen3 4B) give the **right rule** in 5 cases out of 5.
- Small errors remain in the **Italian translations** of the examples ("I am 20 → Sono 20 anni") and a few out-of-place examples → solved by putting already-translated examples in the cards and asking the model to use those.

## 2. Voice and transcription — results on the Mac M4

Chain: sentence → Supertonic voice → WAV file → Whisper base EN.

| | Result |
|---|---|
| Loading voice / Whisper | 13.6 s / 4.3 s (first time) |
| Voice generation | ~0.3 s per 3 s of audio (44.1 kHz) |
| Transcription | 0.4–0.9 s per sentence |
| Accuracy | 5/5 sentences transcribed 100% (synthetic, clean voice) |

The app's PCM→WAV converter (`src/ai/wav.ts`) is verified: Whisper reads the files it produces correctly.
Still to verify on the iPhone: accuracy with a **real Italian voice** speaking English.

## 3. Results on the iPhone 13 (A15, 3.8 GB RAM) — Release build, automatic test
Full log: [benchmark-iphone13.log](benchmark-iphone13.log).

| Measurement | Result |
|---|---|
| Qwen3.5 2B download (1.33 GB, Wi‑Fi) | 356 s (~6 min) |
| Loading Qwen3.5 2B into memory | 30 s the first time |
| Qwen3.5 2B — first word | **~5 s** (prompt reading: 35–60 tok/s) |
| Qwen3.5 2B — writing speed | **7–10 tok/s** (complete answer 15–23 s) |
| Voice: download + loading | 66 s (first time) |
| Voice: generation | **0.4 s per 3 s of audio** |
| Whisper: download + loading | 23 s (first time) |
| Whisper: transcription | **1.2 s per sentence**, 3/3 perfect (synthetic voice) |
| Prof + voice + Whisper loaded together | ✅ no crash; ~1 GB still free for the app |
| Qwen3 4B (2.5 GB) | ❌ loads but runs at **0.2 tok/s** (10 min per answer): not enough memory |

Quality on the phone: as on the Mac, the answer without a card contains an error ("I have 20 years old"); the one with the since/for card is correct, with the right translations.

## Decision
1. **The Prof answers from a library of written and verified grammar cards** (in Italian, with already-translated examples). The app finds the right card for the question (search with QVAC embeddings/RAG) and the model explains it in its own words. The same cards serve as the explanations in the Course lessons: one piece of content, two uses.
2. **LLM model: Qwen3.5 2B** (1.33 GB). Qwen3 4B discarded: unusable on an iPhone with 4 GB.
3. **Wait for the first word (~5 s):** in Phase 2 it is reduced with a shorter system prompt, prefill/KV-cache of the fixed prompt (supported by the SDK) and a "The Prof is thinking…" animation; answers appear word by word.
4. **Voice:** Supertonic EN Q8 (instant). **Transcription:** Whisper base EN + VAD (1.2 s). They can stay loaded together with the Prof.
5. **AI-generated exercises:** only on controlled schemas (from cards and vocabulary lists) with automatic checks; the hand-written course stays the foundation.
6. **Download for the user:** about **1.7 GB**, ~8 minutes on Wi‑Fi → a "Download your teacher" screen with progress, done only once; the Course works before that too, without AI.

## Still to verify (Phase 4)
Transcription accuracy with a **real Italian voice** speaking English.
