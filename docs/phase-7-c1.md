# Phase 7 — C1 level

Status: **built**. As for A2, B1 and B2, the level is complete (course, practice, games) and waiting for review:
**C2 starts only after the C1 has been reviewed.**

## What's there

### C1 Course (`src/content/levels/c1.ts`)
5 units, 17 lessons, 153 exercises (choice, complete, translate, reorder), as in the other levels.

| Unit | Lessons (grammar card) |
|---|---|
| 1. Adding emphasis | Never seen anything like it! (inversion after never, rarely, not only) · What I need is… (cleft sentences: What I need is…, It was… who) · Of course I know! (emphatic do and did, at all, by far) |
| 2. Preferences and hypotheses | I'd rather not (would rather, would prefer) · It's time… (It's time + past, as if) · If I had known, formal style (Had I known, Should you need, Were it not for, But for) · I insist that he come (the English subjunctive) |
| 3. Predicting and narrating | It's bound to happen (bound to, likely to, unlikely to) · I was about to go out (was going to, was about to, was supposed to, would) · Having finished… (participle clauses: Having finished, Not knowing) |
| 4. Arguing with precision | It needs doing by tomorrow (advanced passive: being told, should have been done, got stolen, needs fixing) · Words that go together (collocations: take effect, meet a deadline, heavy rain) · Moreover, nevertheless (formal linking words) · It seems that… (hedging: seem, tend to, to some extent, arguably) |
| 5. The nuances of language | It costs an arm and a leg (idioms) · I don't know how you put up with it (three-word phrasal verbs) · Happy, unhappy, happiness (prefixes and suffixes) |

The 3 C1 cards the Prof already used (inversion, would rather, subjunctive) became lesson explanations
and moved to their own file, `src/content/schede/c1.ts`, where **14 new ones** were written, with tables of
collocations, idioms, three-word phrasal verbs and prefixes and suffixes.
The Prof also uses them to answer: every new card has a suggested question that finds it again, and the 20 doubts of the test
bench still find the right card.

### C1 Practice
- **Listening** (`src/content/ascolto/c1.ts`): 5 sets, one per unit, 9 exercises each (3 dictations, 3 "listen and
  choose", a dialogue with 3 questions): the new restaurant, the shared kitchen, the trip to Scotland, a work
  meeting, the noisy neighbour.
- **Speaking** (`src/content/parlato/c1.ts`): 5 sets, 6 sentences to read and 3 spoken questions. The answers are
  free within a structure (e.g. "What I love most about my city is *.", "Had I known, I would have *.").
- **Writing** (`src/content/scrittura/c1.ts`): 10 prompts, two per unit (a review, an important person,
  a letter of complaint, advice to a friend, the city in twenty years, a misadventure, a short essay, a
  work report, an informal email, learning a language). Example texts under 500 characters.

### Games
65 new C1 words (12–14 per unit, none already used in the other levels) and 20 C1 sentences for Spot the mistake.

### Path and placement test
- After passing the last B2 unit, C1 unit 1 unlocks, and the level for the Prof and the games becomes C1.
- Someone who comes out **C1** in the placement test sees **"Start from level C1"**: the units from A1 to B2 are marked as passed.
  Someone who comes out C2 reads that the course currently goes up to C1.
- The placement test already had 9 C1 questions: they were not changed. Three lesson sentences were identical to placement
  questions: they were changed, so someone who takes the test does not meet the same sentences again.

```
Level  Units  Lessons  Exercises  Cards  Listening  Speaking  Writing  Placement questions
A1     2      9        81         9      4          4         6        8
A2     5      17       153        17     5          5         10       8
B1     5      17       153        17     5          5         10       9
B2     5      17       153        17     5          5         10       9
C1     5      17       153        17     5          5         10       9
C2     0      0        0          0      0          0         0        8
```

## Tests
- `npm run valida`: **no problems**. TypeScript and lint clean. Automatic tests: **1644 passing** (new: the
  C1 course has 5 units with its practice, after B2 you move on to C1, someone who comes out C1 in the placement test starts
  from the first C1 lesson).
- **Web preview** (iPhone size): placement test as a C1 student (right up to C1, "I don't know" on C2) →
  result **C1**, "Start from level C1" → course with A1, A2, B1 and B2 passed and the 5 C1 units; "Next
  lesson" on Today is the first C1 one; first lesson: card and first exercise right; Listening list with the
  "C1 · Advanced" section; no errors in the console.
- **Voice** (`SOLO=C1 … tools/eval/voce-controllo.ts`): 397 C1 sentences and words read by the app's voice and
  listened back by Whisper, 14 suspicious. Five were rewritten and rechecked (now Whisper understands them all):
  "It was in 2010 that we met" heard as "in Tweet on 10" (now "in Paris"), "Were I you" heard as "Where are you"
  (now the answer read is "If I were you, I would accept"), "everyone be informed" heard as "being formed"
  (now "everyone be told"), "next month" heard as "next months" (now "in March"), the word "extent" heard as
  "extend" (removed from the games). The others are not lost words: Whisper's American spelling (apologise → apologize,
  neighbour → neighbor, cancelled → canceled, any more → anymore) and Sara heard as Sarah.
- **iPhone 13**: Release version built, installed and launched. Not yet tried by hand on the phone.

## Known limits
- **A1 still has only 2 units**.
- **C1 errors in Writing correction** (`tools/eval/report-scrittura-caccia-c1.md`, the 20 Spot the mistake
  sentences in 5 texts). First measurement, with the Prof only: **13 out of 20** found, with about 7 of the 13 explanations wrong
  or confused (e.g. for *will → is likely* it said "you say will for the future, not is"). 18 C1 rules were added in
  `src/ai/regole.ts` (inversion, What I need is, does speak, would rather, it's time, as if, Had I known, likely,
  would in the past, Having finished, Not knowing, needs cutting, heavy rain, in addition to being, an arm and a leg,
  come up with / run out of, im- il- ir- prefixes, kindness) and the who (*my brother who*) and should have (*should have been*) rules were widened.
  Second measurement: **20 out of 20**, all with the verified explanation, no extra corrections.
  Caveat: the rules were written on these same sentences, so 20/20 is the expected maximum; on C1 errors
  written differently the result will be lower. The B1/B2 (38/40) and normal-text (43/44, 19/19) measurements
  stayed the same, and the tests check that the rules flag no errors in any correct course sentence.
- The C2 placement questions do not have a course behind them yet.

## To review
1. The **C1 lessons** on the iPhone: tone, difficulty, translations, accepted answers (if a correct answer
   is marked wrong, it can be added).
2. The **14 new cards** (Course → lesson, or Prof → cards), especially idioms and collocations.
3. The **C1 Practice**: at least one Listening, one Speaking and one Writing.
4. The **placement test** as a C1 student: does it send you to the first C1 lesson?
