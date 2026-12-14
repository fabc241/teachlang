# Phase 7 — B2 level

Status: **built**. As for A2 and B1, the level is complete (course, practice, games) and waiting for review:
**C1 starts only after the B2 has been reviewed.**

## What's there

### B2 Course (`src/content/levels/b2.ts`)
5 units, 17 lessons, 153 exercises (choice, complete, translate, reorder), as in the other levels.

| Unit | Lessons (grammar card) |
|---|---|
| 1. Habits and changes | I used to do it (used to, be used to, get used to) · I've been waiting for an hour (have been + -ing) · Verbs without -ing (know, want, belong…) |
| 2. Regrets and hypotheses | If I had known… (third conditional and mixed conditional) · If only! (wish, if only) · I should have… (should have, could have, must have) · Unless, as long as (unless, as long as, in case) |
| 3. The future and practical life | This time tomorrow (will be + -ing, will have + participle) · I'm getting my hair cut (have something done) · Give up, put off and the others (phrasal verbs) |
| 4. News and opinions | Despite everything (although, despite, in spite of, whereas) · It is said that… (it is said that, is said to) · He admitted… (suggest, admit, refuse, remind…) · My sister, who… (non-defining relative clauses, "il che" = which) |
| 5. Conversing politely | Could you tell me…? (indirect questions) · …, isn't it? (question tags) · So, too, enough (so, such, too, enough) |

The 4 B2 cards the Prof already used became the lesson explanations; **13 new ones** were written
in `src/content/schede/b2.ts`, with tables of phrasal verbs, reporting verbs and question tags.
The Prof also uses them to answer: the 20 doubts of the test bench still find the right card.
Small fix in the Prof: the word "so" counts only when it is in quotes (in Italian "non so" triggered it
for nothing).

### B2 Practice
- **Listening** (`src/content/ascolto/b2.ts`): 5 sets, one per unit, 9 exercises each (3 dictations, 3 "listen and
  choose", a dialogue with 3 questions): Giulia getting used to London, the job interview gone wrong, at the mechanic's,
  the museum theft, at the information desk.
- **Speaking** (`src/content/parlato/b2.ts`): 5 sets, 6 sentences to read and 3 spoken questions. Some answers are
  free (e.g. "I used to live in *.", "I wish I could *.").
- **Writing** (`src/content/scrittura/b2.ts`): 10 prompts, two per unit (how it was and how it is, a new habit,
  if I could go back, the house rules, in ten years, a week of errands, a piece of news,
  pros and cons, an email asking for information, an evening to tell about). Example texts under 700 characters.

### Games
66 new B2 words (13–14 per unit) and 20 B2 sentences for Spot the mistake.

### Path and placement test
- After passing the last B1 unit, B2 unit 1 unlocks, and the level for the Prof and the games becomes B2.
- Someone who comes out **B2** in the placement test sees **"Start from level B2"**: A1, A2 and B1 are marked as passed.
  Someone who comes out C1 or C2 reads that the course currently goes up to B2.
- One more B2 question in the placement test (present perfect continuous): there are now 9, as for B1.

```
Level  Units  Lessons  Exercises  Cards  Listening  Speaking  Writing  Placement questions
A1     2      9        81         9      4          4         6        8
A2     5      17       153        17     5          5         10       8
B1     5      17       153        17     5          5         10       9
B2     5      17       153        17     5          5         10       9
C1     0      0        0          3      0          0         0        9
C2     0      0        0          0      0          0         0        8
```

## Tests
- `npm run valida`: **no problems**. TypeScript and lint clean. Automatic tests: **1349 passing** (new: the
  B2 course has 5 units with its practice, after B1 you move on to B2, someone who comes out B2 in the placement test starts
  from the first B2 lesson).
- **Web preview** (iPhone size): placement test as a B2 student (right up to B2, "I don't know" above) →
  result **B2**, "Start from level B2" → course with A1, A2 and B1 passed and the 5 B2 units; "Next
  lesson" on Today is the first B2 one; first lesson: card and first exercise right; Listening list with the
  "B2 · Upper intermediate" section; no errors in the console.
- **Voice** (`SOLO=B2 … tools/eval/voce-controllo.ts`): 509 B2 sentences and words read by the app's voice and
  listened back by Whisper, 26 suspicious. Four were rewritten and rechecked: "In Naples" heard as "enables"
  (now "When I lived in Italy"), the name "Luke" heard as "loop" (now "Dan"), "It's cold today" heard as "called"
  (now "It's very hot today"), the word "lend" heard as "land" (now "slowly"). The others are not lost words:
  Whisper's American spelling (neighbours → neighbors, centre → center, apologised → apologized, mum → mom),
  numbers in digits (eight hundred → 800), words that sound the same (whether/weather, too/2, by/bye, steal/steel).
- **iPhone 13**: Release version built, installed and launched. Not yet tried by hand on the phone.

## Known limits
- **A1 still has only 2 units**.
- Text correction, measured on the 40 B1 and B2 errors from Spot the mistake (`tools/eval/report-scrittura-caccia.md`):
  the Prof alone found 27/40, and 5 corrections had the wrong past-simple explanation.
  With the new B1/B2 rules (`src/ai/regole.ts`) it finds **38/40**, all correct and with the verified explanation.
  Left to the Prof, which misses them: "very hot to drink" (too) and "my parents" for "i parenti" (relatives).
- The C1–C2 placement questions do not have a course behind them yet.

## To review
1. The **B2 lessons** on the iPhone: tone, difficulty, translations, accepted answers (if a correct answer
   is marked wrong, it can be added).
2. The **13 new cards** (Course → lesson, or Prof → cards).
3. The **B2 Practice**: at least one Listening, one Speaking and one Writing.
4. The **placement test** as a B2 student: does it send you to the first B2 lesson?
