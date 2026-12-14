# La correzione dei testi (Mac, Qwen3.5 2B, con schema JSON)

Stessa strada dell'app: prompt della correzione → modello → controlli dell'app (`src/ai/scrittura.ts`).

| Misura | Risultato |
|---|---|
| JSON valido al primo tentativo | 8/8 (100%) |
| JSON valido dopo il secondo tentativo | 8/8 |
| Errori trovati | 22/24 (92%) |
| … e corretti nel modo giusto | 21/24 (88%) |
| Correzioni in più (da leggere: errori veri non previsti o correzioni sbagliate?) | 3 |
| Correzioni del modello scartate dai controlli dell'app | 0 |
| Errori trovati solo dalle regole dell'app (il modello non li aveva visti) | 9 |
| Spiegazioni verificate (dalle regole) | 19/25 |
| Spiegazioni del Prof (secondo passaggio): JSON valido | 3/3 testi |
| Tempo per il testo corretto (media) | 2.7 s · 42 token |
| Tempo per le spiegazioni del Prof, quando servono (media) | 2.0 s |

## I testi

### 501. (C2) voto 8 · trovati 2/3

> Would you mind to pass me the salt? My cousin doesn't eat meat and neither do I eat fish. I'm afraid of we are closed on Sundays. We received your enquiry yesterday.

Testo corretto: _Would you mind passing me the salt? My cousin doesn't eat meat and neither do I eat fish. I'm afraid that we are closed on Sundays. We received your enquiry yesterday._

- you mind ✗ to pass → ✓ passing me — Dopo would you mind serve la forma in -ing: Would you mind opening the window? _(spiegazione verificata)_ [c2-diplomazia]
- I'm afraid ✗ of we → ✓ that we are — I'm afraid è seguito direttamente dalla frase, senza of: I'm afraid that it is not possible (o anche solo I'm afraid it is not possible). _(spiegazione verificata)_ [c2-diplomazia]

Consiglio: Da ripassare: Chiedere e dire no con garbo. Poi riscrivi il testo e fallo correggere di nuovo.

**Mancati:** neither do I eat fish

### 502. (C2) voto 8 · trovati 2/2

> The older he gets, the most stubborn he becomes. However rich he is, he is never happy. Whose is that umbrella? There is no use to wait for him.

Testo corretto: _The older he gets, the more stubborn he becomes. However rich he is, he is never happy. Whose is that umbrella? There is no use waiting for him._

- gets, the ✗ most → ✓ more stubborn — Più… più… si dice the more… the more…: The more you study, the more you learn (more, non most). _(spiegazione verificata)_ [c2-comparativi]
- no use ✗ to wait → ✓ waiting for — Dopo no point si usa in + -ing (o direttamente -ing) e dopo it's no use si usa -ing: There is no point (in) waiting, It's no use crying. _(regola, non visto dal modello)_ [c2-ing-fisse]

Consiglio: Da ripassare: Confronti avanzati: the more… the more; Espressioni fisse con la forma in -ing. Poi riscrivi il testo e fallo correggere di nuovo.

### 503. (C2) voto 5 · trovati 3/3

> It was a two-hours flight and a four-stars hotel. She is a ten-years-old girl with a long-legs dog. I could hardly not hear him.

Testo corretto: _It was a two-hour flight and a four-star hotel. She is a ten-year-old girl with a long-legged dog. I could hardly hear him._

- was a ✗ two-hours → ✓ two-hour flight — Nell'aggettivo composto il nome resta singolare: a three-hour flight, a five-year-old boy (senza -s). _(spiegazione verificata)_ [c2-composti]
- and a ✗ four-stars → ✓ four-star hotel — Nell'aggettivo composto il nome resta singolare: a three-hour flight, a five-year-old boy (senza -s). _(spiegazione verificata)_ [c2-composti]
- is a ✗ ten-years-old → ✓ ten-year-old girl — Nell'aggettivo composto il nome resta singolare: a three-hour flight, a five-year-old boy (senza -s). _(spiegazione verificata)_ [c2-composti]
- with a ✗ long-legs → ✓ long-legged dog — Per descrivere un animale con zampe lunghe si usa il participio passato -ed, non il plurale. _(spiegazione del modello)_
- could hardly ✗ not hear → ✓ hear him — Per esprimere l'opposizione di un verbo si usa la negazione di 'non' prima dell'infinito. _(spiegazione del modello)_

Consiglio: Da ripassare: Gli aggettivi composti. Poi riscrivi il testo e fallo correggere di nuovo.

**In più:** "long-legs" → "long-legged" (Per descrivere un animale con zampe lunghe si usa il participio passato -ed, non il plurale.); "not hear" → "hear" (Per esprimere l'opposizione di un verbo si usa la negazione di 'non' prima dell'infinito.)

### 504. (C2) voto 7 · trovati 2/2

> A gang robbed my laptop at the station. He gazed at the clock for a second and left. The medicine had no affect on him. Rising of prices worries everyone.

Testo corretto: _A gang stole my laptop at the station. He gazed at the clock for a second and left. The medicine had no effect on him. Rising prices worries everyone._

- A gang ✗ robbed → ✓ stole my — Si ruba una cosa (steal) e si deruba una persona o un luogo (rob): Someone stole my phone, He robbed a bank. _(regola, non visto dal modello)_ [c2-confondibili]
- had no ✗ affect → ✓ effect on — Affect è il verbo (influenzare), effect è il nome (effetto): The weather will affect the match, The medicine had a good effect. _(spiegazione verificata)_ [c2-confondibili]
- Rising ✗ of prices → ✓ prices worries — In inglese si dice così. _(spiegazione del modello)_

Consiglio: Da ripassare: Parole che si confondono. Poi riscrivi il testo e fallo correggere di nuovo.

**In più:** "of prices" → "prices" (In inglese si dice così.)

### 505. (C2) voto 6 · trovati 4/4

> There has been a steady fall on temperatures. Employees should comply to the code of conduct. The committee abided with its promise. She keeps dwelling about the past.

Testo corretto: _There has been a steady fall in temperatures. Employees should comply with the code of conduct. The committee abided by its promise. She keeps dwelling on the past._

- steady fall ✗ on → ✓ in temperatures — Dopo rise, increase, fall, drop e decline si usa in: a rise in prices, an increase in unemployment. _(spiegazione verificata)_ [c2-nominalizzazione]
- should comply ✗ to → ✓ with the — Questi verbi formali vogliono una preposizione fissa: comply with (rispettare), abide by (attenersi a). _(spiegazione verificata)_ [c2-verbi-formali]
- committee abided ✗ with → ✓ by its — Questi verbi formali vogliono una preposizione fissa: comply with (rispettare), abide by (attenersi a). _(regola, non visto dal modello)_ [c2-verbi-formali]
- keeps dwelling ✗ about → ✓ on the — Dwell vuole on: dwell on the past (rimuginare sul passato). _(regola, non visto dal modello)_ [c2-verbi-formali]

Consiglio: Da ripassare: Verbi e preposizioni nello scritto formale; Lo stile dei giornali: i nomi al posto dei verbi. Poi riscrivi il testo e fallo correggere di nuovo.

### 506. (C2) voto 7 · trovati 3/3

> Dear Mrs Green, I am writing in order to complain about the service. The food was cold, however the waiter was polite. We look forward to hear your reply. Yours faithfully, John Smith.

Testo corretto: _Dear Mrs Green, I am writing in order to complain about the service. The food was cold, but the waiter was polite. We look forward to hearing your reply. Yours sincerely, John Smith._

- was cold, ✗ however → ✓ but the — However non unisce due frasi con la virgola: serve but (The plan is expensive, but it is worth it) oppure un punto e virgola prima di however. _(regola, non visto dal modello)_ [c2-argomentare]
- forward to ✗ hear → ✓ hearing your — Dopo look forward to il verbo va in -ing (qui to è una preposizione): I'm looking forward to seeing you. _(spiegazione verificata)_ [b1-gerundio-infinito]
- Yours ✗ faithfully → ✓ sincerely John — Con Dear Sir or Madam si chiude con Yours faithfully; con un nome (Dear Mr Brown) si chiude con Yours sincerely. _(regola, non visto dal modello)_ [c2-lettera-formale]

Consiglio: Da ripassare: Costruire un argomento; Doing o to do? Verbo + -ing o to; Lettere e mail formali. Poi riscrivi il testo e fallo correggere di nuovo.

### 507. (C2) voto 8 · trovati 2/3

> My sister is not like spicy food. Much though I try, I can't cook well. The more she practises, better she plays. He is not know the answer.

Testo corretto: _My sister is not like spicy food. Much though I try, I can't cook well. The more she practises, the better she plays. He does not know the answer._

- she practises, ✗ better → ✓ the better she — Più… più… si dice the more… the more…: la seconda parte vuole the anche lei (The more cars, the more pollution). _(regola, non visto dal modello)_ [c2-comparativi]
- ✗  is not know → ✓  does not know the — Con i verbi come agree, know, understand il negativo si fa con do not, non con be: I do not agree, She does not know. _(regola, non visto dal modello)_ [c2-understatement]

Consiglio: Da ripassare: Confronti avanzati: the more… the more; Dire meno per dire di più: l'understatement. Poi riscrivi il testo e fallo correggere di nuovo.

**Mancati:** is not like

### 508. (C2) voto 6 · trovati 4/4

> The man who his car was stolen called the police. This is the woman whose I told you about. It's not worth to complain. There's no point to argue.

Testo corretto: _The man whose car was stolen called the police. This is the woman that I told you about. It's not worth complaining. There's no point in arguing._

- The man ✗ who his → ✓ whose car — In inglese si usa "whose" per indicare chi possiede qualcosa. _(spiegazione del modello)_
- the woman ✗ whose → ✓ that I — In inglese si usa "that" per introdurre una frase relativa. _(spiegazione del modello)_
- not worth ✗ to complain → ✓ complaining  — In inglese si usa il gerundio "complaining" per esprimere un'azione in corso. _(spiegazione del modello)_
- no point ✗ to argue → ✓ in arguing  — Dopo no point si usa in + -ing (o direttamente -ing) e dopo it's no use si usa -ing: There is no point (in) waiting, It's no use crying. _(regola, non visto dal modello)_ [c2-ing-fisse]

Consiglio: Da ripassare: Espressioni fisse con la forma in -ing. Poi riscrivi il testo e fallo correggere di nuovo.

**Mancati:** whose I told (trovato, ma corretto in "that")
