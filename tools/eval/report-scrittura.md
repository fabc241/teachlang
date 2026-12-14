# La correzione dei testi (Mac, Qwen3.5 2B, con schema JSON)

Stessa strada dell'app: prompt della correzione → modello → controlli dell'app (`src/ai/scrittura.ts`).

| Misura | Risultato |
|---|---|
| JSON valido al primo tentativo | 20/20 (100%) |
| JSON valido dopo il secondo tentativo | 20/20 |
| Errori trovati | 43/44 (98%) |
| … e corretti nel modo giusto | 43/44 (98%) |
| Correzioni in più (da leggere: errori veri non previsti o correzioni sbagliate?) | 0 |
| Correzioni del modello scartate dai controlli dell'app | 0 |
| Errori trovati solo dalle regole dell'app (il modello non li aveva visti) | 7 |
| Spiegazioni verificate (dalle regole) | 43/43 |
| Spiegazioni del Prof (secondo passaggio): JSON valido | 0/0 testi |
| Tempo per il testo corretto (media) | 0.0 s · 0 token |
| Tempo per le spiegazioni del Prof, quando servono (media) | 0.0 s |

## I testi

### 1. (A1) voto 7 · trovati 2/2

> Hello! My name is Giulia and I have 25 years. I am italian, I am from Rome. I am a student.

Testo corretto: _Hello! My name is Giulia and I am 25 years old. I am Italian, I am from Rome. I am a student._

- Giulia and ✗ I have 25 years → ✓ I am 25 years old  — L'età si dice con il verbo essere: I am 25 (years old), non "I have 25 years". _(spiegazione verificata)_ [a1-presentarsi]
- I am ✗ italian → ✓ Italian I — In inglese nazionalità e lingue vogliono la maiuscola: Italian, English. _(spiegazione verificata)_ [a1-nazionalita]

Consiglio: Da ripassare: Presentarsi: nome ed età; Paesi e nazionalità. Poi riscrivi il testo e fallo correggere di nuovo.

### 2. (A1) voto 7 · trovati 2/2

> Hi, I'm Marco. I am 30 years old. I'm from Milan, in Italy. I am a engineer and I work in a office.

Testo corretto: _Hi, I'm Marco. I am 30 years old. I'm from Milan, in Italy. I am an engineer and I work in an office._

- I am ✗ a → ✓ an engineer — "An" si usa davanti a un suono vocalico (an apple, an hour), "a" davanti a un suono consonantico (a car, a university). _(spiegazione verificata)_ [a1-articoli]
- work in ✗ a → ✓ an office — "An" si usa davanti a un suono vocalico (an apple, an hour), "a" davanti a un suono consonantico (a car, a university). _(spiegazione verificata)_ [a1-articoli]

Consiglio: Da ripassare: Gli articoli: a, an, the. Poi riscrivi il testo e fallo correggere di nuovo.

### 3. (A1) voto 8 · trovati 2/2

> This is my family. My father name is Paolo and my mother is called Anna. I have two brother and one sister. My sister is a nurse.

Testo corretto: _This is my family. My father's name is Paolo and my mother is called Anna. I have two brothers and one sister. My sister is a nurse._

- My ✗ father → ✓ father's name — Per dire "di qualcuno" si usa 's: my father's name (il nome di mio padre), Anna's car. _(spiegazione verificata)_
- have two ✗ brother → ✓ brothers and — Qui il nome va al plurale: two books, three brothers, many friends. _(spiegazione verificata)_ [a1-plurale]

Consiglio: Da ripassare: Il plurale dei nomi. Poi riscrivi il testo e fallo correggere di nuovo.

### 4. (A1) voto 6 · trovati 3/3

> My brother have a dog. The dog is very big and it's name is Max. He like to play in the park.

Testo corretto: _My brother has a dog. The dog is very big and its name is Max. He likes to play in the park._

- My brother ✗ have → ✓ has a — Al presente, con he, she, it (e con un nome singolare) il verbo prende la -s: she works, he goes, it has. _(spiegazione verificata)_ [a2-present-simple]
- big and ✗ it's → ✓ its name — "Its" (senza apostrofo) è il possessivo di una cosa o di un animale; "it's" vuol dire "it is". _(spiegazione verificata)_ [a1-possessivi]
- He ✗ like → ✓ likes to — Al presente, con he, she, it (e con un nome singolare) il verbo prende la -s: she works, he goes, it has. _(spiegazione verificata)_ [a2-present-simple]

Consiglio: Da ripassare: Il present simple; Aggettivi possessivi e famiglia. Poi riscrivi il testo e fallo correggere di nuovo.

### 5. (A1) voto 10 · trovati 0/0

> Hello, my name is Sara. I'm 22 years old and I'm from Naples. I'm a student at the university. I have a brother and a sister.

Testo corretto: _Hello, my name is Sara. I'm 22 years old and I'm from Naples. I'm a student at the university. I have a brother and a sister._


Consiglio: Nessun errore: ottimo lavoro!

### 6. (A1) voto 8 · trovati 1/2

> Marco is my friend. Her sister is a doctor and her name is Laura. Marco and her sister live in Turin.

Testo corretto: _Marco is my friend. Her sister is a doctor and her name is Laura. Marco and his sister live in Turin._

- Marco and ✗ her → ✓ his sister — "His" e "her" dipendono da chi possiede: his = di lui, her = di lei (Marco and his sister, Anna and her brother). _(regola, non visto dal modello)_ [a1-possessivi]

Consiglio: Da ripassare: Aggettivi possessivi e famiglia. Poi riscrivi il testo e fallo correggere di nuovo.

**Mancati:** Her sister is

### 7. (A1) voto 7 · trovati 2/2

> These is my house. It is not big but is very beautiful. There are three room and a little garden.

Testo corretto: _This is my house. It is not big but is very beautiful. There are three rooms and a little garden._

- ✗ These → ✓ This is — "This" (questo) è singolare, "these" (questi) è plurale: this is my house, these are my books. _(regola, non visto dal modello)_ [a1-this-that]
- are three ✗ room → ✓ rooms and — Qui il nome va al plurale: two books, three brothers, many friends. _(spiegazione verificata)_ [a1-plurale]

Consiglio: Da ripassare: This, that, these, those; Il plurale dei nomi. Poi riscrivi il testo e fallo correggere di nuovo.

### 8. (A1) voto 6 · trovati 3/3

> I am doctor. I work in a hospital in Florence. Every day I see many peoples. The people is very nice.

Testo corretto: _I am a doctor. I work in a hospital in Florence. Every day I see many people. The people are very nice._

- I am ✗ doctor → ✓ a doctor  — Con i mestieri serve l'articolo: I am a doctor, she is an engineer. _(spiegazione verificata)_ [a1-articoli]
- see many ✗ peoples → ✓ people  — Plurale irregolare: child → children, man → men, woman → women, person → people. People è già plurale. _(spiegazione verificata)_ [a1-plurale]
- The people ✗ is → ✓ are very — Con un soggetto plurale il verbo è "are" (o "were"): people are, the keys are, they are. _(spiegazione verificata)_ [a1-to-be]

Consiglio: Da ripassare: Gli articoli: a, an, the; Il plurale dei nomi; Il verbo essere (to be). Poi riscrivi il testo e fallo correggere di nuovo.

### 9. (A1) voto 7 · trovati 2/2

> Where you are from? I am from Spain. Are you english? No, I'm not. I am from Italy.

Testo corretto: _Where are you from? I am from Spain. Are you English? No, I'm not. I am from Italy._

- Where ✗ you are → ✓ are you from — Nelle domande il verbo essere va prima del soggetto: Where are you from? How old is she? _(spiegazione verificata)_ [a1-to-be-domande]
- Are you ✗ english → ✓ English  — In inglese nazionalità e lingue vogliono la maiuscola: Italian, English. _(spiegazione verificata)_ [a1-nazionalita]

Consiglio: Da ripassare: Essere: negazioni e domande; Paesi e nazionalità. Poi riscrivi il testo e fallo correggere di nuovo.

### 10. (A1) voto 8 · trovati 2/2

> My name is Luca. I am 40 years old. I am married and I have two childs. My wife is a teacher. Our children is at school now.

Testo corretto: _My name is Luca. I am 40 years old. I am married and I have two children. My wife is a teacher. Our children are at school now._

- have two ✗ childs → ✓ children  — Plurale irregolare: child → children, man → men, woman → women, person → people. People è già plurale. _(spiegazione verificata)_ [a1-plurale]
- Our children ✗ is → ✓ are at — Con un soggetto plurale il verbo è "are" (o "were"): people are, the keys are, they are. _(spiegazione verificata)_ [a1-to-be]

Consiglio: Da ripassare: Il plurale dei nomi; Il verbo essere (to be). Poi riscrivi il testo e fallo correggere di nuovo.

### 11. (A2) voto 6 · trovati 3/3

> Yesterday I go to the cinema with my friends. We see a funny film and after we eat a pizza.

Testo corretto: _Yesterday I went to the cinema with my friends. We saw a funny film and after we ate a pizza._

- Yesterday I ✗ go → ✓ went to — Per un'azione finita nel passato (yesterday, last week…) serve il past simple: go → went, see → saw, play → played. _(spiegazione verificata)_ [a2-past-simple]
- We ✗ see → ✓ saw a — Per un'azione finita nel passato (yesterday, last week…) serve il past simple: go → went, see → saw, play → played. _(spiegazione verificata)_ [a2-past-simple]
- after we ✗ eat → ✓ ate a — Per un'azione finita nel passato (yesterday, last week…) serve il past simple: go → went, see → saw, play → played. _(spiegazione verificata)_ [a2-past-simple]

Consiglio: Da ripassare: Il past simple. Poi riscrivi il testo e fallo correggere di nuovo.

### 12. (A1) voto 10 · trovati 0/0

> This is my friend Paolo. He is from Bari and he is a cook. His wife is English. Their children are very nice.

Testo corretto: _This is my friend Paolo. He is from Bari and he is a cook. His wife is English. Their children are very nice._


Consiglio: Nessun errore: ottimo lavoro! La prossima volta prova a scrivere qualche frase in più.

### 13. (A2) voto 5 · trovati 3/3

> I live in Rome since 2015. I like very much my city because is beautiful.

Testo corretto: _I have lived in Rome since 2015. I like my city very much because it is beautiful._

- ✗ I live → ✓ I have lived in — Per una situazione che dura da un momento del passato fino a oggi si usa il present perfect: I have lived here since 2015. _(regola, non visto dal modello)_ [b1-since-for]
- I ✗ like very much my city → ✓ like my city very much because — "Very much" va alla fine, dopo la cosa che ti piace: I like my city very much. _(regola, non visto dal modello)_
- city because ✗ is → ✓ it is beautiful — In inglese il soggetto non si può sottintendere: "è molto bello" si dice "it is very nice". _(spiegazione verificata)_ [a1-to-be]

Consiglio: Da ripassare: Since e for (da quanto tempo); Il verbo essere (to be). Poi riscrivi il testo e fallo correggere di nuovo.

### 14. (A1) voto 5 · trovati 4/4

> Hello, I am Francesca. I have 19 years and I am student. My hobbies are read books and listen music.

Testo corretto: _Hello, I am Francesca. I am 19 years old and I am a student. My hobbies are reading books and listen to music._

- ✗ I have 19 years → ✓ I am 19 years old and — L'età si dice con il verbo essere: I am 25 (years old), non "I have 25 years". _(spiegazione verificata)_ [a1-presentarsi]
- I am ✗ student → ✓ a student  — Con i mestieri serve l'articolo: I am a doctor, she is an engineer. _(spiegazione verificata)_ [a1-articoli]
- hobbies are ✗ read → ✓ reading books — Qui il verbo va nella forma in -ing: si usa così quando il verbo fa da nome, come in "My hobbies are reading and swimming" o "I like reading". _(spiegazione verificata)_
- books and ✗ listen → ✓ listen to music — Si dice "listen to": I listen to music, listen to me. _(spiegazione verificata)_

Consiglio: Da ripassare: Presentarsi: nome ed età; Gli articoli: a, an, the. Poi riscrivi il testo e fallo correggere di nuovo.

### 15. (A1) voto 5 · trovati 4/4

> In my bag there is a apple, two book and a umbrella. The keys is on the table.

Testo corretto: _In my bag there is an apple, two books and an umbrella. The keys are on the table._

- there is ✗ a → ✓ an apple — "An" si usa davanti a un suono vocalico (an apple, an hour), "a" davanti a un suono consonantico (a car, a university). _(spiegazione verificata)_ [a1-articoli]
- apple, two ✗ book → ✓ books and — Qui il nome va al plurale: two books, three brothers, many friends. _(spiegazione verificata)_ [a1-plurale]
- book and ✗ a → ✓ an umbrella — "An" si usa davanti a un suono vocalico (an apple, an hour), "a" davanti a un suono consonantico (a car, a university). _(spiegazione verificata)_ [a1-articoli]
- The keys ✗ is → ✓ are on — Con un soggetto plurale il verbo è "are" (o "were"): people are, the keys are, they are. _(spiegazione verificata)_ [a1-to-be]

Consiglio: Da ripassare: Gli articoli: a, an, the; Il plurale dei nomi; Il verbo essere (to be). Poi riscrivi il testo e fallo correggere di nuovo.

### 16. (A2) voto 5 · trovati 4/4

> My mother don't work. She stay at home and she cook very well. My father work in a bank.

Testo corretto: _My mother doesn't work. She stays at home and she cooks very well. My father works in a bank._

- My mother ✗ don't → ✓ doesn't work — Con he, she, it (e con un nome singolare) la negazione è "doesn't", non "don't". _(spiegazione verificata)_ [a2-present-simple]
- She ✗ stay → ✓ stays at — Al presente, con he, she, it (e con un nome singolare) il verbo prende la -s: she works, he goes, it has. _(spiegazione verificata)_ [a2-present-simple]
- and she ✗ cook → ✓ cooks very — Al presente, con he, she, it (e con un nome singolare) il verbo prende la -s: she works, he goes, it has. _(spiegazione verificata)_ [a2-present-simple]
- My father ✗ work → ✓ works in — Al presente, con he, she, it (e con un nome singolare) il verbo prende la -s: she works, he goes, it has. _(spiegazione verificata)_ [a2-present-simple]

Consiglio: Da ripassare: Il present simple. Poi riscrivi il testo e fallo correggere di nuovo.

### 17. (A2) voto 6 · trovati 2/2

> Do you can help me? I don't understand this exercise. Is very difficult for me.

Testo corretto: _Can you help me? I don't understand this exercise. It is very difficult for me._

- ✗ Do you can → ✓ Can you help — Can fa la domanda da solo, senza do: Can you help me? _(regola, non visto dal modello)_ [a2-modali]
- ✗ Is → ✓ It is very — In inglese il soggetto non si può sottintendere: "è molto bello" si dice "it is very nice". _(regola, non visto dal modello)_ [a1-to-be]

Consiglio: Da ripassare: Can, must e have to; Il verbo essere (to be). Poi riscrivi il testo e fallo correggere di nuovo.

### 18. (A2) voto 10 · trovati 0/0

> Last summer I went to London with my sister. We visited many museums and we ate fish and chips. It was a wonderful holiday.

Testo corretto: _Last summer I went to London with my sister. We visited many museums and we ate fish and chips. It was a wonderful holiday._


Consiglio: Nessun errore: ottimo lavoro! La prossima volta prova a scrivere qualche frase in più.

### 19. (A2) voto 7 · trovati 2/2

> I am agree with you. English is more easy than German, but the pronunciation is difficult.

Testo corretto: _I agree with you. English is easier than German, but the pronunciation is difficult._

- ✗ I am agree → ✓ I agree with — "Essere d'accordo" in inglese è un verbo: I agree, non "I am agree". _(spiegazione verificata)_
- English is ✗ more easy → ✓ easier than — Gli aggettivi corti fanno il comparativo con -er, senza more: easy → easier, big → bigger (good → better). _(spiegazione verificata)_ [a2-comparativi]

Consiglio: Da ripassare: Comparativi e superlativi. Poi riscrivi il testo e fallo correggere di nuovo.

### 20. (A2) voto 7 · trovati 2/2

> Tomorrow I go to the doctor because I have the fever. I am very tired and I have hungry.

Testo corretto: _Tomorrow I go to the doctor because I have a fever. I am very tired and I am hungry._

- I have ✗ the → ✓ a fever — Con febbre, mal di testa e raffreddore si usa "a": I have a fever, I have a headache, I have a cold. _(regola, non visto dal modello)_
- and I ✗ have → ✓ am hungry — "Avere fame, sete, freddo, caldo, sonno, paura" in inglese si dice con essere: I am hungry, I am cold. _(spiegazione verificata)_ [a1-to-be]

Consiglio: Da ripassare: Il verbo essere (to be). Poi riscrivi il testo e fallo correggere di nuovo.
