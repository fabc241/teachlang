# Phase 7 — C2 level

Status: **built**. As for the other levels, C2 is complete (course, practice, games) and waiting for review.
With C2 the course covers every level in the plan (A1 stays at 2 units).

## What's there

### C2 Course (`src/content/levels/c2.ts`)
5 units, 17 lessons, 153 exercises (choice, complete, translate, reorder).

| Unit | Lessons (grammar card) |
|---|---|
| 1. Register and politeness | How do I say it? (formal and informal words) · I was wondering if… (I was wondering, would you mind, I'm afraid) · Me too! (so do I, neither do I, do so, if so) |
| 2. Advanced structures | However hard I try (however, no matter, much as, be that as it may) · The more… the more… (the more…, nowhere near as, twice as) · The author I'm talking about (whose, to whom, sentential which, reduced relative clauses) · It's no use insisting (it's no use, there's no point, can't help + -ing) |
| 3. Describing and narrating with style | A three-hour flight (compound adjectives) · Stroll, mutter, peek (precise verbs) · Absolutely exhausted (absolutely, bitterly, barely, hardly) |
| 4. Words and nuances | Affect or effect? (commonly confused words) · Don't count your chickens (proverbs) · Complying with the rules (comply with, abide by, account for, dwell on) · Newspaper style (a rise in, a lack of) |
| 5. Arguing and persuading | Sure, but… (Granted, while it is true, on balance) · Not bad! (British understatement) · Dear Madam… (formal letters and emails) |

17 new cards in `src/content/schede/c2.ts`, each with keys and a suggested question that finds it again for the Prof.

### C2 Practice
- **Listening** (`ascolto/c2.ts`): 5 sets of 9 exercises (3 dictations, 3 "listen and choose", a dialogue with 3 questions): the reception desk, the marathon, the mountain trip, the stolen bag, the radio debate.
- **Speaking** (`parlato/c2.ts`): 5 sets, 6 sentences to read and 3 spoken questions.
- **Writing** (`scrittura/c2.ts`): 10 prompts, two per unit (asking a favour, saying no politely, learning with consistency, a place worth visiting, a scene, a journey, a piece of news, a proverb, a short essay, a formal letter).

### Games
64 new C2 words (none already used in other levels) and 20 C2 sentences for Spot the mistake.

### Path
After passing the last C1 unit, C2 unlocks and the level becomes C2. Someone who comes out C2 in the placement test starts from the first C2 lesson (A1–C1 marked as passed). The placement test already had 8 C2 questions: not changed.

```
Level  Units  Lessons  Exercises  Cards  Listening  Speaking  Writing
C1     5      17       153        17     5          5         10
C2     5      17       153        17     5          5         10
```

## Tests
- `npm run valida`: no problems. TypeScript and lint clean. Automatic tests: **1938 passing** (new: C2 course, C1 → C2 transition, C2 placement, C2 rules).
- **Web preview** (iPhone size): with A1–C1 passed the Course shows the C2 level with its 5 units; first lesson: card and first exercise right; no errors in the console.
- **Voice** (`SOLO=C2 … voce-controllo.ts`): 435 sentences and words, 32 suspicious. Almost all are Whisper spellings or homophones (enquire → inquire, practise → practice, centre → center, home-made → homemade, queue → "Q", peeked → peaked). One was a word really lost ("that it is not extreme" without "it"): rewritten as "that this is not extreme". "On balance" is heard as "Unbalance" in two sentences (probably a Whisper limit at the start of a sentence): to be confirmed by ear.

## Known limits
- **C2 Writing correction**: 18 C2 rules were added in `src/ai/regole.ts` (would you mind + -ing, neither + auxiliary, I'm afraid that, enquiry/enquire, the more… the most, however hardly, it's no use + -ing, three-hour flight, can't hardly, glance/gaze, affect/effect, rob/steal, comply with, a rise in, writing to enquire, however as a conjunction, I am not agree). Together with whose and look forward to (already there) they cover all 20 C2 Spot the mistake sentences, with the verified explanation. Caveat: the rules were written on these same sentences, so 20/20 is the expected maximum; on C2 errors written differently the result will be lower. The measurement with the Prof on the phone was not redone. The tests check that the rules flag no errors in any correct course sentence nor in 25 correct sentences similar to the errors.
- **Measurement on new C2 errors** (`tools/eval/report-scrittura-caccia-c2.md`: 8 texts with 31 errors written differently from Spot the mistake, with only the rules and the Prof on the Mac): **20 out of 31 (65%)** found, 17 (55%) corrected properly, no extra corrections. Explanations verified by the rules: 10 out of 20; the others from the model, some weak ("In English you say it like this"). Wrong cases: "comply with to the rules" is explained with the modal-verb rule; "an historical" becomes "a historical" (historic was needed); "whom car" becomes "whom the car". Missed: so does I, neither I can, no point to wait, no use to cry, However hard is the exam, barely didn't see, stole the bank, dwell about, Yours faithfully with Mr Brown, Much I like her, the more… more.
- **Rules added after the measurement** (13 new: so/neither with the right auxiliary and inversion, no point/no use to + verb, however + adjective, barely didn't, stole the bank → robbed, dwell on, Yours faithfully/sincerely, Much as, the more… the more, historic, whose/whom, and others extended). Same 31 errors: 31/31 found (before 20/31). Texts written while tuning the rules (`testi-caccia-c2-bis.json`): 32/32. **Never-seen texts** (`testi-caccia-c2-ter.json`, 24 errors): 22/24 (92%) found, 21/24 (88%) corrected properly. Missed: "is not like" (but "It is not like him" is correct, too risky a rule) and "neither do I eat fish" (doubtful sentence). With "whose I told" the model writes "that", which is acceptable. The test on the course's correct sentences stays clean (1938 tests).
- A1 still has only 2 units.
- Some sets of accepted answers are large (free translations): if a correct answer is marked wrong, it can be added.
- "Very exhausted" is presented as wrong (absolutely is the usual choice): it is a style rule, not a serious error.

## To review
1. The C2 lessons on the iPhone: tone, difficulty, translations.
2. The 17 cards (especially understatement, proverbs, commonly confused words).
3. At least one C2 Listening, Speaking and Writing.
4. The placement test as a C2 student.
