# La correzione dei testi (Mac, Qwen3.5 2B, con schema JSON)

Stessa strada dell'app: prompt della correzione → modello → controlli dell'app (`src/ai/scrittura.ts`).

| Misura | Risultato |
|---|---|
| JSON valido al primo tentativo | 8/8 (100%) |
| JSON valido dopo il secondo tentativo | 8/8 |
| Errori trovati | 32/32 (100%) |
| … e corretti nel modo giusto | 32/32 (100%) |
| Correzioni in più (da leggere: errori veri non previsti o correzioni sbagliate?) | 1 |
| Correzioni del modello scartate dai controlli dell'app | 0 |
| Errori trovati solo dalle regole dell'app (il modello non li aveva visti) | 13 |
| Spiegazioni verificate (dalle regole) | 29/33 |
| Spiegazioni del Prof (secondo passaggio): JSON valido | 1/1 testi |
| Tempo per il testo corretto (media) | 2.7 s · 43 token |
| Tempo per le spiegazioni del Prof, quando servono (media) | 3.8 s |

## I testi

### 401. (C2) voto 6 · trovati 4/4

> Would you mind to close the door? She doesn't like fish and neither do he. I am afraid of I cannot come tonight. I am writing to inquiry about the job.

Testo corretto: _Would you mind closing the door? She doesn't like fish and neither does he. I am afraid that I cannot come tonight. I am writing to inquire about the job._

- you mind ✗ to close → ✓ closing the — Dopo would you mind serve la forma in -ing: Would you mind opening the window? _(spiegazione verificata)_ [c2-diplomazia]
- and neither ✗ do → ✓ does he — Dopo neither (e so) si ripete lo stesso ausiliare della frase prima, prima del soggetto: I don't smoke, and neither does my brother. _(spiegazione verificata)_ [c2-ellissi]
- am afraid ✗ of I → ✓ that I cannot — I'm afraid è seguito direttamente dalla frase, senza of: I'm afraid that it is not possible (o anche solo I'm afraid it is not possible). _(spiegazione verificata)_ [c2-diplomazia]
- writing to ✗ inquiry → ✓ inquire about — Enquiry (o inquiry) è il nome, il verbo è enquire (o inquire): I am writing to enquire about the course. _(spiegazione verificata)_ [c2-registro]

Consiglio: Da ripassare: Chiedere e dire no con garbo; Non ripetere: ellissi e sostituzione; Formale e informale: la stessa cosa in due modi. Poi riscrivi il testo e fallo correggere di nuovo.

### 402. (C2) voto 7 · trovati 4/4

> The harder you try, harder it gets. No matter how clever is she, she makes mistakes. It's no good to argue with him. The woman whom husband works here is my aunt.

Testo corretto: _The harder you try, the harder it gets. No matter how clever she is, she makes mistakes. It's no good arguing with him. The woman whose husband works here is my aunt._

- you try, ✗ harder → ✓ the harder it — Più… più… si dice the more… the more…: la seconda parte vuole the anche lei (The more cars, the more pollution). _(regola, non visto dal modello)_ [c2-comparativi]
- matter how ✗ clever is she → ✓ clever she is she — Dopo however e no matter how l'ordine è aggettivo + soggetto + verbo: However hard the exam is, I will pass it. _(spiegazione verificata)_ [c2-concessive]
- no good ✗ to argue → ✓ arguing with — Dopo no point si usa in + -ing (o direttamente -ing) e dopo it's no use si usa -ing: There is no point (in) waiting, It's no use crying. _(regola, non visto dal modello)_ [c2-ing-fisse]
- The woman ✗ whom husband → ✓ whose husband works — Per dire "di cui" con un possessore si usa whose + nome: The man whose car was stolen called the police. _(spiegazione verificata)_ [c2-relative]

Consiglio: Da ripassare: Confronti avanzati: the more… the more; Per quanto… (frasi concessive); Espressioni fisse con la forma in -ing. Poi riscrivi il testo e fallo correggere di nuovo.

### 403. (C2) voto 5 · trovati 4/4

> I can't hardly breathe in this room. He is a five-years-old boy. We took a ten-minutes walk. It was a three-courses meal.

Testo corretto: _I can hardly breathe in this room. He is a five-year-old boy. We took a ten-minute walk. It was a three-course meal._

- I ✗ can't → ✓ can hardly — Hardly, barely e scarcely hanno già senso negativo: niente secondo negativo. Si dice I can hardly see, non I can't hardly see. _(regola, non visto dal modello)_ [c2-intensificatori]
- is a ✗ five-years-old → ✓ five-year-old boy — Nell'aggettivo composto il nome resta singolare: a three-hour flight, a five-year-old boy (senza -s). _(spiegazione verificata)_ [c2-composti]
- took a ✗ ten-minutes → ✓ ten-minute walk — Nell'aggettivo composto il nome resta singolare: a three-hour flight, a five-year-old boy (senza -s). _(spiegazione verificata)_ [c2-composti]
- was a ✗ three-courses → ✓ three-course meal — Nell'aggettivo composto il nome resta singolare: a three-hour flight, a five-year-old boy (senza -s). _(spiegazione verificata)_ [c2-composti]

Consiglio: Da ripassare: Gli aggettivi composti; Avverbi che rinforzano e attenuano. Poi riscrivi il testo e fallo correggere di nuovo.

### 404. (C2) voto 6 · trovati 4/4

> Two men stole a jewellery shop in the centre. The new rules will not effect us. This is a historical moment for the club. They stole the museum last year.

Testo corretto: _Two men robbed a jewellery shop in the centre. The new rules will not affect us. This is a historic moment for the club. They robbed the museum last year._

- Two men ✗ stole → ✓ robbed a — Si ruba una cosa (steal) e si deruba una persona o un luogo (rob): Someone stole my phone, Two men robbed the bank. _(regola, non visto dal modello)_ [c2-confondibili]
- will not ✗ effect → ✓ affect us — Affect è il verbo (influenzare), effect è il nome (effetto): The weather will affect the match, The medicine had a good effect. _(spiegazione verificata)_ [c2-confondibili]
- This is ✗ a historical → ✓ a historic moment — Historic è importante nella storia (a historic victory), historical riguarda il passato (a historical novel). _(regola, non visto dal modello)_ [c2-confondibili]
- They ✗ stole → ✓ robbed the — Si ruba una cosa (steal) e si deruba una persona o un luogo (rob): Someone stole my phone, Two men robbed the bank. _(regola, non visto dal modello)_ [c2-confondibili]

Consiglio: Da ripassare: Parole che si confondono. Poi riscrivi il testo e fallo correggere di nuovo.

### 405. (C2) voto 6 · trovati 4/4

> There was a sharp decline of the birth rate. The company complies to the regulations. Students must abide with the rules. He dwelled about his mistakes for years.

Testo corretto: _There was a sharp decline in the birth rate. The company complies with the regulations. Students must abide by the rules. He dwelled on his mistakes for years._

- sharp decline ✗ of → ✓ in the — Dopo rise, increase, fall, drop e decline si usa in: a rise in prices, an increase in unemployment. _(spiegazione verificata)_ [c2-nominalizzazione]
- company complies ✗ to → ✓ with the — Questi verbi formali vogliono una preposizione fissa: comply with (rispettare), abide by (attenersi a). _(spiegazione verificata)_ [c2-verbi-formali]
- must abide ✗ with → ✓ by the — Questi verbi formali vogliono una preposizione fissa: comply with (rispettare), abide by (attenersi a). _(spiegazione verificata)_ [c2-verbi-formali]
- He dwelled ✗ about → ✓ on his — Dwell vuole on: dwell on the past (rimuginare sul passato). _(regola, non visto dal modello)_ [c2-verbi-formali]

Consiglio: Da ripassare: Verbi e preposizioni nello scritto formale; Lo stile dei giornali: i nomi al posto dei verbi. Poi riscrivi il testo e fallo correggere di nuovo.

### 406. (C2) voto 7 · trovati 4/4

> Dear Sir or Madam, I am writing for inform you about a mistake. The delivery was late, however it arrived intact. I look forward to meet you next week. Yours sincerely, Paolo Bianchi.

Testo corretto: _Dear Sir or Madam, I am writing to inform you about a mistake. The delivery was late, but it arrived intact. I look forward to meeting you next week. Yours faithfully, Paolo Bianchi._

- am writing ✗ for → ✓ to inform — Per dire perché scrivi si usa to + verbo: I am writing to enquire about the course. _(spiegazione verificata)_ [c2-lettera-formale]
- was late, ✗ however → ✓ but it — However non unisce due frasi con la virgola: serve but (The plan is expensive, but it is worth it) oppure un punto e virgola prima di however. _(regola, non visto dal modello)_ [c2-argomentare]
- forward to ✗ meet → ✓ meeting you — Dopo look forward to il verbo va in -ing (qui to è una preposizione): I'm looking forward to seeing you. _(spiegazione verificata)_ [b1-gerundio-infinito]
- Yours ✗ sincerely → ✓ faithfully Paolo — Con Dear Sir or Madam si chiude con Yours faithfully; con un nome (Dear Mr Brown) si chiude con Yours sincerely. _(regola, non visto dal modello)_ [c2-lettera-formale]

Consiglio: Da ripassare: Lettere e mail formali; Costruire un argomento; Doing o to do? Verbo + -ing o to. Poi riscrivi il testo e fallo correggere di nuovo.

### 407. (C2) voto 6 · trovati 4/4

> I am not understand this chapter. Much he tries, he always fails. The more you read, more you know. Hard I try, I can't remember her name.

Testo corretto: _I do not understand this chapter. Much as he tries, he always fails. The more you read, the more you know. Hard as I try, I can't remember her name._

- ✗  am not understand → ✓  do not understand this — Con i verbi come agree, know, understand il negativo si fa con do not, non con be: I do not agree, She does not know. _(spiegazione verificata)_ [c2-understatement]
- ✗ Much he → ✓ Much as he tries — Nelle concessive con much e hard serve as: Much as I like her, I don't trust her (per quanto mi piaccia…). _(regola, non visto dal modello)_ [c2-concessive]
- you read, ✗ more → ✓ the more you — Più… più… si dice the more… the more…: la seconda parte vuole the anche lei (The more cars, the more pollution). _(regola, non visto dal modello)_ [c2-comparativi]
- ✗ Hard I → ✓ Hard as I try — Nelle concessive con much e hard serve as: Much as I like her, I don't trust her (per quanto mi piaccia…). _(regola, non visto dal modello)_ [c2-concessive]

Consiglio: Da ripassare: Per quanto… (frasi concessive); Dire meno per dire di più: l'understatement; Confronti avanzati: the more… the more. Poi riscrivi il testo e fallo correggere di nuovo.

### 408. (C2) voto 6 · trovati 4/4

> It is worth to visit the castle. I couldn't help to cry at the end. The lack of jobs are worrying. She and her brother likes jazz and so does I.

Testo corretto: _It is worth visiting the castle. I couldn't help crying at the end. The lack of jobs is worrying. She and her brother like jazz and so do I._

- is worth ✗ to visit → ✓ visiting the — Per i verbi di movimento o di stato continuo, si usa il gerundio (ingregio). _(spiegazione del modello)_
- couldn't help ✗ to cry → ✓ crying at — Per i verbi di stato o di sentimento, si usa il gerundio (ingregio). _(spiegazione del modello)_
- of jobs ✗ are → ✓ is worrying — Per i verbi di stato o di sentimento, si usa il singolare (is). _(spiegazione del modello)_
- her brother ✗ likes → ✓ like jazz — Per i verbi di stato o di sentimento, si usa il singolare (is). _(spiegazione del modello)_
- and so ✗ does → ✓ do I — Dopo so e neither l'ausiliare si accorda con il soggetto che segue: so do I, so does he, neither do they. _(regola, non visto dal modello)_ [c2-ellissi]

Consiglio: Da ripassare: Non ripetere: ellissi e sostituzione. Poi riscrivi il testo e fallo correggere di nuovo.

**In più:** "likes" → "like" (Per i verbi di stato o di sentimento, si usa il singolare (is).)
