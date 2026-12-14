# La correzione dei testi (Mac, Qwen3.5 2B, con schema JSON)

Stessa strada dell'app: prompt della correzione → modello → controlli dell'app (`src/ai/scrittura.ts`).

| Misura | Risultato |
|---|---|
| JSON valido al primo tentativo | 8/8 (100%) |
| JSON valido dopo il secondo tentativo | 8/8 |
| Errori trovati | 20/31 (65%) |
| … e corretti nel modo giusto | 17/31 (55%) |
| Correzioni in più (da leggere: errori veri non previsti o correzioni sbagliate?) | 0 |
| Correzioni del modello scartate dai controlli dell'app | 0 |
| Errori trovati solo dalle regole dell'app (il modello non li aveva visti) | 3 |
| Spiegazioni verificate (dalle regole) | 10/20 |
| Spiegazioni del Prof (secondo passaggio): JSON valido | 7/7 testi |
| Tempo per il testo corretto (media) | 1.1 s · 42 token |
| Tempo per le spiegazioni del Prof, quando servono (media) | 0.9 s |

## I testi

### 301. (C2) voto 7 · trovati 2/3

> Would you mind to wait a moment? My sister loves jazz and so does I. We would like to enquiry about your summer courses.

Testo corretto: _Would you mind waiting a moment? My sister loves jazz and so does I. We would like to enquire about your summer courses._

- you mind ✗ to wait → ✓ waiting a — In inglese si dice "waiting" per esprimere un'azione in corso, non "to wait" che indica un'azione futura o un'opinione. _(spiegazione del modello)_
- like to ✗ enquiry → ✓ enquire about — Enquiry (o inquiry) è il nome, il verbo è enquire (o inquire): I am writing to enquire about the course. _(spiegazione verificata)_ [c2-registro]

Consiglio: Da ripassare: Formale e informale: la stessa cosa in due modi. Poi riscrivi il testo e fallo correggere di nuovo.

**Mancati:** My sister loves jazz and so does I

### 302. (C2) voto 8 · trovati 2/4

> The more I work, the more tired am I. However hard is the exam, I will pass it. The man whom car was stolen called the police. It is no use to cry about it.

Testo corretto: _The more I work, the more tired I am. However hard is the exam, I will pass it. The man whom the car was stolen called the police. It is no use to cry about it._

- more tired ✗ am I → ✓ I am  — In inglese si usa il verbo 'to be' con il soggetto 'I' seguito da 'am'. _(spiegazione del modello)_
- man whom ✗ car → ✓ the car was — Si aggiunge 'the' prima di 'car' per specificare quale auto si riferisce nel testo. _(spiegazione del modello)_

Consiglio: Rileggi le correzioni, poi riscrivi il testo e fallo correggere di nuovo.

**Mancati:** However hard is the exam; The man whom car was stolen (trovato, ma corretto in "the car"); It is no use to cry about it

### 303. (C2) voto 7 · trovati 2/4

> She can't swim and neither I can. There is no point to wait here. This book is worth to read. I couldn't help to laugh.

Testo corretto: _She can't swim and neither I can. There is no point to wait here. This book is worth reading. I couldn't help laughing._

- is worth ✗ to read → ✓ reading  — Per i verbi di azione, si usa il gerundio (ingregio) invece del to-infinitivo. _(spiegazione del modello)_
- couldn't help ✗ to laugh → ✓ laughing  — Per i verbi di azione, si usa il gerundio (ingregio) invece del to-infinitivo. _(spiegazione del modello)_

Consiglio: Rileggi le correzioni, poi riscrivi il testo e fallo correggere di nuovo.

**Mancati:** neither I can; no point to wait

### 304. (C2) voto 7 · trovati 3/4

> We took a two-days trip to the mountains. She is a very kind-hearts woman. The children giggled quiet in the back. He barely didn't see the sign.

Testo corretto: _We took a two-day trip to the mountains. She is a very kind-hearted woman. The children giggled quietly in the back. He barely didn't see the sign._

- took a ✗ two-days → ✓ two-day trip — Nell'aggettivo composto il nome resta singolare: a three-hour flight, a five-year-old boy (senza -s). _(spiegazione verificata)_ [c2-composti]
- a very ✗ kind-hearts → ✓ kind-hearted woman — Perché si usa il participio passato 'hearted' per descrivere una persona, non il sostantivo 'heart'. _(spiegazione del modello)_
- children giggled ✗ quiet → ✓ quietly in — Perché 'quietly' è un modo di dire per 'in silenzio', mentre 'quiet' è un sostantivo che indica uno stato o un luogo. _(spiegazione del modello)_

Consiglio: Da ripassare: Gli aggettivi composti. Poi riscrivi il testo e fallo correggere di nuovo.

**Mancati:** barely didn't see

### 305. (C2) voto 7 · trovati 3/4

> The new law will effect many families. It was an historical victory for the team. Two thieves stole the bank last night. All employees must comply with to the rules.

Testo corretto: _The new law will affect many families. It was a historical victory for the team. Two thieves stole the bank last night. All employees must comply with the rules._

- law will ✗ effect → ✓ affect many — Affect è il verbo (influenzare), effect è il nome (effetto): The weather will affect the match, The medicine had a good effect. _(spiegazione verificata)_ [c2-confondibili]
- It was ✗ an → ✓ a historical — "An" si usa davanti a un suono vocalico (an apple, an hour), "a" davanti a un suono consonantico (a car, a university). _(regola, non visto dal modello)_ [a1-articoli]
- comply with ✗ to the → ✓ the rules — Dopo can, must, should, will… il verbo va senza "to": I can come, I must work. _(spiegazione verificata)_ [a2-modali]

Consiglio: Da ripassare: Parole che si confondono; Gli articoli: a, an, the; Can, must e have to. Poi riscrivi il testo e fallo correggere di nuovo.

**Mancati:** an historical victory (trovato, ma corretto in "a"); stole the bank

### 306. (C2) voto 7 · trovati 3/4

> There was a big increase of the unemployment. I never dwell about it. The lack of money are a problem. He abides to the rules.

Testo corretto: _There was a big increase in the unemployment. I never dwell about it. The lack of money is a problem. He abides by the rules._

- big increase ✗ of → ✓ in the — Dopo rise, increase, fall, drop e decline si usa in: a rise in prices, an increase in unemployment. _(spiegazione verificata)_ [c2-nominalizzazione]
- of money ✗ are → ✓ is a — In inglese si dice così. _(spiegazione del modello)_
- He abides ✗ to → ✓ by the — Questi verbi formali vogliono una preposizione fissa: comply with (rispettare), abide by (attenersi a). _(spiegazione verificata)_ [c2-verbi-formali]

Consiglio: Da ripassare: Lo stile dei giornali: i nomi al posto dei verbi; Verbi e preposizioni nello scritto formale. Poi riscrivi il testo e fallo correggere di nuovo.

**Mancati:** increase of the unemployment (trovato, ma corretto in "in"); dwell about it

### 307. (C2) voto 7 · trovati 3/4

> Dear Mr Brown, I am writing for to ask about my order. I look forward to hear from you. The parcel is late, however I will wait until Friday. Yours faithfully, Anna Rossi.

Testo corretto: _Dear Mr Brown, I am writing to ask about my order. I look forward to hearing from you. The parcel is late, but I will wait until Friday. Yours faithfully, Anna Rossi._

- am writing ✗ for to → ✓ to ask — In inglese si dice "to" dopo "writing" per esprimere l'intenzione di scrivere. _(spiegazione del modello)_
- forward to ✗ hear → ✓ hearing from — Dopo look forward to il verbo va in -ing (qui to è una preposizione): I'm looking forward to seeing you. _(spiegazione verificata)_ [b1-gerundio-infinito]
- is late, ✗ however → ✓ but I — However non unisce due frasi con la virgola: serve but (The plan is expensive, but it is worth it) oppure un punto e virgola prima di however. _(regola, non visto dal modello)_ [c2-argomentare]

Consiglio: Da ripassare: Doing o to do? Verbo + -ing o to; Costruire un argomento. Poi riscrivi il testo e fallo correggere di nuovo.

**Mancati:** Yours faithfully

### 308. (C2) voto 8 · trovati 2/4

> I am not agree with this idea. Much I like her, I don't trust her. The more cars there are, more pollution we have. In the final analysis, I think the benefits outweights the risks.

Testo corretto: _I do not agree with this idea. Much I like her, I don't trust her. The more cars there are, more pollution we have. In the final analysis, I think the benefits outweigh the risks._

- ✗  am → ✓  do not — Con i verbi come agree, know, understand il negativo si fa con do not, non con be: I do not agree, She does not know. _(regola, non visto dal modello)_ [c2-understatement]
- the benefits ✗ outweights → ✓ outweigh the — In inglese si dice 'outweigh' quando qualcosa supera l'altro in importanza o gravità. _(spiegazione del modello)_

Consiglio: Da ripassare: Dire meno per dire di più: l'understatement. Poi riscrivi il testo e fallo correggere di nuovo.

**Mancati:** Much I like her; more pollution we have
