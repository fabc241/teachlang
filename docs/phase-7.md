# Phase 7 — A2 level, placement test and end-of-unit tests

Status: the first part (A2 level) is **built**. As planned, levels are done one at a time:
**B1 starts only after the A2 has been reviewed.**

## What's there

### A2 Course (`src/content/levels/a2.ts`)
5 units, 17 lessons, 153 exercises (choice, complete, translate, reorder), like A1.

| Unit | Lessons (grammar card) |
|---|---|
| 1. My day | Every day (present simple) · Do you…? (do/does) · Always or never? (adverbs of frequency) · What time? (in/on/at) |
| 2. Home and town | There is, there are · Some and any · How much? How many? (much/many) · Where is it? (prepositions of place) |
| 3. Right now | What are you doing? (present continuous) · I see him, I talk to her (me, him, her…) · Can I? Must I? (can, must, have to) |
| 4. Yesterday and last year | Where were you? (was/were) · What did you do? (past simple, did) · Went, saw, bought (irregular verbs) |
| 5. Plans and comparisons | Bigger, the most beautiful (comparatives) · Tomorrow and later (will, going to) · I'd like… (would like) |

The 10 A2 cards the Prof already used became the lesson explanations; **7 new ones** were written
(do/does, frequency, prepositions of place, object pronouns, was/were, irregular verbs, would like),
in `src/content/schede/a2.ts`. The Prof also uses them to answer.

### End-of-unit tests
- At the bottom of every unit there is the **Unit test** row: 10 exercises taken in turn from all the unit's
  lessons, **only once** (if you get one wrong you see the right answer and move on).
- With **at least 7 out of 10** the unit is passed and **the first lesson of the next unit unlocks**. The questions change
  at every attempt.
- The test can also be taken **straight away**, without the lessons: someone who already knows it all skips the unit.
- Points: 20 the first time you pass it, then 5. New **Promoted!** medal (first test passed).
- After passing the last A1 unit, the level for the Prof and the games becomes A2 by itself.
- On **Today** and at the end of the unit's last lesson the next step is the test.
- Locked lessons can still be opened after a confirmation, as before ("First there is the unit 1 test…").

### Placement test
- **On first launch** (no progress) there is the welcome: "Do you already know some English?" → placement test
  or "I'm starting from scratch". It can be retaken at any time from the Course tab or Settings.
- **15 multiple-choice questions**, plus "I don't know". It starts from A2; after a right answer the question is
  from the level above, after a wrong one from the level below. Estimated level = the highest with at least 2 questions
  and at least 60% right. There are 50 questions, 8–9 per level from A1 to C2 (`src/content/ingresso.ts`).
- Result: the level, a sentence, the wrong topics to study. **Start from level A2** marks the
  units of the lower levels as passed (they can always be reviewed) and sets the Prof's level.
  If the result is B1 or above, the app says that the course currently goes up to A2.
- In the Course tab a fully passed level is collapsed ("Level passed · Show").

### Games
73 new A2 words (11–16 per unit) and 21 A2 sentences for Spot the mistake. Units reached through the tests
(or skipped with the placement test) add their words and sentences.

### A2 Practice (added after the first delivery)
- **Listening** (`src/content/ascolto/a2.ts`): 5 sets, one per unit, 9 exercises each (3 dictations, 3 "listen and
  choose", a dialogue with 3 questions): Paul's day, a flat to rent, a phone call, Tom's
  weekend, Julia at the restaurant.
- **Speaking** (`src/content/parlato/a2.ts`): 5 sets, one per unit: 6 sentences to read and 3 spoken questions.
- **Writing** (`src/content/scrittura/a2.ts`): 10 prompts, two per unit (your day, a friend's habits,
  your home, your neighbourhood, a "right now" message, the rules, the weekend, a holiday, plans,
  two cities). A prompt from a level higher than yours is corrected at the prompt's level.
- In the Listening, Speaking and Writing lists the sets are grouped by level ("A1 · Beginner",
  "A2 · Elementary"). They are all unlocked, like the A1 ones: they do not depend on the end-of-unit tests.

### Content check
`npm run valida` prints how much content there is per level and checks that: every exercise has its
instructions in Italian and answers the check accepts; there are no duplicate exercises or repeated ids; every
lesson has its card (of the same level), at least 6 exercises and 3 types; the hand-written Italian
passes the Phase 5 check and the correct English sentences do not trigger the correction rules;
the placement test has at least 8 questions per level, all valid; every unit has at least one Listening set,
one Speaking set and one Writing prompt of the same level. Today: **no problems**.

```
Level  Units  Lessons  Exercises  Cards  Listening  Speaking  Writing  Placement questions
A1     2      9        81         9      4          4         6        8
A2     5      17       153        17     5          5         10       8
B1     0      0        0          8      0          0         0        9
B2     0      0        0          4      0          0         0        8
C1     0      0        0          3      0          0         0        9
C2     0      0        0          0      0          0         0        8
```

## Tests
- Automatic tests: **765 passing** (720 before the A2 Practice; 14 groups; new `__tests__/percorso.test.ts` and `__tests__/valida.test.ts`).
  Among them: a simulated student who knows everything up to a level (from "nothing" to C2) always gets that
  level in the placement test, with 5 different question sequences. TypeScript and lint clean.
- **Web preview** (iPhone size): welcome → placement test as an A2 student (right on A1–A2, "I don't
  know" above) → result **A2** → course with A1 collapsed and the first A2 lesson on Today; A2·1 unit test
  passed 10/10 → unit 2 unlocks, Promoted! medal; pronouns card with the table; Settings.
- **Voice** (`SOLO=A2 … tools/eval/voce-controllo.ts`): 388 A2 sentences and words read by the app's voice and
  listened back by Whisper. 15 suspicious: 2 sentences where the voice swallowed a word ("He's as old as me." →
  "He says old as me."; "next to the bank" → "Next The Bank") were rewritten ("My sister is as tall
  as me.", "next to the park") and rechecked. The others are single words Whisper confuses with
  homophones (tea → "T", sea → "C", read → "red", gym → "Jim", sofa → "so far", bed → "bad") or, for "cup",
  does not transcribe: the audio is there. Worth listening to bed and cup in Memory.
- **A2 Practice voice** (`SOLO=A2-pratica`): 119 sentences, 4 suspicious, no word really lost
  ("cafés" → "cafes", "Sara" → "Sarah"; "in King Street" heard as "and King Street" and "Rome or" heard as
  "Romar": short words linked to the next one).
- **iPhone 13**: Release version built, installed and launched. Not yet tried by hand on the phone.

## Known limits
- **A1 has only 2 units** (those from Phase 1): someone starting from scratch reaches A2 quickly.
- The end-of-unit test uses the lesson exercises, so someone who did the lessons has already seen some of them.
- The B1–C2 placement questions are hand-written but have no course behind them yet: someone who comes out
  B1 or above for now reviews A2, plays, writes and asks the Prof at their level.
- The correction rules (Phase 5) recognise only **4 of the 21 A2 errors** in Spot the mistake: in the game it does not
  matter (the error is hand-written), in text correction these errors must be found by the Prof.

## To review
1. The **A2 lessons** on the iPhone: tone, difficulty, translations, accepted answers.
2. The **placement test**: try it as a beginner and as a good student; does the level seem right?
3. The **7 new cards** (Course → lesson, or Prof → cards).
4. The **A2 Practice**: at least one Listening, one Speaking and one Writing.
