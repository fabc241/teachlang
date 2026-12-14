# La correzione dei testi (Mac, Qwen3.5 2B, con schema JSON)

Stessa strada dell'app: prompt della correzione → modello → controlli dell'app (`src/ai/scrittura.ts`).

| Misura | Risultato |
|---|---|
| JSON valido al primo tentativo | 10/10 (100%) |
| JSON valido dopo il secondo tentativo | 10/10 |
| Errori trovati | 19/19 (100%) |
| … e corretti nel modo giusto | 19/19 (100%) |
| Correzioni in più (da leggere: errori veri non previsti o correzioni sbagliate?) | 0 |
| Correzioni del modello scartate dai controlli dell'app | 0 |
| Errori trovati solo dalle regole dell'app (il modello non li aveva visti) | 3 |
| Spiegazioni verificate (dalle regole) | 18/19 |
| Spiegazioni del Prof (secondo passaggio): JSON valido | 0/0 testi |
| Tempo per il testo corretto (media) | 0.0 s · 0 token |
| Tempo per le spiegazioni del Prof, quando servono (media) | 0.0 s |

## I testi

### 21. (A1) voto 7 · trovati 2/2

> My name is Elena and I am from Bologna. I am 35 years. I am a teacher in a school. My husband is a engineer.

Testo corretto: _My name is Elena and I am from Bologna. I am 35 years old. I am a teacher in a school. My husband is an engineer._

- am 35 ✗ years → ✓ years old  — L'età si dice "I am 35" oppure "I am 35 years old": "I am 35 years" da solo non si usa. _(spiegazione verificata)_ [a1-presentarsi]
- husband is ✗ a → ✓ an engineer — "An" si usa davanti a un suono vocalico (an apple, an hour), "a" davanti a un suono consonantico (a car, a university). _(spiegazione verificata)_ [a1-articoli]

Consiglio: Da ripassare: Presentarsi: nome ed età; Gli articoli: a, an, the. Poi riscrivi il testo e fallo correggere di nuovo.

### 22. (A1) voto 7 · trovati 2/2

> There is two cats in my house. They are black and white. My cats name are Tom and Lily.

Testo corretto: _There are two cats in my house. They are black and white. My cats names are Tom and Lily._

- There ✗ is → ✓ are two — Con un soggetto plurale il verbo è "are" (o "were"): people are, the keys are, they are. _(spiegazione verificata)_ [a1-to-be]
- My cats ✗ name → ✓ names are —  _(spiegazione del modello)_

Consiglio: Da ripassare: Il verbo essere (to be). Poi riscrivi il testo e fallo correggere di nuovo.

### 23. (A1) voto 10 · trovati 0/0

> Good morning! I'm Davide. I live in Venice with my parents and my sister. We have a small dog.

Testo corretto: _Good morning! I'm Davide. I live in Venice with my parents and my sister. We have a small dog._


Consiglio: Nessun errore: ottimo lavoro! La prossima volta prova a scrivere qualche frase in più.

### 24. (A1) voto 5 · trovati 3/3

> She have a big family. Her brothers is students and her sister work in a shop.

Testo corretto: _She has a big family. Her brothers are students and her sister works in a shop._

- She ✗ have → ✓ has a — Al presente, con he, she, it (e con un nome singolare) il verbo prende la -s: she works, he goes, it has. _(spiegazione verificata)_ [a2-present-simple]
- Her brothers ✗ is → ✓ are students — Con un soggetto plurale il verbo è "are" (o "were"): people are, the keys are, they are. _(spiegazione verificata)_ [a1-to-be]
- her sister ✗ work → ✓ works in — Al presente, con he, she, it (e con un nome singolare) il verbo prende la -s: she works, he goes, it has. _(spiegazione verificata)_ [a2-present-simple]

Consiglio: Da ripassare: Il present simple; Il verbo essere (to be). Poi riscrivi il testo e fallo correggere di nuovo.

### 25. (A2) voto 7 · trovati 2/2

> Last weekend we goed to the sea. The weather was beautiful and we swimmed a lot.

Testo corretto: _Last weekend we went to the sea. The weather was beautiful and we swam a lot._

- weekend we ✗ goed → ✓ went to — È un verbo irregolare: il passato non si fa con -ed (go → went, swim → swam, buy → bought). _(spiegazione verificata)_ [a2-past-simple]
- and we ✗ swimmed → ✓ swam a — È un verbo irregolare: il passato non si fa con -ed (go → went, swim → swam, buy → bought). _(spiegazione verificata)_ [a2-past-simple]

Consiglio: Da ripassare: Il past simple. Poi riscrivi il testo e fallo correggere di nuovo.

### 26. (A1) voto 7 · trovati 2/2

> How old is your sister? She have 12 years. She is very clever and she like the school.

Testo corretto: _How old is your sister? She is 12 years old. She is very clever and she likes the school._

- ✗ She have 12 years → ✓ She is 12 years old  — L'età si dice con il verbo essere: I am 25 (years old), non "I have 25 years". _(spiegazione verificata)_ [a1-presentarsi]
- and she ✗ like → ✓ likes the — Al presente, con he, she, it (e con un nome singolare) il verbo prende la -s: she works, he goes, it has. _(spiegazione verificata)_ [a2-present-simple]

Consiglio: Da ripassare: Presentarsi: nome ed età; Il present simple. Poi riscrivi il testo e fallo correggere di nuovo.

### 27. (A2) voto 6 · trovati 2/2

> I can't to come to the party because I must to work on Saturday.

Testo corretto: _I can't come to the party because I must work on Saturday._

- I can't ✗ to come → ✓ come to — Dopo can, must, should, will… il verbo va senza "to": I can come, I must work. _(spiegazione verificata)_ [a2-modali]
- I must ✗ to work → ✓ work on — Dopo can, must, should, will… il verbo va senza "to": I can come, I must work. _(spiegazione verificata)_ [a2-modali]

Consiglio: Da ripassare: Can, must e have to. Poi riscrivi il testo e fallo correggere di nuovo.

### 28. (A2) voto 10 · trovati 0/0

> My brother is taller than me, but I am older than him. We both like football and music.

Testo corretto: _My brother is taller than me, but I am older than him. We both like football and music._


Consiglio: Nessun errore: ottimo lavoro! La prossima volta prova a scrivere qualche frase in più.

### 29. (A1) voto 6 · trovati 3/3

> Is this your bag? No, is not my bag. My bag is more big and it's colour is red.

Testo corretto: _Is this your bag? No, it is not my bag. My bag is bigger and its colour is red._

- No, ✗ is → ✓ it is not — In inglese il soggetto non si può sottintendere: "è molto bello" si dice "it is very nice". _(regola, non visto dal modello)_ [a1-to-be]
- bag is ✗ more big → ✓ bigger and — Gli aggettivi corti fanno il comparativo con -er, senza more: easy → easier, big → bigger (good → better). _(regola, non visto dal modello)_ [a2-comparativi]
- big and ✗ it's → ✓ its colour — "Its" (senza apostrofo) è il possessivo di una cosa o di un animale; "it's" vuol dire "it is". _(regola, non visto dal modello)_ [a1-possessivi]

Consiglio: Da ripassare: Il verbo essere (to be); Comparativi e superlativi; Aggettivi possessivi e famiglia. Poi riscrivi il testo e fallo correggere di nuovo.

### 30. (A2) voto 6 · trovati 3/3

> In Monday I go at the gym with my friend Paolo. He is very strong and he can lifts heavy things.

Testo corretto: _On Monday I go to the gym with my friend Paolo. He is very strong and he can lift heavy things._

- ✗ In → ✓ On Monday — Con i giorni si usa "on": on Monday, on Sunday morning. _(spiegazione verificata)_ [a2-preposizioni-tempo]
- I go ✗ at → ✓ to the — Con i verbi di movimento (go, come) si usa "to": go to the gym, go to school. Ma: go home. _(spiegazione verificata)_
- he can ✗ lifts → ✓ lift heavy — Dopo can, must, should, will… il verbo resta base, senza -s: she can swim, he must go. _(spiegazione verificata)_ [a2-modali]

Consiglio: Da ripassare: In, on, at con il tempo; Can, must e have to. Poi riscrivi il testo e fallo correggere di nuovo.
