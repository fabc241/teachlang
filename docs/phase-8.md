# Phase 8 — Voice conversation, settings, accessibility

Status: **built**, to be reviewed. After review it will be decided what to do about the limits listed at the bottom.

## What's there

### Voice conversation (Practice → Conversation)
- **10 scenarios**, 2 per level: At the bar, Introducing yourself (A1) · Restaurant, Hotel (A2) · Airport, At the doctor's (B1) ·
  Job interview, A complaint (B2) · Meeting (C1) · Debate (C2). Each has a character, a situation,
  **3 goals** (e.g. "order a drink") and, if you do not know what to say, some **help sentences** in English with translation.
- The loop: **microphone → Whisper → model (Qwen 2B) → voice**. The character opens and closes with hand-written lines.
- The **goals are recognised by the app** (not the AI) from the transcription. The conversation ends with all goals and
  at least 4 exchanges, or at 8 exchanges.
- Every model line goes through **checks** (no Italian, no grammar errors according to the app's
  rules, not too long, does not repeat you or itself). Two attempts, then a hand-written question: the character
  never gets stuck.
- Summary: stars, goals, XP (10 the first time, 5 afterwards, +3 per goal), new medals (3) and **sentences to review**.
- "Download everything" panel (voice → Whisper → Prof) if some models are missing.

### Settings
Daily goal, **level**, voice speed, **models** (space used, delete one by one, unused files,
audio cache), placement test, information and **known limits**, version, reset.

### Accessibility and performance
- Large text (Dynamic Type) capped at 1.5× across the app (wrapper `src/ui/Testo.tsx`, 41 files updated). Later raised: text now follows the larger Accessibility sizes too, with a per-size maximum (see `src/ui/Testo.tsx`).
- VoiceOver labels in Italian; English texts have the `en-US` language (VoiceOver reads them with an English accent).
- Reduced animations if "Reduce Motion" is on.
- Whisper and the voice leave memory while the large model writes (they reload by themselves in 0.4–2.5 s).

## Checks
- `tsc`, `eslint`: clean. `jest`: **15 suites, 1987 tests** (there were 1938).
- Web preview (390×844, simulated engines): scenario list, complete "At the bar" session, summary, settings.
- **Mac, same pipeline as the app** (`tools/eval/roleplay-eval.ts`, report in `tools/eval/report-roleplay.md`): 110 lines,
  98 good at the first attempt, 10 at the second, 2 fallback questions.
- **iPhone 13**, self-test `scuolainglese://conversazione/prova` (At the bar, At the doctor's, Meeting; `roleplay-tempi.log`):
  the conversations complete (3 goals out of 3, 4 exchanges, no fallback lines, no crash).
  Whisper ~1.5 s per sentence, model ~9–10 s, voice 2–8 s.

## Known limits (please read)
1. **Model speed on the phone: cause found and fixed.** In the first self-test the model sometimes wrote at
   0.2–0.3 tokens/s (answers taking 40–100 s); the console showed critical-memory warnings (`TRIM_MEMORY_RUNNING_CRITICAL`)
   during generation. Turning off the conversation cache (`kvCache: false` in `chiediTesto`, `src/ai/qvac.ts`)
   makes the character's answer steady: **8–11 s** every turn (full turn with Whisper and voice ~15–20 s), in 8 turns
   out of 8 across two scenarios. Before the change, freeing only Whisper and the voice during generation was not enough
   (0.4 tokens/s on every turn). Now that is done too, but it was not measured on its own.
   Still to be tried by hand, with the phone unlocked: long conversations and the third scenario (Meeting, C1).
1b. **Slowness of the Prof (chat), 13/12: fixed.** The chat too sometimes dropped to 0.25–1.7 tokens/s (answers taking
   1.5–4 minutes), 4 answers out of 9 in a test series. It was not the cache (`kvCache: false` changed nothing) and
   loading the model entirely into RAM (`loadMode: 'none'`) made it worse: it was memory. llama.cpp reserved 503 MB on the GPU
   to read the prompt 2048 tokens at a time. With `batchSize: 128` (`src/ai/qvac.ts`) it reserves 126 MB, at the same
   speed on the Mac. On the phone, 10 questions in a row: **10 out of 10 fast, 15–18 tokens/s**, complete answer in
   5–10 s (18 s with model loading). The chat now also frees the voice and Whisper before writing; in the test
   they were not in memory, so this part is not measured. The `prof-tempi.log` log now also says what was in memory.
   Test bench on the Mac: `tools/eval/memoria-prof.ts [batchSize]`. The voice conversation benefits too
   (same model): self-test `a1-bar`, 3 turns, model ~3 s per line (before 9–10 s), 16 tokens/s.
2. The small model can be inconsistent or step out of its role; the checks reduce the problem, they do not remove it.
3. Whisper "cleans up" pronunciation: it understands sentences even when said badly. The errors you see are grammar errors, not sound errors.
4. The correction rules have one known false positive ("last week" + present-tense verb in the same sentence).
5. Large text verified only in the web preview, not on the phone.
6. First model load: 15–30 s. If iOS puts the app in the background it frees the models and they reload.
