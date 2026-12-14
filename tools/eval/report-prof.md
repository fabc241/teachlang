# Il Prof sui 20 dubbi (Mac, Qwen3.5 2B)

Stessa strada dell'app: ricerca della scheda, prompt corto con la scheda nel messaggio, kvCache con prefill del prompt di sistema.

- Caricamento modello: 1.8 s
- Prefill per livello: A1 551 ms, A2 529 ms, B1 530 ms, B2 528 ms, C1 534 ms, C2 548 ms
- Prima parola (media): 578 ms · velocità media 63.4 token/s
- Parole per risposta (media): 45

| # | Liv. | Scheda | Parole chiave | Prima parola | Parole |
|---|---|---|---|---|---|
| 1 | A1 | a1-articoli | 2/4 | 218 ms | 41 |
| 2 | A1 | a2-present-simple | 0/3 | 724 ms | 44 |
| 3 | A1 | a1-this-that | 0/2 | 690 ms | 29 |
| 4 | A2 | a2-past-simple | 2/3 | 240 ms | 60 |
| 5 | A2 | a2-much-many | 2/2 | 723 ms | 42 |
| 6 | A2 | a2-some-any | 2/3 | 687 ms | 43 |
| 7 | A2 | a1-presentarsi | 0/2 | 721 ms | 31 |
| 8 | B1 | b1-since-for | 2/3 | 214 ms | 38 |
| 9 | B1 | b1-present-perfect | 0/3 | 763 ms | 49 |
| 10 | B1 | b1-make-do | 0/2 | 776 ms | 45 |
| 11 | B1 | b1-condizionali | 2/3 | 765 ms | 63 |
| 12 | B1 | b1-false-friends | 2/3 | 692 ms | 32 |
| 13 | B2 | b2-used-to | 2/2 | 256 ms | 56 |
| 14 | B2 | b1-articolo-the | 0/2 | 760 ms | 45 |
| 15 | B2 | b1-passivo | 1/2 | 762 ms | 38 |
| 16 | B2 | b2-wish | 3/3 | 729 ms | 57 |
| 17 | C1 | c1-inversione | 2/3 | 251 ms | 40 |
| 18 | C1 | c1-rather-prefer | 0/2 | 762 ms | 64 |
| 19 | C2 | c1-congiuntivo | 1/3 | 251 ms | 35 |
| 20 | B1 | — | 2/2 | — ms | 50 |

## Le risposte

### 1. Quando si usa "a" e quando "an"? (A1)

Scheda: a1-articoli

Gli articoli "a" e "an" servono per dire "un" o "uno". Si usa "an" davanti a suoni vocali, come in "an hour". Si usa "a" davanti a suoni consonanti, come in "a university". L'articolo "the" indica sempre "il", "lo" o "la".

_Aggiunto dall'app (dalla scheda):_

Esempi:
- a car, a dog, a house (una macchina, un cane, una casa)
- an apple, an egg, an orange (una mela, un uovo, un'arancia)
- an hour, a university (un'ora, un'università)
Attenzione: ✗ I'm doctor. → ✓ I'm a doctor. — Con i mestieri l'articolo è obbligatorio.

### 2. Perché si dice "she works" con la s? (A1)

Scheda: a2-present-simple

Dipende da chi parla. Con "she" o "it" si aggiunge la "s" al verbo: "she works". Con "he" o "you" non si aggiunge nulla: "you work". Le domande e le negazioni usano "does" e la "s" sparisce: "Does she work?" e "He doesn't work".

_Aggiunto dall'app (dalla scheda):_

Esempi:
- She works in a bank. (Lavora in banca.)
- I usually have coffee for breakfast. (Di solito a colazione prendo un caffè.)
- Does he speak English? (Parla inglese?)
Attenzione: ✗ She work in a bank. → ✓ She works in a bank. — Con he, she, it serve la -s.

### 3. Che differenza c'è tra "this" e "that"? (A1)

Scheda: a1-this-that

"Questo" si dice "this" e "quello" si dice "that".
Questi due aggettivi indicano cose vicine o lontane.
"Questo" è singolare e "quello" è singolare.
"Questi" e "quelli" sono plurali.

_Aggiunto dall'app (dalla scheda):_

Esempi:
- This is my phone. (Questo è il mio telefono.)
- That house is beautiful. (Quella casa è bellissima.)
- What's that? It's a bird. (Cos'è quello? È un uccello.)
Attenzione: ✗ This books are mine. → ✓ These books are mine. — Con un nome plurale serve "these".

### 4. Come faccio le domande al passato? "Did you went" è giusto? (A2)

Scheda: a2-past-simple

No, "Did you went" è sbagliato. Al passato si usa "Did" con il verbo base, non con la forma -ed.
Per fare una domanda al passato, si usa "Did" seguito dal verbo nella sua forma originale, come "Did you go?".
Se vuoi dire che qualcuno non ha fatto qualcosa, si usa "didn't" con il verbo base, come "She didn't come?".

_Aggiunto dall'app (dalla scheda):_

Esempi:
- I visited Paris last year. (Ho visitato Parigi l'anno scorso.)
- We went to the cinema on Saturday. (Sabato siamo andati al cinema.)
- Did you see the match? (Hai visto la partita?)
Attenzione: ✗ Did you went to school? → ✓ Did you go to school? — Con did il verbo torna alla forma base.

### 5. Qual è la differenza tra "much" e "many"? (A2)

Scheda: a2-much-many

La differenza sta nel tipo di nome che usi. "Many" si usa solo con i nomi numerabili al plurale, come "many books". "Much" si usa con i nomi non numerabili, come "much water". "A lot of" va bene con entrambi i nomi.

_Aggiunto dall'app (dalla scheda):_

Esempi:
- How many brothers have you got? (Quanti fratelli hai?)
- There isn't much milk. (Non c'è molto latte.)
- She has a lot of friends. (Ha molti amici.)
Attenzione: ✗ much people → ✓ many people / a lot of people — People è un plurale numerabile.

### 6. Quando uso "some" e quando "any"? (A2)

Scheda: a2-some-any

Some si usa per le frasi positive, mentre any si usa per le frasi negative e le domande.
Ilo uso di some per dire "altri" e di any per dire "nessuno".
In inglese, "some" e "any" sono parole molto importanti per la grammatica.

_Aggiunto dall'app (dalla scheda):_

Esempi:
- There are some apples on the table. (Ci sono delle mele sul tavolo.)
- There isn't any bread. (Non c'è pane.)
- Would you like some coffee? (Vuoi del caffè?)
Attenzione: ✗ I don't have some money. → ✓ I don't have any money. — Nelle negative si usa any.

### 7. Si dice "I have 20 years"? (A2)

Scheda: a1-presentarsi

No, non si dice "I have 20 years". Si usa "I'm 20" o "I'm 25". Il verbo "have" non si usa per l'età. In inglese l'età si dice "è", non "ha".

_Aggiunto dall'app (dalla scheda):_

Esempi:
- What's your name? (Come ti chiami?)
- My name is Giulia. (Mi chiamo Giulia.)
- I'm 30 years old. (Ho 30 anni.)
Attenzione: ✗ I have 20 years. → ✓ I'm 20. / I'm 20 years old. — L'età si dice con "to be".

### 8. Qual è la differenza tra "since" e "for"? (B1)

Scheda: b1-since-for

Dipende da cosa vuoi dire. "Since" indica un punto di inizio, mentre "for" indica una durata. Se parli di un'azione che continua, usa il present perfect: "I've lived here since 2020" o "I've lived here for two years".

_Aggiunto dall'app (dalla scheda):_

Esempi:
- I've known her for ten years. (La conosco da dieci anni.)
- We've been married since 2015. (Siamo sposati dal 2015.)
- It's been raining since this morning. (Piove da stamattina.)
Attenzione: ✗ since two years → ✓ for two years — Since vuole un momento d'inizio, non una durata.

### 9. Quando si usa il present perfect invece del past simple? (B1)

Scheda: b1-present-perfect

Il present perfect si usa per azioni che hanno un effetto sul presente o per esperienze non ancora completate.
Si preferisce il present perfect quando si parla di esperienze o di azioni che non sono ancora finite.
Le parole come "ever" o "never" indicano spesso l'uso del present perfect.

_Aggiunto dall'app (dalla scheda):_

Esempi:
- I've been to Paris twice. (Sono stato a Parigi due volte.)
- I went to Paris in 2019. (Sono andato a Parigi nel 2019.)
- Have you finished yet? Yes, I've already finished. (Hai già finito? Sì, ho già finito.)
Attenzione: ✗ I've seen him yesterday. → ✓ I saw him yesterday. — Con yesterday il tempo è finito: past simple.

### 10. Che differenza c'è tra "make" e "do"? (B1)

Scheda: b1-make-do

Make e do sono due verbi che significano entrambi "fare". Make si usa per creare o produrre qualcosa di nuovo, come fare una torta o fare una chiamata. Do si usa per svolgere un'attività o un compito, come fare una passeggiata o fare una domanda.

_Aggiunto dall'app (dalla scheda):_

Esempi:
- I made a mistake. (Ho fatto un errore.)
- Can you do me a favour? (Mi fai un favore?)
- We need to make a decision. (Dobbiamo prendere una decisione.)
Attenzione: ✗ do a mistake → ✓ make a mistake — Un errore si "produce": make.

### 11. Come funziona il secondo condizionale? (B1)

Scheda: b1-condizionali

Il secondo condizionale si usa per situazioni immaginarie o poco probabili. Si costruisce con "if" seguito dal passato semplice e "would" seguito dal verbo.
Ad esempio: "If I had more money, I would buy a car." (Se avessi più soldi, comprerei una macchina).
Con "be" si usa "were" per tutte le persone: "If I were you, I'd study more." (Se fossi in te...).

_Aggiunto dall'app (dalla scheda):_

Esempi:
- If you call me, I'll come. (Se mi chiami, vengo.)
- If I won the lottery, I would travel the world. (Se vincessi alla lotteria, girerei il mondo.)
- If I were you, I wouldn't go. (Se fossi in te, non ci andrei.)
Attenzione: ✗ If I would have money, I would buy it. → ✓ If I had money, I would buy it. — Dopo if niente would: si usa il past simple.

### 12. "Actually" vuol dire "attualmente"? (B1)

Scheda: b1-false-friends

No, "actually" non significa "attualmente". In realtà, "actually" significa "in realtà" o "a dire il vero". "Attualmente" si dice "currently" o "at the moment". "Eventually" significa "alla fine" o "prima o poi".

_Aggiunto dall'app (dalla scheda):_

Esempi:
- Actually, I'm not Italian, I'm Swiss. (In realtà non sono italiano, sono svizzero.)
- I'm currently working in Milan. (Attualmente lavoro a Milano.)
- Eventually, we found the hotel. (Alla fine abbiamo trovato l'albergo.)
Attenzione: ✗ Actually I live in Rome. (per dire "oggi, al momento") → ✓ Currently I live in Rome. — Actually vuol dire "in realtà".

### 13. Qual è la differenza tra "used to" e "be used to"? (B2)

Scheda: b2-used-to

La differenza sta nel significato: "used to" indica un'abitudine passata che non esiste più, mentre "be used to" significa essere abituato a qualcosa.
Per "used to" si usa il verbo base senza "to", come "I used to smoke". Per "be used to" si aggiunge sempre "-ing" o un nome, come "I'm used to getting up early".

_Aggiunto dall'app (dalla scheda):_

Esempi:
- We used to live in Naples. (Una volta abitavamo a Napoli.)
- She isn't used to the cold. (Non è abituata al freddo.)
- I'm getting used to my new job. (Mi sto abituando al nuovo lavoro.)
Attenzione: ✗ I'm used to get up early. → ✓ I'm used to getting up early. — Dopo be used to serve -ing.

### 14. Quando si usa "the" con i nomi generici, ad esempio "life" o "the life"? (B2)

Scheda: b1-articolo-the

La scheda non menziona mai "the" con i nomi generici come "life".
L'articolo "the" si usa solo per cose specifiche o nomi già noti, come "The dogs" o "The USA".
Non si usa mai "the" con nomi plurali o non numerabili, come "cats" o "countries".

_Aggiunto dall'app (dalla scheda):_

Esempi:
- I don't like coffee. (Non mi piace il caffè.)
- Children need love. (I bambini hanno bisogno d'amore.)
- The children in my class are very noisy. (I bambini della mia classe sono molto rumorosi.)
Attenzione: ✗ The life is beautiful. → ✓ Life is beautiful. — In generale, niente articolo.

### 15. Come si forma la forma passiva con i modali, tipo "deve essere fatto"? (B2)

Scheda: b1-passivo

Per formare la forma passiva con i modali, si usa il verbo "be" seguito dal participio passato. Ad esempio, "deve essere fatto" diventa "must be done". Questo si usa quando l'azione è più importante per chi la compie.

_Aggiunto dall'app (dalla scheda):_

Esempi:
- This bridge was built in 1890. (Questo ponte è stato costruito nel 1890.)
- The letters are delivered every morning. (Le lettere vengono consegnate ogni mattina.)
- My bike has been stolen. (Mi hanno rubato la bici.)
Attenzione: ✗ The house was build in 1900. → ✓ The house was built in 1900. — Serve il participio passato (built), non il verbo base.

### 16. Che differenza c'è tra "wish" + past simple e "wish" + past perfect? (B2)

Scheda: b2-wish

La differenza sta nel tempo che si riferisce. "Wish + past simple" indica un desiderio per il presente, mentre "wish + past perfect" mostra un rimpianto per il passato.
Se chiedi a qualcuno di cambiare comportamento, si usa "would", non "past simple".
Non si usa mai "I wish I would" perché non si parla di sé stessi.

_Aggiunto dall'app (dalla scheda):_

Esempi:
- I wish I could speak Japanese. (Magari sapessi parlare giapponese.)
- I wish I hadn't eaten so much. (Non avrei dovuto mangiare così tanto.)
- I wish it would stop raining. (Vorrei che smettesse di piovere.)
Attenzione: ✗ I wish I have a car. → ✓ I wish I had a car. — Per il presente: wish + past simple.

### 17. Cos'è l'inversione dopo "Never" o "Rarely" all'inizio della frase? (C1)

Scheda: c1-inversione

L'inversione dopo "Never" o "Rarely" si usa per dare enfasi a una frase negativa.
Il soggetto e l'ausiliare si invertono per formare una struttura simile a una domanda.
Questo stile formale è molto usato in contesti ufficiali o molto formali.

_Aggiunto dall'app (dalla scheda):_

Esempi:
- Never have I felt so happy. (Non mi sono mai sentito così felice.)
- Rarely does she complain. (Si lamenta raramente.)
- Not only is it cheap, but it is also fast. (Non solo è economico, è anche veloce.)
Attenzione: ✗ Never I have seen it. → ✓ Never have I seen it. — Dopo never iniziale, ausiliare prima del soggetto.

### 18. Qual è la differenza tra "I'd rather you didn't" e "I'd prefer you not to"? (C1)

Scheda: c1-rather-prefer

La differenza sta nel soggetto che si parla di. Con "I'd rather" si usa il passato semplice per il presente o il futuro, mentre con "I'd prefer" si usa la forma "to + verbo".
Per esempio, "I'd rather you didn't" significa che preferisco che tu non fumi, e "I'd prefer you not to" è la stessa cosa ma con la struttura "to + verbo".

_Aggiunto dall'app (dalla scheda):_

Esempi:
- I'd rather not talk about it. (Preferirei non parlarne.)
- I'd prefer you not to call after ten. (Preferirei che non chiamassi dopo le dieci.)
- Can I smoke? I'd rather you didn't. (Posso fumare? Preferirei di no.)
Attenzione: ✗ I'd rather you don't come. → ✓ I'd rather you didn't come. — Con un altro soggetto, rather vuole il past simple.

### 19. Quando è corretto usare il congiuntivo inglese, come in "I insist that he be present"? (C2)

Scheda: c1-congiuntivo

Il congiuntivo inglese si usa dopo verbi che esprimono richiesta o necessità.
Si usa il verbo base senza -s per tutte le persone.
È uno stile formale e non si usa mai il verbo "takes".

_Aggiunto dall'app (dalla scheda):_

Esempi:
- The doctor recommended that he stop smoking. (Il medico gli ha raccomandato di smettere di fumare.)
- It is vital that everyone be informed. (È fondamentale che tutti siano informati.)
- She demanded that he apologise. (Ha preteso che si scusasse.)
Attenzione: ✗ I suggest that she goes. (registro formale) → ✓ I suggest that she go. / I suggest that she should go. — Nel registro formale, verbo base senza -s.

### 20. Puoi consigliarmi un buon ristorante a Roma? (B1)

Scheda: nessuna

Rispondo solo con le mie schede verificate di grammatica inglese, e su questo non ne ho ancora una: preferisco non rispondere a memoria, perché potrei sbagliare. Prova a chiedermelo in un altro modo (scrivi tra virgolette le parole inglesi, per esempio "since" e "for"), oppure scegli una di queste domande.
