# Phase 7 — B1 level

Status: **built**. As for A2, the level is complete (course, practice, games) and waiting for review:
**B2 starts only after the B1 has been reviewed.**

## What's there

### B1 Course (`src/content/levels/b1.ts`)
5 units, 17 lessons, 153 exercises (choice, complete, translate, reorder), like A1 and A2.

| Unit | Lessons (grammar card) |
|---|---|
| 1. Experiences | Have you ever been there? (ever, never, been/gone) · Just, already, not yet (just, already, yet) · Yesterday or so far? (present perfect or past simple) · How long? (since and for) |
| 2. Stories | I was doing… (past continuous) · It had already happened (past perfect) · Even though, however, so (although, however, so, during/while) |
| 3. Advice and hypotheses | Maybe… (may, might, could, must be) · If it rains… If I had… (first and second conditional) · You should… (should, ought to, had better) |
| 4. The world around us | It was built… (passive) · The person who… (who, which, that, whose, where) · In general (when "the" is not needed) |
| 5. Speaking and understanding each other | He said that… (reported speech) · Doing or to do? (-ing or to) · Make or do? · False friends |

The 8 B1 cards the Prof already used became the lesson explanations; **9 new ones** were written
(ever/never, just/already/yet, past continuous, past perfect, linking words, may/might, should, reported speech,
-ing or to), in `src/content/schede/b1.ts`, with the tables of participles and reported speech. The Prof also uses them
to answer: the 20 doubts of the test bench still find the right card.

### B1 Practice
- **Listening** (`src/content/ascolto/b1.ts`): 5 sets, one per unit, 9 exercises each (3 dictations, 3 "listen and
  choose", a dialogue with 3 questions): a trip to Japan, the wallet lost on the bus, Emma who cannot
  sleep, the castle guide, Sara's message.
- **Speaking** (`src/content/parlato/b1.ts`): 5 sets: 6 sentences to read and 3 spoken questions.
- **Writing** (`src/content/scrittura/b1.ts`): 10 prompts, two per unit (experiences, a message to a faraway
  friend, a day to forget, how we met, if I won the lottery, advice to a friend,
  my town, an important person, a reported conversation, free time). The example texts stay
  under the 700 characters the app accepts.

### Games
66 new B1 words (13–14 per unit) and 20 B1 sentences for Spot the mistake.

### Path and placement test
- After passing the last A2 unit, B1 unit 1 unlocks and the level for the Prof and the games becomes B1.
- Someone who comes out **B1** in the placement test sees **"Start from level B1"**: A1 and A2 are marked as passed and the
  course starts from the first B1 lesson. Someone who comes out B2 or above reads that the course currently goes up to B1.

```
Level  Units  Lessons  Exercises  Cards  Listening  Speaking  Writing  Placement questions
A1     2      9        81         9      4          4         6        8
A2     5      17       153        17     5          5         10       8
B1     5      17       153        17     5          5         10       9
B2     0      0        0          4      0          0         0        8
C1     0      0        0          3      0          0         0        9
C2     0      0        0          0      0          0         0        8
```

## Tests
- `npm run valida`: **no problems**. TypeScript and lint clean. Automatic tests: **1057 passing** (new: the
  B1 course has 5 units with its practice, after A2 you move on to B1, someone who comes out B1 in the placement test starts from the
  first B1 lesson).
- **Web preview** (iPhone size): placement test as a B1 student (right up to B1, "I don't know" above) →
  result **B1**, "Start from level B1" → course with A1 and A2 collapsed and the 5 B1 units; first lesson: card with
  the table of participles, first exercise right; Listening list with the "B1 · Intermediate" section; no errors
  in the console.
- **Voice** (`SOLO=B1 … tools/eval/voce-controllo.ts`): 517 B1 sentences and words (cards, lesson answers,
  Listening, Speaking, Games) read by the app's voice and listened back by Whisper. 16 suspicious. Three were rewritten and
  rechecked: "the driver had kept it **for** me" heard as "from me" (now "the driver had found it"),
  "English **is** spoken all over the world" heard as "has spoken" (now "These cars are made in Japan."),
  "to forget (forgot, forgotten)" read "forgotten forgotten" (now the forms are in the translation). The others are not
  lost words: Whisper's American spelling (realise → realize, favour → favor, Grey → Gray, Sara → Sarah),
  numbers in digits (five hundred → 500), "asleep" written "a sleep", "Dante" written "Dantie".
- **iPhone 13**: Release version built, installed and launched. Not yet tried by hand on the phone.

## Known limits
- **A1 still has only 2 units**: someone starting from scratch reaches A2 quickly.
- The correction rules (Phase 5) recognise **1 of the 20 B1 errors** in Spot the mistake: in the game it does not matter,
  in text correction these errors must be found by the Prof.
- The B2–C2 placement questions do not have a course behind them yet.

## To review
1. The **B1 lessons** on the iPhone: tone, difficulty, translations, accepted answers (B1 translations have more
   correct ways: if a correct answer is marked wrong, it can be added).
2. The **9 new cards** (Course → lesson, or Prof → cards).
3. The **B1 Practice**: at least one Listening, one Speaking and one Writing.
4. The **placement test** as a B1 student: does it send you to the first B1 lesson?
