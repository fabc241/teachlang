# La correzione dei testi (Mac, Qwen3.5 2B, con schema JSON)

Stessa strada dell'app: prompt della correzione → modello → controlli dell'app (`src/ai/scrittura.ts`).

| Misura | Risultato |
|---|---|
| JSON valido al primo tentativo | 10/10 (100%) |
| JSON valido dopo il secondo tentativo | 10/10 |
| Errori trovati | 38/40 (95%) |
| … e corretti nel modo giusto | 38/40 (95%) |
| Correzioni in più (da leggere: errori veri non previsti o correzioni sbagliate?) | 0 |
| Correzioni del modello scartate dai controlli dell'app | 0 |
| Errori trovati solo dalle regole dell'app (il modello non li aveva visti) | 11 |
| Spiegazioni verificate (dalle regole) | 38/38 |
| Spiegazioni del Prof (secondo passaggio): JSON valido | 0/0 testi |
| Tempo per il testo corretto (media) | 1.2 s · 41 token |
| Tempo per le spiegazioni del Prof, quando servono (media) | 0.0 s |

## I testi

### 101. (B1) voto 5 · trovati 4/4

> Have you ever ate sushi? I haven't finished it already. I've arrived two days ago. We've lived here for 2015.

Testo corretto: _Have you ever eaten sushi? I haven't finished it yet. I arrived two days ago. We've lived here since 2015._

- you ever ✗ ate → ✓ eaten sushi — Dopo have, has, had il verbo va al participio passato: I have eaten, she has seen, the train had left. _(spiegazione verificata)_ [b1-present-perfect]
- finished it ✗ already → ✓ yet  — Nelle frasi negative e nelle domande si usa yet, alla fine: I haven't finished it yet. Already va nelle frasi affermative: I've already finished. _(regola, non visto dal modello)_ [b1-just-already-yet]
- ✗ I've arrived → ✓ I arrived two — Con ago, yesterday, last week… (un momento finito del passato) si usa il past simple, non il present perfect: I arrived two days ago. _(regola, non visto dal modello)_ [b1-present-perfect]
- lived here ✗ for → ✓ since 2015 — Since si usa con un momento preciso (since 2015, since Monday); for con una durata (for an hour, for two years). _(regola, non visto dal modello)_ [b1-since-for]

Consiglio: Da ripassare: Present perfect o past simple?; Just, already, yet; Since e for (da quanto tempo). Poi riscrivi il testo e fallo correggere di nuovo.

### 102. (B1) voto 6 · trovati 4/4

> We was watching a film. When we arrived, the train has left. I fell asleep while the film. At midnight I was sleep.

Testo corretto: _We were watching a film. When we arrived, the train had left. I fell asleep during the film. At midnight I was asleep._

- We ✗ was → ✓ were watching — Con un soggetto plurale il verbo è "are" (o "were"): people are, the keys are, they are. _(spiegazione verificata)_ [a1-to-be]
- the train ✗ has → ✓ had left — Per un'azione successa prima di un'altra nel passato si usa il past perfect, had + participio: When we arrived, the train had left. _(spiegazione verificata)_ [b1-past-perfect]
- fell asleep ✗ while the film → ✓ during the film  — While è seguito da una frase con il verbo (while I was watching the film); davanti a un nome si usa during: during the film. _(spiegazione verificata)_ [b1-past-continuous]
- I was ✗ sleep → ✓ asleep  — Sleep è un verbo: si dice I was asleep (ero addormentato) oppure I was sleeping (stavo dormendo). _(spiegazione verificata)_ [b1-past-continuous]

Consiglio: Da ripassare: Il past continuous: stavo facendo; Il verbo essere (to be); Il past perfect: era già successo. Poi riscrivi il testo e fallo correggere di nuovo.

### 103. (B1) voto 6 · trovati 4/4

> It mights rain later. If I see him, I would tell him. If I have more time, I would read more. She shoulds see a doctor.

Testo corretto: _It might rain later. If I see him, I will tell him. If I have more time, I will read more. She should see a doctor._

- It ✗ mights → ✓ might rain — Can, must, should, might… non prendono mai la -s, neanche con he, she, it: she should see a doctor, it might rain. _(spiegazione verificata)_ [a2-modali]
- him, I ✗ would → ✓ will tell — Con if + presente, nell'altra parte si usa will: If I see him, I will tell him. Con would, dopo if serve il passato: If I saw him, I would tell him. _(regola, non visto dal modello)_ [b1-condizionali]
- time, I ✗ would → ✓ will read — Con if + presente, nell'altra parte si usa will: If I see him, I will tell him. Con would, dopo if serve il passato: If I saw him, I would tell him. _(regola, non visto dal modello)_ [b1-condizionali]
- She ✗ shoulds → ✓ should see — Can, must, should, might… non prendono mai la -s, neanche con he, she, it: she should see a doctor, it might rain. _(spiegazione verificata)_ [a2-modali]

Consiglio: Da ripassare: Can, must e have to; Le frasi con if (primo e secondo condizionale). Poi riscrivi il testo e fallo correggere di nuovo.

### 104. (B1) voto 6 · trovati 4/4

> The castle was build in 1500. This book was written from Dante. The man which lives here is a doctor. That's the woman who car was stolen.

Testo corretto: _The castle was built in 1500. This book was written by Dante. The man who lives here is a doctor. That's the woman whose car was stolen._

- castle was ✗ build → ✓ built in — Al passivo (be + participio) il verbo va al participio passato: it is said, it was built, the bike was stolen. _(spiegazione verificata)_ [b1-passivo]
- was written ✗ from → ✓ by Dante — Al passivo, chi fa l'azione si introduce con by: written by Dante, painted by Leonardo. _(regola, non visto dal modello)_ [b1-passivo]
- The man ✗ which → ✓ who lives — Per le persone si usa who (the man who lives here); which si usa per le cose (the book which I read). _(spiegazione verificata)_ [b1-relative]
- the woman ✗ who → ✓ whose car — Whose vuol dire «il cui, la cui»: that's the woman whose car was stolen. _(spiegazione verificata)_ [b1-relative]

Consiglio: Da ripassare: Il passivo; Who, which, that (frasi relative). Poi riscrivi il testo e fallo correggere di nuovo.

### 105. (B1) voto 7 · trovati 3/4

> She said me that she was busy. I enjoy swim in the sea. I did a big mistake. My parents live in Naples: my aunt, my uncle and my cousins.

Testo corretto: _She said to me that she was busy. I enjoy swimming in the sea. I made a big mistake. My parents live in Naples: my aunt, my uncle and my cousins._

- She said ✗ me → ✓ to me that — Tell vuole subito la persona (she told me that…); say no: si dice she said that… oppure she said to me. _(spiegazione verificata)_ [b1-discorso-indiretto]
- I enjoy ✗ swim → ✓ swimming in — Dopo enjoy, avoid, finish, mind il verbo va in -ing: I enjoy swimming, she avoided answering. _(spiegazione verificata)_ [b1-gerundio-infinito]
- I ✗ did → ✓ made a — Fare un errore si dice make a mistake (anche make a decision); do si usa per compiti e attività: do homework, do the shopping. _(spiegazione verificata)_ [b1-make-do]

Consiglio: Da ripassare: Il discorso indiretto: ha detto che…; Doing o to do? Verbo + -ing o to; Make o do?. Poi riscrivi il testo e fallo correggere di nuovo.

**Mancati:** My parents live in Naples: my aunt, my uncle and my cousins

### 106. (B2) voto 6 · trovati 4/4

> I use to play tennis when I was young. I'm not used to get up early. I've been waiting here since an hour. This bag belong to my sister.

Testo corretto: _I used to play tennis when I was young. I'm not used to getting up early. I've been waiting here for an hour. This bag belongs to my sister._

- I ✗ use → ✓ used to — Per un'abitudine del passato si usa used to + verbo: I used to play tennis. Per un'abitudine di oggi si usa usually: I usually play tennis. _(spiegazione verificata)_ [b2-used-to]
- used to ✗ get → ✓ getting up — Be used to e get used to (essere abituato, abituarsi) vogliono il verbo in -ing: I'm not used to getting up early. _(regola, non visto dal modello)_ [b2-used-to]
- waiting here ✗ since → ✓ for an — Since si usa con un momento preciso (since 2015, since Monday); for con una durata (for an hour, for two years). _(regola, non visto dal modello)_ [b1-since-for]
- This bag ✗ belong → ✓ belongs to — Al presente, con he, she, it (e con un nome singolare) il verbo prende la -s: she works, he goes, it has. _(spiegazione verificata)_ [a2-present-simple]

Consiglio: Da ripassare: Used to, be used to, get used to; Since e for (da quanto tempo); Il present simple. Poi riscrivi il testo e fallo correggere di nuovo.

### 107. (B2) voto 6 · trovati 4/4

> If I had seen him, I would have tell him. I wish I have more time. You should have call me. Hurry up, unless we'll miss the bus.

Testo corretto: _If I had seen him, I would have told him. I wish I had more time. You should have called me. Hurry up, otherwise we'll miss the bus._

- would have ✗ tell → ✓ told him — Dopo would have, should have, could have, will have… il verbo va al participio passato: I would have told him, you should have called me. _(spiegazione verificata)_ [b2-modali-passato]
- wish I ✗ have → ✓ had more — Dopo wish, per un desiderio sul presente, il verbo va al passato: I wish I had more time, I wish I could swim, I wish I were taller. _(spiegazione verificata)_ [b2-wish]
- should have ✗ call → ✓ called me — Dopo would have, should have, could have, will have… il verbo va al participio passato: I would have told him, you should have called me. _(spiegazione verificata)_ [b2-modali-passato]
- Hurry up, ✗ unless → ✓ otherwise we'll — Unless vuol dire «a meno che» (I'll come unless it rains). Per dire «altrimenti» si usa otherwise o or: Hurry up, otherwise we'll miss the bus. _(regola, non visto dal modello)_ [b2-unless-in-case]

Consiglio: Da ripassare: Should have, must have, could have; Wish e if only; Unless, as long as, in case. Poi riscrivi il testo e fallo correggere di nuovo.

### 108. (B2) voto 6 · trovati 4/4

> This time tomorrow I'll be lie on the beach. By Friday I'll have finish the report. I had my car repair yesterday. I'm looking forward to see you.

Testo corretto: _This time tomorrow I'll be lying on the beach. By Friday I'll have finished the report. I had my car repaired yesterday. I'm looking forward to seeing you._

- I'll be ✗ lie → ✓ lying on — Dopo be (will be, I'll be…), per un'azione in corso il verbo va in -ing: This time tomorrow I'll be lying on the beach. _(spiegazione verificata)_ [b2-futuro-continuo-perfetto]
- I'll have ✗ finish → ✓ finished the — Dopo would have, should have, could have, will have… il verbo va al participio passato: I would have told him, you should have called me. _(spiegazione verificata)_ [b2-modali-passato]
- my car ✗ repair → ✓ repaired yesterday — Quando un lavoro lo fa un'altra persona per te: have + cosa + participio passato: I had my car repaired, she has her house painted. _(spiegazione verificata)_ [b2-causativo]
- forward to ✗ see → ✓ seeing you — Dopo look forward to il verbo va in -ing (qui to è una preposizione): I'm looking forward to seeing you. _(spiegazione verificata)_ [b1-gerundio-infinito]

Consiglio: Da ripassare: Will be doing, will have done; Should have, must have, could have; Have something done: farsi fare una cosa. Poi riscrivi il testo e fallo correggere di nuovo.

### 109. (B2) voto 6 · trovati 4/4

> Although the rain, we went out. It is say that he is very rich. They accused him for lying. My father, that is a doctor, works in Rome.

Testo corretto: _Despite the rain, we went out. It is said that he is very rich. They accused him of lying. My father, who is a doctor, works in Rome._

- ✗ Although the rain → ✓ Despite the rain we — Although è seguito da una frase con il verbo (although it was raining); davanti a un nome si usa despite: despite the rain. _(regola, non visto dal modello)_ [b2-despite]
- It is ✗ say → ✓ said that — Al passivo (be + participio) il verbo va al participio passato: it is said, it was built, the bike was stolen. _(spiegazione verificata)_ [b1-passivo]
- accused him ✗ for → ✓ of lying — Si dice accuse someone of something: They accused him of lying (lo hanno accusato di mentire). _(regola, non visto dal modello)_
- My father, ✗ that → ✓ who is — Tra due virgole (un'informazione in più) non si usa that: si usa who per le persone e which per le cose. My father, who is a doctor, works in Rome. _(spiegazione verificata)_ [b2-relative-non-definenti]

Consiglio: Da ripassare: Despite, in spite of, although; Il passivo; Le relative con la virgola. Poi riscrivi il testo e fallo correggere di nuovo.

### 110. (B2) voto 6 · trovati 3/4

> I wonder that she's coming. You're Italian, isn't you? It was so a good film. This coffee is very hot to drink.

Testo corretto: _I wonder if she's coming. You're Italian, aren't you? It was such a good film. This coffee is very hot to drink._

- I wonder ✗ that → ✓ if she's — Dopo wonder (e nelle domande indirette con sì o no) si usa if o whether: I wonder if she's coming. _(spiegazione verificata)_ [b2-domande-indirette]
- You're Italian, ✗ isn't → ✓ aren't you — Nella domandina finale (question tag) il verbo va d'accordo con il soggetto: You're Italian, aren't you? She's Italian, isn't she? _(spiegazione verificata)_ [b2-question-tags]
- It was ✗ so a good → ✓ such a good film — Davanti a un nome si usa such (a): such a good film; so va da solo con l'aggettivo: the film was so good. _(spiegazione verificata)_ [b2-so-such]

Consiglio: Da ripassare: Could you tell me…? Le domande indirette; …, isn't it? Le question tags; So, such, too, enough. Poi riscrivi il testo e fallo correggere di nuovo.

**Mancati:** This coffee is very hot to drink
