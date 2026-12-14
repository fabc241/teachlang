# Phase 4 — Speaking (the phone listens to your voice)

Status: **built**, to be tried with a real voice on the iPhone.

## What's there
- **Practice → Speaking**: 4 sets for A1 (2 for unit 1, 2 for unit 2), 9 exercises each:
  - **Read aloud** (6 per set): you read an English sentence; the app tells you which words it understood.
    With the speaker you first hear how it is said (if the English voice is downloaded).
  - **Answer aloud** (3 per set): the voice asks a question ("What's your name?"), a hint in
    Italian says what to answer ("Di' come ti chiami." — "Say your name."), you answer by speaking. Different answers count
    ("My name is Sarah." / "I'm Sarah."), with your own name or age.
- **How to use it**: tap the microphone and speak. Recording stops by itself 2 seconds after you
  stop speaking (or when you tap again). After about a second you see the result, without "Check".
- **The result**: each word of the sentence is coloured — **green** right, **orange** almost (a similar
  word, e.g. "book" instead of "books", or said unclearly), **red underlined** to repeat
  (missing or another word). Below: "I heard: «…»" and, for the wrong words, what the app heard.
  At the bottom: "Words understood: 80 out of 100".
- **Right from 85 out of 100.** One skipped word in a 4–6-word sentence is not enough (e.g. "How are you?"
  instead of "How old are you?"); in a long sentence it is, but the word stays marked.
- **Try again**: if it is not right you can retry straight away (it counts as an error for the stars), or continue:
  the exercise goes back to the end, as in the lessons. Every finished set gives points like a lesson.
- **Privacy**: everything happens on the phone. The recording is deleted as soon as it is transcribed; the timing
  log (`Documents/parlato-tempi.log`) contains numbers only.
- **Download**: "Download voice recognition", 83 MB, only once (English Whisper base + VAD).
- **Memory**: Whisper is loaded when entering a speaking set and freed when leaving, together with the English
  voice; also when the app goes to the background.

## How the score works (`src/ai/scoring.ts`)
1. Whisper transcribes the recording (on the phone) and also says how sure it is of each word.
2. Correct sentence and transcription become lists of words without capitals and punctuation, with contractions
   expanded (I'm = I am) and numbers in words (Whisper writes "25", the sentence says "twenty-five").
3. The two lists are aligned word by word; extra words (e.g. "uh") cost no points.
4. Score = right words / words in the sentence (orange ones count half).

## Test on the Mac (`tools/eval/parlato-eval.ts`, 21 recordings)
The recordings are made with two Mac voices: **Alice** (Italian: reads English with a very strong Italian
accent, stronger than a real student) and **Daniel** (English). Whisper is the same as in the app.

| Cases | As expected |
|---|---|
| Right sentence, English voice | 2/2 (100 out of 100) |
| Right sentence, strong Italian accent | 4/7 — in the other 3 Whisper really heard different words: "How old are you" → "I will dare you", "home" said without the h → "song", "Two" not heard |
| Sentence said halfway (skipped word, skipped article, wrong plural, skipped negation) | 4/4, with the right word marked |
| Different sentence | 2/2 |
| Spoken answers (name, age, "I'm from Italy", full form) | 4/4 right, 1/1 off-topic rejected |
| Silence | 1/1 ("I didn't hear anything") |

**Total: 18/21.** The 3 "errors" are pronunciations really far from English: flagging them is the right behaviour.
The real test is with a real Italian voice.

## On the iPhone 13 (automatic test, 10 December)
`scuolainglese://parlato/prova`: the English voice reads every speaking sentence (correct, and without the second
word), Whisper transcribes it on the phone and the score is computed. The Prof had been loaded first with a
question: during the test **Prof (1.3 GB) + English voice + Whisper were in memory together**.

| Measurement | Result |
|---|---|
| Sentences and answers said correctly | **36/36** with 100 out of 100 |
| Sentences with a skipped word | **23/24** flagged (below 85) |
| Loading Whisper (already downloaded) | 0.4 s, while the first sentence is read |
| From the end of the sentence to the result | **1.1–1.8 s** (median 1.4 s) |
| Memory with Prof + voice + Whisper | ✅ no app crash in 60 transcriptions |

The case not flagged: "They **from** Spain." was transcribed "They **are** from Spain.". Whisper now and then
"fixes" missing little grammar words (are, a, the): **an error like that can slip through**. Wrong or missing
content words, on the other hand, are caught.

Still to be tried by hand: the real microphone, the microphone permission on first use, automatic end of
recording and real pronunciation.

## To try with a real voice
1. Read a few sentences **well**: they must come out green (85 or more). If a word said well comes out red or
   orange, note which one.
2. Read a sentence **skipping a word** or getting one wrong: it must be flagged.
3. **Answer aloud** with your name and age.
4. Does the recording stop by itself at the right moment? (Not too early if you pause, not too late.)
5. Does it still work in a noisy room (TV, street)?

## Fixing the content
- Exercises: `src/content/parlato/a1.ts`. In the accepted answers * matches any word (a name),
  # a number. Contractions and full forms count the same.
- Interface texts: `src/i18n/it.ts`, section `parlato`.
- `npm test` checks the score (contractions, numbers, missing words, answers with * and #), that every
  example answer is accepted and that an off-topic answer is not, and when recording stops.
- `SOLO=parlato node --import ./tools/eval/risolvi-ts.mjs tools/eval/voce-controllo.ts`: the English voice reads
  all 45 speaking sentences correctly (checked at Normal and Slow speed: no skipped words).
