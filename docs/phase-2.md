# Phase 2 — The Prof (AI teacher on the phone)

Status: **done**, to be tried on the iPhone.

## What's there
- **"Download your teacher"**: the first time, the Prof has to be downloaded (Qwen3.5 2B, 1.3 GB, only once). Progress is shown in MB and it can be cancelled.
- **Chat with the Prof** (Prof tab → "Write your question", or one of the suggested questions). The Prof answers in Italian, with the English words, and the answer appears word by word. While waiting for the first word you see "The Prof is thinking…"; the red button stops the answer.
- **Explanation level** (A1–C2) chosen on the Prof page and saved.
- **31 grammar cards** (A1 9, A2 10, B1 8, B2 4, C1 3): besides the course ones, cards for the most common doubts of Italian speakers. They are also on the Prof page, grouped by level.
- Works **without internet**: model, cards and questions stay on the phone.

## How the Prof answers
1. The app looks for the right grammar card for the question (Italian and English keywords; words in quotes count more).
2. The model writes a short explanation (2-4 sentences) using **only** that card.
3. Below it, the app adds **examples** and a **typical error copied from the card**, chosen among those closest to the question, and the link to the full card.
4. Follow-up questions ("give me another example", "I didn't understand") stay on the same topic.
5. If there is no card (or the question is not about English), the Prof **does not answer from memory**: it says so and suggests questions it knows.

Why it works this way: in Phase 0 the small model's "from memory" answers were often wrong. Even starting from the card, when the model rewrites examples and errors it sometimes gets them wrong; copying them from the card makes that part always right.

## Speed
- The model is loaded only when you open the Prof; if you leave for more than 2 minutes (or put the app in the background) the memory is freed.
- Each level's system prompt is prepared in advance and saved (cache), and only the needed part of the card goes to the model: this way the first word arrives sooner.

### Measurements
| | Mac M4 | iPhone 13 (successful runs) |
|---|---|---|
| Loading the model | 4 s | 14–21 s (the first question after opening the app) |
| From question to first word, model already loaded | 1.5 s | 8–14 s |
| Writing speed | 30 tokens/s | 7–13 tokens/s (an answer in 5–10 s) |

**Hands-on test on the phone (10 December, 5 questions):** all finished, at 9–10 tokens/s.
- First question (model to load): loading 13–20 s, first word after 20–28 s.
- Following questions (model already loaded): first word after 13–14.5 s, complete answer in about 20 s.

In the runs launched remotely, instead, about half ended with memory almost exhausted and the Prof
extremely slow (0.3–1 tokens/s): with the phone in hand this did not happen. The app saves the timing of each answer in
`Documents/prof-tempi.log` on the phone (numbers only, no text).

Already reduced: context 2048 tokens (enough), no copies of the prompts in RAM (`cacheRamMib: 0`),
only the useful part of the card goes to the model. Ready but switched off: named cache + `seedFrom`
(`STRATEGIA` in `src/ai/qvac.ts`), first word in 0.5 s on the Mac but less stable on the phone.

## The 20-doubt test bench
`tools/eval/report-prof.md` contains the Prof's 20 answers (on the Mac, same model and same settings as the phone), to be read.

- **The right card: 20 out of 20** (the restaurant in Rome: no card, fixed answer).
- **Examples and typical error shown below: always right** (copied from the card).
- **Explanation written by the model** (after the fix of 10 December, see below): 1 wrong sentence out of 20 answers
  (no. 10: "fare una domanda" listed among the uses of "do"; the card below says "ask a question").
  No. 14 is not wrong but not very useful ("the card does not mention…"); no. 9 is a little imprecise.
  Before the fix there were 4 wrong sentences (no. 1, 10, 14, 18).

### Fix: no wrong sentences quoted as correct
On the phone the Prof wrote: For example, "You are Italian?" means "Sei italiano?". That is exactly the error
the card shows right below. Cause: we were also sending the model the line "Typical error: "You are Italian?"
is wrong…" and the small model copied it as an example. Now:
1. no wrong sentence reaches the model any more (the typical error is shown only by the app);
2. a check removes from the explanation every sentence that quotes a wrong form from the card without saying
   it is wrong (with "non", "sbagliato", "invece", "attenzione"…). If nothing is left, the card's rule is
   shown. The check only covers the errors written in the card: an English sentence
   invented by the model, but different from those, is not recognised.
- Level: A1/A2 explanations are simple; C1 ones use technical terms.

## Fixing the content
- Cards: `src/content/schede/` (`a1.ts`, `a2.ts`, `b1.ts`, `b2.ts`). `chiavi` = words the Prof uses to find the card; `domande` = suggested questions.
- The Prof's prompt: `src/ai/prof.ts`
- After a change: `npm test` checks that the 20 doubts find the right card and that every suggested question finds its own card again.
- To rerun the test bench on the Mac: `node --import ./tools/eval/risolvi-ts.mjs tools/eval/prof-eval.ts`
