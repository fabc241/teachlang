# La correzione dei testi (Mac, Qwen3.5 2B, con schema JSON)

Stessa strada dell'app: prompt della correzione → modello → controlli dell'app (`src/ai/scrittura.ts`).

| Misura | Risultato |
|---|---|
| JSON valido al primo tentativo | 5/5 (100%) |
| JSON valido dopo il secondo tentativo | 5/5 |
| Errori trovati | 20/20 (100%) |
| … e corretti nel modo giusto | 20/20 (100%) |
| Correzioni in più (da leggere: errori veri non previsti o correzioni sbagliate?) | 0 |
| Correzioni del modello scartate dai controlli dell'app | 0 |
| Errori trovati solo dalle regole dell'app (il modello non li aveva visti) | 7 |
| Spiegazioni verificate (dalle regole) | 20/20 |
| Spiegazioni del Prof (secondo passaggio): JSON valido | 0/0 testi |
| Tempo per il testo corretto (media) | 2.2 s · 39 token |
| Tempo per le spiegazioni del Prof, quando servono (media) | 0.0 s |

## I testi

### 201. (C1) voto 6 · trovati 4/4

> Rarely do she complain about anything. What I need are a long holiday. She does speaks French very well. It was my brother which broke the window.

Testo corretto: _Rarely does she complain about anything. What I need is a long holiday. She speaks French very well. It was my brother who broke the window._

- Rarely ✗ do → ✓ does she — Dopo rarely, never, seldom, not only… l'ausiliare va prima del soggetto e va d'accordo con lui: Rarely does she complain, Never have we seen this. _(spiegazione verificata)_ [c1-inversione]
- I need ✗ are → ✓ is a — Nelle frasi con What… (quello che…) il verbo be va al singolare: What I need is a long holiday, What she wants is a new job. _(regola, non visto dal modello)_ [c1-frasi-scisse]
- She ✗ does speaks → ✓ speaks French — Dopo do, does, did (anche quando servono a dare enfasi) il verbo resta nella forma base: She does speak French, I did tell you. _(spiegazione verificata)_ [c1-enfasi]
- my brother ✗ which → ✓ who broke — Per le persone si usa who (the man who lives here); which si usa per le cose (the book which I read). _(spiegazione verificata)_ [b1-relative]

Consiglio: Da ripassare: L'inversione dopo le espressioni negative; Quello che voglio dire è… Le frasi scisse; Ma sì che lo so! Do e did per dare enfasi. Poi riscrivi il testo e fallo correggere di nuovo.

### 202. (C1) voto 6 · trovati 4/4

> I'd rather you don't smoke in here. It's time we go home. He talks like if he knew everything. Had I know about it, I would have helped you.

Testo corretto: _I'd rather you didn't smoke in here. It's time we went home. He talks as if he knew everything. Had I known about it, I would have helped you._

- rather you ✗ don't → ✓ didn't smoke — Quando vuoi che sia un'altra persona a fare qualcosa, dopo would rather il verbo va al past simple: I'd rather you didn't smoke, I'd rather he came tomorrow. _(regola, non visto dal modello)_ [c1-rather-prefer]
- time we ✗ go → ✓ went home — Dopo it's time + persona il verbo va al past simple, anche se si parla di adesso: It's time we went home, It's time you told her. _(regola, non visto dal modello)_ [c1-its-time-as-if]
- He talks ✗ like → ✓ as if — "Come se" si dice as if (o as though), non like if: He talks as if he knew everything. _(regola, non visto dal modello)_ [c1-its-time-as-if]
- Had I ✗ know → ✓ known about — Had I known… vuol dire «se avessi saputo»: dopo had il verbo va al participio passato (Had I known, Had she called). _(spiegazione verificata)_ [c1-condizionali-inversione]

Consiglio: Da ripassare: It's time e as if: il passato che non è passato; Would rather e would prefer; Had I known… Le frasi con if senza if. Poi riscrivi il testo e fallo correggere di nuovo.

### 203. (C1) voto 6 · trovati 4/4

> He will likely to be late. I knew he will be late. Having finish the work, I went home. Don't knowing the way, we got lost.

Testo corretto: _He is likely to be late. I knew he would be late. Having finished the work, I went home. Not knowing the way, we got lost._

- He ✗ will → ✓ is likely — Likely è un aggettivo: si dice be likely to (He is likely to be late) oppure will probably (He will probably be late). _(spiegazione verificata)_ [c1-probabilita]
- knew he ✗ will → ✓ would be — Il futuro visto dal passato si fa con would: I knew he would be late (sapevo che sarebbe arrivato tardi), She said she would call. _(spiegazione verificata)_ [c1-futuro-nel-passato]
- Having ✗ finish → ✓ finished the — Having + participio passato vuol dire «dopo aver…»: Having finished the work, I went home. _(spiegazione verificata)_ [c1-participio]
- ✗ Don't → ✓ Not knowing — In una frase con il verbo in -ing il negativo si fa con not, senza do: Not knowing the way, we got lost. _(spiegazione verificata)_ [c1-participio]

Consiglio: Da ripassare: Walking home, I…: le frasi con il participio; Bound to, likely to: quanto è probabile; Stavo per…: il futuro visto dal passato. Poi riscrivi il testo e fallo correggere di nuovo.

### 204. (C1) voto 6 · trovati 4/4

> The grass needs cut. It should have be done yesterday. There was strong rain last night. In addition to be cheap, it is fast.

Testo corretto: _The grass needs cutting. It should have been done yesterday. There was heavy rain last night. In addition to being cheap, it is fast._

- grass needs ✗ cut → ✓ cutting  — Need + verbo in -ing ha un senso passivo: The grass needs cutting (l'erba va tagliata), oppure needs to be cut. _(spiegazione verificata)_ [c1-passivo-avanzato]
- should have ✗ be → ✓ been done — Dopo would have, should have, could have, will have… il verbo va al participio passato: I would have told him, you should have called me. _(spiegazione verificata)_ [b2-modali-passato]
- There was ✗ strong → ✓ heavy rain — Con rain, snow, traffic si dice heavy: heavy rain (pioggia forte), heavy traffic (traffico intenso), a heavy smoker. _(regola, non visto dal modello)_ [c1-collocazioni]
- addition to ✗ be → ✓ being cheap — Dopo una preposizione (in addition to, instead of, without, before, after…) il verbo va in -ing: In addition to being cheap, it is fast. _(spiegazione verificata)_ [c1-connettivi]

Consiglio: Da ripassare: Il passivo avanzato; Should have, must have, could have; Le collocazioni: le parole che stanno insieme. Poi riscrivi il testo e fallo correggere di nuovo.

### 205. (C1) voto 6 · trovati 4/4

> That car cost an arm and a foot. It is unpossible to park here. She came up for a great idea. Thank you for your kind.

Testo corretto: _That car cost an arm and a leg. It is impossible to park here. She came up with a great idea. Thank you for your kindness._

- and a ✗ foot → ✓ leg  — I modi di dire non si cambiano: «costare un occhio della testa» si dice cost an arm and a leg. _(regola, non visto dal modello)_ [c1-idiomi]
- It is ✗ unpossible → ✓ impossible to — Il prefisso negativo cambia con la parola: davanti a p e m si usa im- (impossible, impatient), davanti a l il- (illegal), davanti a r ir- (irregular). _(spiegazione verificata)_ [c1-formazione-parole]
- came up ✗ for → ✓ with a — Nei phrasal verb di tre parole la preposizione è fissa: come up with (farsi venire in mente), run out of (restare senza), put up with (sopportare). _(regola, non visto dal modello)_ [c1-phrasal-tre-parole]
- for your ✗ kind → ✓ kindness  — Dopo your, his, her… serve un nome, non un aggettivo: kind → kindness, happy → happiness, honest → honesty. _(spiegazione verificata)_ [c1-formazione-parole]

Consiglio: Da ripassare: Prefissi e suffissi: costruire le parole; Le espressioni idiomatiche; Come up with, put up with: i phrasal verbs di tre parole. Poi riscrivi il testo e fallo correggere di nuovo.
