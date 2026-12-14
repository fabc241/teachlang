# Phase 1 — App structure and A1 Course (no AI)

Status: **done**, to be reviewed on the iPhone.

## What's there
- **5 tabs:** Today, Course, Practice, Games, Prof. Games and the Prof (questions) arrive in later phases; meanwhile the Prof shows the grammar cards.
- **Progress** saved on the phone: points, day streak, completed lessons with stars, daily goal (Settings from the cog on Today).
- **Lesson** = grammar card + 9 exercises. Wrong exercises go back to the end until they are all right.
- **4 exercise types:** multiple choice, complete the sentence, translate from Italian, put the words in order.
- **Mixed review** (Practice): 10 random exercises from the lessons already done.
- **Content:** level A1, unit 1 "Piacere!" (5 lessons) and unit 2 "Persone e cose" (4 lessons): 9 grammar cards, 81 exercises.

## Points and stars
| | Points |
|---|---|
| New lesson | 10, +5 if without errors |
| Repeated lesson | 5 |
| Review | 1 per answer right at the first attempt |

Stars: 3 with at least 90% right at the first attempt, 2 from 60%, otherwise 1.

## How written answers are checked
- Capitals, accents, punctuation and extra spaces do not count.
- Short forms count like the full ones: I'm = I am, isn't = is not, he's = he is / he has.
- A typo in one word ("Itlay", "yuo") is accepted, with the right spelling shown in green. It is **not** accepted when the wrong letter changes the grammar (a/an, is/his, this/these, plurals like "boxs" or "womens").
- In "complete the sentence" the word to write is the topic of the lesson: there every letter counts.

## Fixing the content
- Exercises: `src/content/levels/a1.ts`
- Grammar cards: `src/content/schede/a1.ts` (words between `==` are highlighted)
- Interface texts: `src/i18n/it.ts`

After a change, `npm test` checks that every exercise is solvable and complete.
