# La correzione dei testi (Mac, Qwen3.5 2B, con schema JSON)

Stessa strada dell'app: prompt della correzione → modello → controlli dell'app (`src/ai/scrittura.ts`).

| Misura | Risultato |
|---|---|
| JSON valido al primo tentativo | 8/8 (100%) |
| JSON valido dopo il secondo tentativo | 8/8 |
| Errori trovati | 31/31 (100%) |
| … e corretti nel modo giusto | 30/31 (97%) |
| Correzioni in più (da leggere: errori veri non previsti o correzioni sbagliate?) | 0 |
| Correzioni del modello scartate dai controlli dell'app | 0 |
| Errori trovati solo dalle regole dell'app (il modello non li aveva visti) | 14 |
| Spiegazioni verificate (dalle regole) | 23/31 |
| Spiegazioni del Prof (secondo passaggio): JSON valido | 6/6 testi |
| Tempo per il testo corretto (media) | 2.7 s · 42 token |
| Tempo per le spiegazioni del Prof, quando servono (media) | 1.8 s |

## I testi

### 301. (C2) voto 7 · trovati 3/3

> Would you mind to wait a moment? My sister loves jazz and so does I. We would like to enquiry about your summer courses.

Testo corretto: _Would you mind waiting a moment? My sister loves jazz and so do I. We would like to enquire about your summer courses._

- you mind ✗ to wait → ✓ waiting a — Dopo would you mind serve la forma in -ing: Would you mind opening the window? _(spiegazione verificata)_ [c2-diplomazia]
- and so ✗ does → ✓ do I — Dopo so e neither l'ausiliare si accorda con il soggetto che segue: so do I, so does he, neither do they. _(regola, non visto dal modello)_ [c2-ellissi]
- like to ✗ enquiry → ✓ enquire about — Enquiry (o inquiry) è il nome, il verbo è enquire (o inquire): I am writing to enquire about the course. _(spiegazione verificata)_ [c2-registro]

Consiglio: Da ripassare: Chiedere e dire no con garbo; Non ripetere: ellissi e sostituzione; Formale e informale: la stessa cosa in due modi. Poi riscrivi il testo e fallo correggere di nuovo.

### 302. (C2) voto 7 · trovati 4/4

> The more I work, the more tired am I. However hard is the exam, I will pass it. The man whom car was stolen called the police. It is no use to cry about it.

Testo corretto: _The more I work, the more tired I am. However hard the exam is, I will pass it. The man whose car was stolen called the police. It is no use crying about it._

- more tired ✗ am I → ✓ I am  — In inglese si usa l'ordine soggetto-verbo per i verbi di stato come 'am'. _(spiegazione del modello)_
- However ✗ hard is the exam → ✓ hard the exam is I — Dopo however e no matter how l'ordine è aggettivo + soggetto + verbo: However hard the exam is, I will pass it. _(regola, non visto dal modello)_ [c2-concessive]
- The man ✗ whom car → ✓ whose car was — Per dire "di cui" con un possessore si usa whose + nome: The man whose car was stolen called the police. _(spiegazione verificata)_ [c2-relative]
- no use ✗ to cry → ✓ crying about — Dopo no point si usa in + -ing (o direttamente -ing) e dopo it's no use si usa -ing: There is no point (in) waiting, It's no use crying. _(regola, non visto dal modello)_ [c2-ing-fisse]

Consiglio: Da ripassare: Per quanto… (frasi concessive); Le frasi relative avanzate; Espressioni fisse con la forma in -ing. Poi riscrivi il testo e fallo correggere di nuovo.

### 303. (C2) voto 6 · trovati 4/4

> She can't swim and neither I can. There is no point to wait here. This book is worth to read. I couldn't help to laugh.

Testo corretto: _She can't swim and neither can I. There is no point in waiting here. This book is worth reading. I couldn't help laughing._

- and neither ✗ I can → ✓ can I  — Dopo neither (e so) l'ausiliare viene prima del soggetto: neither can I, so do they. _(regola, non visto dal modello)_ [c2-ellissi]
- no point ✗ to wait → ✓ in waiting here — Dopo no point si usa in + -ing (o direttamente -ing) e dopo it's no use si usa -ing: There is no point (in) waiting, It's no use crying. _(regola, non visto dal modello)_ [c2-ing-fisse]
- is worth ✗ to read → ✓ reading  — Per i verbi di azione, si usa il gerundio (ingregio) invece del to-infinitivo. _(spiegazione del modello)_
- couldn't help ✗ to laugh → ✓ laughing  — Per i verbi di azione, si usa il gerundio (ingregio) invece del to-infinitivo. _(spiegazione del modello)_

Consiglio: Da ripassare: Non ripetere: ellissi e sostituzione; Espressioni fisse con la forma in -ing. Poi riscrivi il testo e fallo correggere di nuovo.

### 304. (C2) voto 6 · trovati 4/4

> We took a two-days trip to the mountains. She is a very kind-hearts woman. The children giggled quiet in the back. He barely didn't see the sign.

Testo corretto: _We took a two-day trip to the mountains. She is a very kind-hearted woman. The children giggled quietly in the back. He barely saw the sign._

- took a ✗ two-days → ✓ two-day trip — Nell'aggettivo composto il nome resta singolare: a three-hour flight, a five-year-old boy (senza -s). _(spiegazione verificata)_ [c2-composti]
- a very ✗ kind-hearts → ✓ kind-hearted woman — Perché si usa il participio passato 'hearted' per descrivere una persona, non il sostantivo 'heart'. _(spiegazione del modello)_
- children giggled ✗ quiet → ✓ quietly in — Perché 'quietly' è un modo di dire per 'in silenzio', mentre 'quiet' è un sostantivo che indica uno stato o un luogo. _(spiegazione del modello)_
- He barely ✗ didn't see → ✓ saw the — Barely, hardly e scarcely hanno già senso negativo: niente secondo negativo. Si dice He barely saw the sign, non barely didn't see. _(regola, non visto dal modello)_ [c2-intensificatori]

Consiglio: Da ripassare: Gli aggettivi composti; Avverbi che rinforzano e attenuano. Poi riscrivi il testo e fallo correggere di nuovo.

### 305. (C2) voto 6 · trovati 4/4

> The new law will effect many families. It was an historical victory for the team. Two thieves stole the bank last night. All employees must comply with to the rules.

Testo corretto: _The new law will affect many families. It was a historic victory for the team. Two thieves robbed the bank last night. All employees must comply with the rules._

- law will ✗ effect → ✓ affect many — Affect è il verbo (influenzare), effect è il nome (effetto): The weather will affect the match, The medicine had a good effect. _(spiegazione verificata)_ [c2-confondibili]
- It was ✗ an historical → ✓ a historic victory — Historic è importante nella storia (a historic victory), historical riguarda il passato (a historical novel). _(regola, non visto dal modello)_ [c2-confondibili]
- Two thieves ✗ stole → ✓ robbed the — Si ruba una cosa (steal) e si deruba una persona o un luogo (rob): Someone stole my phone, Two men robbed the bank. _(regola, non visto dal modello)_ [c2-confondibili]
- must comply ✗ with to → ✓ with the — Questi verbi formali vogliono una preposizione fissa: comply with (rispettare), abide by (attenersi a). _(spiegazione verificata)_ [c2-verbi-formali]

Consiglio: Da ripassare: Parole che si confondono; Verbi e preposizioni nello scritto formale. Poi riscrivi il testo e fallo correggere di nuovo.

### 306. (C2) voto 6 · trovati 4/4

> There was a big increase of the unemployment. I never dwell about it. The lack of money are a problem. He abides to the rules.

Testo corretto: _There was a big increase in the unemployment. I never dwell on it. The lack of money is a problem. He abides by the rules._

- big increase ✗ of → ✓ in the — Dopo rise, increase, fall, drop e decline si usa in: a rise in prices, an increase in unemployment. _(spiegazione verificata)_ [c2-nominalizzazione]
- never dwell ✗ about → ✓ on it — Dwell vuole on: dwell on the past (rimuginare sul passato). _(regola, non visto dal modello)_ [c2-verbi-formali]
- of money ✗ are → ✓ is a — In inglese si dice così. _(spiegazione del modello)_
- He abides ✗ to → ✓ by the — Questi verbi formali vogliono una preposizione fissa: comply with (rispettare), abide by (attenersi a). _(spiegazione verificata)_ [c2-verbi-formali]

Consiglio: Da ripassare: Verbi e preposizioni nello scritto formale; Lo stile dei giornali: i nomi al posto dei verbi. Poi riscrivi il testo e fallo correggere di nuovo.

**Mancati:** increase of the unemployment (trovato, ma corretto in "in")

### 307. (C2) voto 7 · trovati 4/4

> Dear Mr Brown, I am writing for to ask about my order. I look forward to hear from you. The parcel is late, however I will wait until Friday. Yours faithfully, Anna Rossi.

Testo corretto: _Dear Mr Brown, I am writing to ask about my order. I look forward to hearing from you. The parcel is late, but I will wait until Friday. Yours sincerely, Anna Rossi._

- am writing ✗ for to → ✓ to ask — In inglese si dice "to" dopo "writing" per esprimere l'intenzione di scrivere. _(spiegazione del modello)_
- forward to ✗ hear → ✓ hearing from — Dopo look forward to il verbo va in -ing (qui to è una preposizione): I'm looking forward to seeing you. _(spiegazione verificata)_ [b1-gerundio-infinito]
- is late, ✗ however → ✓ but I — However non unisce due frasi con la virgola: serve but (The plan is expensive, but it is worth it) oppure un punto e virgola prima di however. _(regola, non visto dal modello)_ [c2-argomentare]
- Yours ✗ faithfully → ✓ sincerely Anna — Con Dear Sir or Madam si chiude con Yours faithfully; con un nome (Dear Mr Brown) si chiude con Yours sincerely. _(regola, non visto dal modello)_ [c2-lettera-formale]

Consiglio: Da ripassare: Doing o to do? Verbo + -ing o to; Costruire un argomento; Lettere e mail formali. Poi riscrivi il testo e fallo correggere di nuovo.

### 308. (C2) voto 7 · trovati 4/4

> I am not agree with this idea. Much I like her, I don't trust her. The more cars there are, more pollution we have. In the final analysis, I think the benefits outweights the risks.

Testo corretto: _I do not agree with this idea. Much as I like her, I don't trust her. The more cars there are, the more pollution we have. In the final analysis, I think the benefits outweigh the risks._

- ✗  am not agree → ✓  do not agree with — Con i verbi come agree, know, understand il negativo si fa con do not, non con be: I do not agree, She does not know. _(regola, non visto dal modello)_ [c2-understatement]
- ✗ Much I → ✓ Much as I like — Nelle concessive con much e hard serve as: Much as I like her, I don't trust her (per quanto mi piaccia…). _(regola, non visto dal modello)_ [c2-concessive]
- there are, ✗ more → ✓ the more pollution — Più… più… si dice the more… the more…: la seconda parte vuole the anche lei (The more cars, the more pollution). _(regola, non visto dal modello)_ [c2-comparativi]
- the benefits ✗ outweights → ✓ outweigh the — In inglese si dice 'outweigh' quando qualcosa supera l'altro in importanza o gravità. _(spiegazione del modello)_

Consiglio: Da ripassare: Dire meno per dire di più: l'understatement; Per quanto… (frasi concessive); Confronti avanzati: the more… the more. Poi riscrivi il testo e fallo correggere di nuovo.
