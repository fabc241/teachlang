# Phase 5 — AI-corrected writing and new exercises

Status: **built**, to be tried by hand on the iPhone (write a few texts of your own and do a few sets of new exercises).

## What's there
- **Practice → Writing**: 6 A1 prompts (3 per unit: introducing yourself, a friend, a message to a classmate;
  your family, your room, a photo) plus **free text**. Every prompt has ideas, useful words and an example
  to look at if you do not know how to start. From 5 words to 700 characters; a text in Italian is rejected.
- **The correction**: while the Prof works you see the corrected text being written. Then:
  - the **mark** (3–10, computed by the app from the errors per 10 words: no errors = 10);
  - your text with the errors **struck through in red** and the correction **in green**, numbered;
  - for each error the **explanation** and the link to the **grammar card to review**;
  - the whole corrected text and the **advice** ("To review: …");
  - **Rewrite** (back to your text) or **Done**. Points: 10 the first time (+5 with a mark of 8 or more), then 5.
- **Practice → New exercises**: pick the unit and the type (mixed, multiple choice, complete, translate,
  reorder). The Prof writes new sentences, the app checks them and makes 6 exercises out of them; 2 points per answer right
  first time. If there are not enough good sentences, the missing exercises come from the lessons (it says so).
  At the end you see the sentences used, each with **Report** if there is an error (it stays in the log on the phone:
  `Documents/esercizi-ia-segnalati.log`).
- **Privacy**: everything on the phone. The writing log (`Documents/scrittura-tempi.log`) has numbers only,
  never your text.

## How the correction works (`src/ai/scrittura.ts`, `src/ai/regole.ts`)
The small model often gets explanations and advice wrong (Phases 0 and 2), so we ask it for one thing only:
1. **The model rewrites the text** changing only the wrong words (JSON answer `{testoCorretto}` with
   the schema: the JSON is always valid). A second attempt if something goes wrong.
2. **The app compares** your text and the corrected one word by word: every difference is an error.
   It discards "corrections" that change nothing, synonyms and wrong forms; if the model
   rewrote the whole text, it is not used.
3. **Hand-written rules** (35, verified on all the course's correct sentences: 0 false alarms) find the
   typical Italian errors (I have 25 years, a engineer, she have, two child, italian…) even when the
   model does not see them, and give the **verified explanation**.
4. Only for errors no rule knows does the model write a short explanation, marked
   "Explanation written by the Prof: it may be wrong".
5. Mark and advice are computed by the app. If the model does not answer, the rules remain ("I only checked
   the most common errors").

## How the new exercises work (`src/ai/eserciziIA.ts`, `src/ai/italiano.ts`)
1. The model writes 4 simple sentences (English + translation) on one of the unit's grammar cards.
2. The app discards sentences that are: too short or long, with errors (the same rules), with more than one word never seen
   in the course, already in the course, or with **wrong Italian** (see below).
3. **Back-translation**: another call translates the Italian into English; if the same sentence does not come back, it is discarded.
4. The exercises are built by the app, "right by construction": the words to complete are am/is/are, a/an,
   this/these, his/her, plurals; the wrong multiple-choice sentences are typical errors (This apples,
   I have 25 years, Where you are from?).

**The model's Italian** was the biggest problem ("Questo penna", "Quelli libri", "Ci è una infermiera
nel ospedale", "Sono cinque anni", "Il mio fratello", "Sono da Francia", "Lei è fredda", "Questa libbra"):
back-translation checks the meaning, not the grammar. The Italian check verifies gender and
number agreement, apostrophes and articles (il uomo, la infermiera), possessives with the article, calques from English and
non-existent words (with a hand-written basic Italian vocabulary). On the course's 1094 Italian sentences:
0 false alarms.

## Tests on the Mac
**Correction** (`tools/eval/scrittura-eval.ts`, texts written with known errors):

| | 20 texts | 10 new texts (written after the first rules) |
|---|---|---|
| Valid JSON | 20/20 at the first attempt | 10/10 |
| Errors found and corrected properly | 43/44 (98%) | 18/19 in the first round → 19/19 |
| Wrong (extra) corrections | 0 | 0 |
| Verified explanations | 43/43 | 9/18 in the first round → 18/19 |
| Time on the Mac | 2.4 s per text | 2.5 s |

Honesty note: after the first round on the 10 new texts, rules were added (invented pasts, modals, days…)
seen precisely in those texts, so the "19/19" is better than it will be with truly new texts. The automatic
test rechecks the model's saved answers every time: at least 95% found, 0 wrong corrections.

**New exercises** (`tools/eval/esercizi-eval.ts`, 2 units × 5 types, last round before the latest rules):
JSON 70/70; 160 sentences written, 112 discarded (Italian 54, back-translation 29, new words 12, duplicates 10…);
37 new exercises + 23 from the course; 26 s for 6 exercises on the Mac. All the sentences, good and discarded, are in
`tools/eval/report-esercizi.md`.

## On the iPhone 13 (automatic test `scuolainglese://scrittura/prova`, 10 December)

| Measurement | Result |
|---|---|
| Correction of 6 texts | 10/11 expected errors found, 0 wrong corrections |
| Time to correct a text | 10–14 s (27 s for the first, with model loading) |
| 6 new exercises, unit 1 | 91 s: 3 new + 3 from the course |
| 6 new exercises, unit 2 | 107 s: 4 new + 2 from the course |

## Known limits
- **New exercises are slow on the phone (1.5–2 minutes)**: the model writes about 16 sentences to
  keep 4–6, and the iPhone writes 7–13 words per second. It could be shortened (fewer sentences → more exercises
  from the course): to be decided after hands-on testing.
- A slightly odd sentence can still get through (e.g. "I have a doctor to see"): the **Report** button
  is there to collect them.
- The correction may miss an error that needs the previous sentence (e.g. "Marco is my friend. Her sister…").
