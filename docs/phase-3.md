# Phase 3 — Listening (the English voice on the phone)

Status: **done**; the voice was changed after the test on the iPhone (see "Pronunciation fix").

## What's there
- **English voice on the phone** (Supertonic 3, 127 MB, downloaded only once). A woman's voice for sentences
  and, in dialogues, a man's voice and a woman's voice. It works without internet and plays even with the phone on silent.
- **Practice → Listening**: 4 sets for A1 (2 for unit 1, 2 for unit 2), 9 exercises each:
  - **Dictation**: you listen to a sentence and write it. As for translations, capitals and punctuation do not count,
    and one wrong letter in a long word is "almost right".
  - **Listen and choose**: which sentence did you hear, what does it mean, which is the right answer.
  - **Dialogue**: a short dialogue with two voices and three questions. After the last question the dialogue
    text appears with its translation, and every line can be replayed.
  - The audio starts by itself; the big button repeats it, the **tortoise** repeats it more slowly.
  - Every finished set gives points like a lesson (10, +5 without errors) and stars.
- **"Listen" button** (speaker) next to English sentences: examples, typical errors and new words
  in the grammar cards (so in the lessons too), examples and typical error in the Prof chat, the word of the day.
  If the voice is not downloaded yet, the button asks whether to download it.
- **In the course exercises**: after checking, there is a speaker next to the right sentence (only if the
  voice is already downloaded: the lessons work without it too).
- **Voice speed** (Settings and the Listening page): Slow, Normal, Fast, with "Try the voice".

## Speed
| Choice | Voice speed | Notes |
|---|---|---|
| Slow | 0.75 | for the first listens |
| Normal (default) | 0.9 | a little slower than a native speaker |
| Fast | Normal audio played at 1.1× | like a native speaker |

Slow and Normal slow down naturally (it is not "stretched" audio). Generated faster than 0.9 the voice
skips words, which is why Fast speeds up the Normal audio (the pitch of the voice does not change).
The tortoise replays the same audio at 75%.
To hear the speeds on the Mac: `tools/eval/results/voce/` (F1 = woman, M1 = man).

## Pronunciation fix (after the test on the iPhone)
In the test the woman's voice said "How are you?" instead of "How old are you?" and the man's voice
"ty-five" instead of "twenty-five". They were not text errors: the first voice (English Supertonic, 252 MB)
skips a word now and then. To find them all, `tools/eval/voce-controllo.ts` has the voice read every sentence
in the app (listening exercises, card examples and words: 325 sentences) and has Whisper listen back, flagging
missing or different words.

| Suspicious sentences (out of 239, Normal speed) | |
|---|---|
| English Supertonic (before) | 49 |
| English Supertonic with more generation steps | 46 |
| **Supertonic 3 (now)** | **11**, almost all false alarms from Whisper (Italian names, British spelling) |

Changes:
- **new Supertonic 3 voice**: it says "How old are you?" and "twenty-five" at every speed; it is half the size
  (127 MB). It is downloaded once; the old voice and its audio are deleted from the phone automatically;
- the "a / b" pairs in the cards (e.g. "man / woman") are read as two sentences, one after the other: read
  together the voice sometimes skipped the second word;
- words in brackets are read without the brackets ("the phone (that) I bought"): the voice used to skip them;
- Fast no longer generates at 1.05 (there "Tom isn't at home" became "Tom is at home") but speeds up Normal.

Still to be checked by ear with the woman's voice at Normal speed (Whisper hears them differently, it may be Whisper's mistake):
"We aren't English." (heard "We add English."), "He's as old as me." (heard "He says old as me.");
at Slow speed: "Good morning! I'm your teacher. My name is Emma Clark." (heard with an extra "I'm morning").
To rerun the check: `node --import ./tools/eval/risolvi-ts.mjs tools/eval/voce-controllo.ts`
(also `VELOCITA=lenta`, or a word to check only the sentences containing it).

## Timings
Measured with the first voice. On the Mac Supertonic 3 generates about 2 times more slowly (49 s instead of 26 s for
9 minutes of audio): on the iPhone the first sentence will arrive a little later; audio already heard stays instant.

| | Mac M4 | iPhone 13 |
|---|---|---|
| Loading the voice (already downloaded) | 0.7–1 s | ~1.2 s per voice |
| Generation | 0.25 s per 5–7 s of audio | 4.1 s per 29 s of audio (12 sentences) |
| **From request to first word, voice to be loaded** | — | **1.6 s** |
| Audio for a whole set prepared in advance | — | 6.8 s (while doing the first exercise) |
| **Sentence already heard (cached)** | — | **5 ms** |

How these timings are reached:
- every generated sentence is saved as an audio file on the phone: the second time it plays straight away;
- when opening a listening set, the audio for all the exercises is prepared while you do the first one;
- only one voice at a time is in memory (about 300 MB): preparation first does all the sentences of the
  woman's voice, then those of the man's voice, so the voice changes only once;
- the voice is freed from memory after 3 minutes unused and when the app goes to the background.

iPhone measurements taken remotely (10 December, 2 openings of the first set). The voice was already on the phone
from the Phase 0 test (then: download + first load 66 s). Whether the sound comes out well from the loudspeaker
can only be checked with the phone in hand.

The app saves the timings in `Documents/voce-tempi.log` on the phone (numbers only, no text).

## To be judged by ear
1. **Clarity** of the woman's voice and the man's voice.
2. **Speed**: is "Normal" right? Are the three choices too close or too far apart?
3. **Pronunciation**: if a word sounds wrong, report it: it can be spelled differently for the voice only.

## Fixing the content
- Listening exercises: `src/content/ascolto/a1.ts` (dialogues at the top of the file). After a change the voice
  re-reads the new sentence by itself.
- Interface texts: `src/i18n/it.ts` (sections `voce` and `ascolto`).
- `npm test` checks the WAV file header, that every dictation accepts its own sentence, that the options are
  valid and that a dialogue's text appears only after the last question.
- Voice test bench on the Mac: `node --import ./tools/eval/risolvi-ts.mjs tools/eval/voce-eval.ts`
