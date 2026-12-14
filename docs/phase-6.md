# Phase 6 — Games, medals and streaks

Status: **built**, to be tried by hand on the iPhone (play at least one round of every game).

## What's there
**Games tab**: 6 games, each with its record and number of rounds. Every round is worth 0 to 100;
at the end you see stars, points earned (1–5 points, more if you play well) and any new medals,
then **Play again** or **Done**. The games only use the words and sentences of the units you have reached.

| Game | How to play | Score |
|---|---|---|
| **Word Memory** | 6 English–Italian pairs to find. If the voice is downloaded, the English cards are spoken | 100 with 8 moves or fewer, −10 for every extra move (minimum 10) |
| **Hangman** | 3 English words, hint in Italian, at most 6 mistakes | Words guessed and mistakes |
| **Flash sentence** | 90 seconds: put the words of as many sentences as possible back in order (Clear, Skip) | 20 per right sentence (5 sentences = 100) |
| **Quick listening** | 8 words said by the English voice, pick the translation out of 4 | 10 if you answer within 2 s, then less (minimum 5) |
| **Tongue twisters** | 3 tongue twisters to say into the microphone, with a tip on the sound; you can retry | The average of the speaking scores (Phase 4) |
| **Spot the mistake** | 8 sentences with an error: tap the wrong word | Sentences right first time; you see the corrected sentence, the explanation and the card to review |

Quick listening and Tongue twisters ask to download the voice or Whisper if they are missing (as in Phases 3 and 4).

**Medals** (22): first lesson, every finished unit, streaks of 3/7/30 days, goal reached 1 and 10
times, 100/500/1000 points, listening and speaking exercises, written texts, "you tried every game" and one
for each game (100 in Memory, Hangman, Flash sentence, Tongue twisters and Spot the mistake; 90 in Quick listening).
You see them all, with how much is missing, on the **Medals** page. When you earn one it appears at the end of the
lesson, game, text or exercise set.

**Today**: below the daily goal there are the **7 days of the week** (filled = goal reached,
ring = you did something) and the **medals** (how many you have and the latest 5).

## The content (`src/content/giochi/a1.ts`)
- **73 words** for Memory, Hangman and Quick listening (35 from unit 1, 38 from unit 2). A test checks
  that each one really appears in the course sentences.
- **8 A1 tongue twisters** (th, sh/s, h, r/l, v/w, f, short/long i…), with translation and tip in Italian.
- **27 Spot the mistake sentences** with typical Italian errors (she have, I have 25 years, a engineer,
  two child…). The tests check that each sentence has only one error and that the corrected sentence has no errors
  according to the Phase 5 rules. When the sentence can be corrected in two ways ("We is in London" → "We are" or
  "He is") the other word counts too.
- **Flash sentence** uses the sentences of the "reorder" exercises and the card examples of 3 to 8 words:
  29 sentences with unit 1 only, 42 with both.

## Tests
- Automatic tests: **438 passing** (12 groups; new: `__tests__/giochi.test.ts`, `__tests__/medaglie.test.ts`).
  TypeScript and lint clean.
- **Web preview** (iPhone size): played to the end Memory, Hangman, Flash sentence (also with
  time running out), Spot the mistake (with the "A hundred points" medal at the end); Quick listening and Tongue twisters with simulated voice and
  Whisper; Today with the week and the medals; Medals page. No errors in the console.
- **Voice on the Mac** (`SOLO=giochi node --import ./tools/eval/risolvi-ts.mjs tools/eval/voce-controllo.ts`):
  181 sentences read by the English voice and listened back by Whisper. 4 to listen to:
  - "son" understood as "Sun" (same sound, fine);
  - "My name is Giulia." written "Julia" (Whisper writes the name the English way, the voice is right);
  - "Red lorry, yellow lorry" understood as "Red-Lory": even said perfectly it would have scored 75, so
    **it was replaced** with "Laura reads a long red letter to Larry." (0 problems).
- **iPhone 13**: app built in Release and installed; ran the automatic speaking test
  (`scuolainglese://parlato/prova`), which now also tries every tongue twister said correctly and with one word missing:
  - **8/8 tongue twisters said correctly → 100**, 1.4–1.6 s to understand them;
  - with one word missing: 83–89 (4 above the 85 threshold, so "right" even with a word missing: they are long
    sentences, 8–9 words). In the game the score still drops, from 100 to 83–89;
  - the speaking-exercise sentences as in Phase 4 (71/76 cases as expected overall; the only non-tongue-twister
    case is the same as before, a1-par-2-e5).

## Known limits
- **The Phase 5 rules recognise 14 of the 27 Spot the mistake errors**: the others (e.g. "She are my friend")
  are found by the Prof when correcting texts. In the game it does not matter: the error is hand-written.
- There are 73 words and 42 flash sentences: playing often they repeat. They grow by themselves with new levels.
- Tongue twisters use the speaking score: as in Phase 4, Whisper sometimes understands a similar word.
- The streak (days in a row) grows with any activity of the day, games included, as before.
