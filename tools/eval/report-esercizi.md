# Esercizi generati dall'IA (Mac, Qwen3.5 2B)

Stessa strada dell'app (`src/ai/eserciziIA.ts`): frasi dal modello → controlli → ritraduzione → esercizi.

| Misura | Risultato |
|---|---|
| Prove (unità × tipo) | 10 |
| JSON valido | 70/70 |
| Frasi scritte dal modello | 160 |
| … scartate dai controlli | 112 (la ritraduzione non torna: 29, italiano sbagliato: 54, doppione: 10, parole nuove: 12, lunghezza: 3, maiuscola o punto: 4) |
| Esercizi creati | 37 (+ 23 presi dal corso perché le frasi non bastavano) |
| Tempo per 6 esercizi (media) | 26.4 s · 632 token |

## Tutte le frasi del modello

✓ = usata, ✗ = scartata (motivo). Tra parentesi la ritraduzione.

### a1-u1 · misti

- ✓ I'm tired. — _Sono stanco._ (I'm tired.) [a1-to-be]
- ✓ You're a good friend. — _Sei un amico buono._ (You're a good friend.) [a1-to-be]
- ✗ (la ritraduzione non torna) It's hot. — _C'è molto caldo._ (It's very hot.) [a1-to-be]
- ✗ (la ritraduzione non torna) We're going home. — _Andiamo a casa._ (Let's go home.) [a1-to-be]
- ✓ I'm from the United Kingdom. — _Sono dal Regno Unito._ (I am from the United Kingdom.) [a1-nazionalita]
- ✗ (italiano sbagliato (parole italiane nuove (ela))) She is French. — _Ela è francese._ [a1-nazionalita]
- ✗ (italiano sbagliato (parole italiane nuove (americano))) I'm American. — _Sono americano/a._ [a1-nazionalita]
- ✗ (la ritraduzione non torna) They are German. — _Sono tedeschi/tedesca._ (I am German / Germana.) [a1-nazionalita]
- ✓ I'm not at home. — _Non sono a casa._ (I'm not at home.) [a1-to-be-domande]
- ✗ (la ritraduzione non torna) She isn't right. — _Non è giusta._ (That's not right.) [a1-to-be-domande]
- ✓ It's not expensive. — _Non è costoso._ (It's not expensive.) [a1-to-be-domande]
- ✗ (la ritraduzione non torna) They aren't teachers. — _Non sono insegnanti._ (I'm not teachers.) [a1-to-be-domande]
- ✓ Hi, I'm Sarah. — _Ciao, sono Sarah._ (Hi, I'm Sarah.) [a1-saluti]
- ✗ (la ritraduzione non torna) Hello, where are you going? — _Buongiorno, dove stai andando?_ (Good morning, where are you going?) [a1-saluti]
- ✗ (la ritraduzione non torna) Goodbye, I'll see you soon. — _Buona parte, ti vedrò presto._ (I'll see you soon.) [a1-saluti]
- ✗ (doppione) Hi, how are you? — _Ciao, come stai?_ [a1-saluti]

Esercizi:

- **Scelta**: Come si dice: «Sono stanco.» → I have tired years. · I have tired years old. · **I'm tired.**
- **Completa**: You're ___ good friend. (a / an) → a (Sei un amico buono.)
- **Traduci**: Sono dal Regno Unito. → I'm from the United Kingdom.
- **Riordina**: I'm not at home. (Non sono a casa.)

### a1-u1 · scelta

- ✗ (doppione) Hi, how are you? — _Ciao, come stai?_ [a1-saluti]
- ✗ (la ritraduzione non torna) Goodbye, see you soon. — _Buona parte, vedrò presto._ (Most of it, I'll see you soon.) [a1-saluti]
- ✗ (la ritraduzione non torna) Thanks for your help. — _Grazie per il tuo aiuto._ (Thank you for your help.) [a1-saluti]
- ✗ (la ritraduzione non torna) Bye, it's getting late. — _Buona sera, è tardi._ (Good evening, it's late.) [a1-saluti]
- ✗ (doppione) How are you? — _Come stai?_ [a1-presentarsi]
- ✗ (italiano sbagliato (parole italiane nuove (ventenne))) I'm twenty years old. — _Sono ventenne._ [a1-presentarsi]
- ✗ (italiano sbagliato (parole italiane nuove (dirmi))) Can you tell me your age? — _Puoi dirmi la tua età?_ [a1-presentarsi]
- ✗ (italiano sbagliato (età con essere (si dice ho … anni))) I am twenty-two. — _Sono ventuno._ [a1-presentarsi]
- ✓ It is expensive. — _È costoso._ (It's expensive.) [a1-to-be-domande]
- ✓ It is wrong. — _È sbagliato._ (It's wrong.) [a1-to-be-domande]
- ✗ (la ritraduzione non torna) It is right. — _È corretto._ (It's correct.) [a1-to-be-domande]
- ✗ (la ritraduzione non torna) It is no teacher. — _Non è un insegnante._ (It's not a teacher.) [a1-to-be-domande]
- ✗ (doppione) I'm a student. — _Sono uno studente._ [a1-to-be]
- ✗ (doppione) You're my friend. — _Sei mio amico._ [a1-to-be]
- ✗ (doppione) Sara is happy. — _Sara è felice._ [a1-to-be]
- ✗ (italiano sbagliato (essere caldo/freddo (si dice avere caldo/freddo))) It is hot outside. — _Fuori è molto caldo._ [a1-to-be]

Esercizi:


### a1-u1 · completa

- ✗ (italiano sbagliato (di/da + paese senza articolo)) I am from Germany. — _Vengo da Germania._ [a1-nazionalita]
- ✓ I am French. — _Sono francese._ (I am French.) [a1-nazionalita]
- ✓ I am Spanish. — _Sono spagnolo._ (I am Spanish.) [a1-nazionalita]
- ✗ (italiano sbagliato (di/da + paese senza articolo)) I am from Italy. — _Sono di Italia._ [a1-nazionalita]
- ✓ I'm not at home. — _Non sono a casa._ (I'm not at home.) [a1-to-be-domande]
- ✗ (la ritraduzione non torna) She isn't right. — _Non è giusta._ (That's not right.) [a1-to-be-domande]
- ✗ (la ritraduzione non torna) He isn't a teacher. — _Non è un insegnante._ (That's not a teacher.) [a1-to-be-domande]
- ✗ (la ritraduzione non torna) Is it wrong? — _È sbagliato?_ (Is that wrong?) [a1-to-be-domande]
- ✗ (italiano sbagliato (parole italiane nuove (vederti))) Hello, I am very happy to see you. — _Buongiorno, sono molto felice di vederti._ [a1-saluti]
- ✗ (parole nuove (need, water)) Hi, I need some water. — _Ciao, ho bisogno di acqua._ [a1-saluti]
- ✗ (italiano sbagliato (parole italiane nuove (prenditi, cura))) Goodbye, please take care of yourself. — _Buona sera, prenditi cura di te._ [a1-saluti]
- ✗ (italiano sbagliato (parole italiane nuove (addio))) Bye, I love you very much. — _Addio, ti amo molto._ [a1-saluti]
- ✗ (la ritraduzione non torna) I'm tired from running. — _Mi sento stanco dopo correre._ (I feel tired after running.) [a1-to-be]
- ✓ My friend is happy. — _La mia amica è felice._ (My friend is happy.) [a1-to-be]
- ✗ (italiano sbagliato (essere caldo/freddo (si dice avere caldo/freddo))) She is hot today. — _Stasera è caldo._ [a1-to-be]
- ✗ (doppione) I'm a student. — _Io sono uno studente._ [a1-to-be]

Esercizi:

- **Completa**: I ___ French. (to be) → am (Sono francese.)
- **Completa**: I ___ Spanish. (to be) → am (Sono spagnolo.)
- **Completa**: My friend ___ happy. (to be) → is (La mia amica è felice.)

### a1-u1 · traduci

- ✗ (italiano sbagliato (essere caldo/freddo (si dice avere caldo/freddo))) My friend is very hot today. — _Il mio amico è molto caldo oggi._ [a1-to-be]
- ✓ I am tired of my homework. — _Sono stanco dei miei compiti._ (I'm tired of my homework.) [a1-to-be]
- ✗ (italiano sbagliato (parole italiane nuove (maestro))) She is happy to see her new teacher. — _Lei è felice di vedere il suo nuovo maestro._ [a1-to-be]
- ✗ (italiano sbagliato (essere caldo/freddo (si dice avere caldo/freddo))) I am cold and I like my coat. — _Sono freddo e mi piace la mia sciarpa._ [a1-to-be]
- ✗ (italiano sbagliato (di/da + paese senza articolo)) I'm from France. — _Sono di Francia._ [a1-nazionalita]
- ✓ I am French. — _Sono francese._ (I am French.) [a1-nazionalita]
- ✓ I speak Spanish. — _Parlo spagnolo._ (I speak Spanish.) [a1-nazionalita]
- ✓ I am English. — _Sono inglese._ (I am English.) [a1-nazionalita]
- ✗ (doppione) Hello! How are you? — _Salve! Come stai?_ [a1-saluti]
- ✗ (la ritraduzione non torna) Hi, I'm fine, thanks. — _Ciao, sto bene, grazie._ (Hi, I'm doing well, thank you.) [a1-saluti]
- ✗ (la ritraduzione non torna) Goodbye! See you later. — _Buona parte! Ti vedo tardi._ (Good luck! See you later.) [a1-saluti]
- ✗ (la ritraduzione non torna) Hi, thanks for your help. — _Ciao, grazie per l'aiuto._ (Hi, thanks for the help.) [a1-saluti]
- ✗ (italiano sbagliato (età con essere (si dice ho … anni))) Hello, I am Sara. I'm ten. — _Ciao, sono Sara. Sono dieci._ [a1-presentarsi]
- ✗ (italiano sbagliato (età con essere (si dice ho … anni))) I am ten years old. I'm small. — _Sono dieci anni. Sono piccola._ [a1-presentarsi]
- ✓ My name is Leo. I'm old. — _Il mio nome è Leo. Sono vecchio._ (My name is Leo. I am old.) [a1-presentarsi]
- ✗ (la ritraduzione non torna) I am a boy. I have an old hat. — _Sono un ragazzo. Ho un cappotto vecchio._ (I am a boy. I have an old coat.) [a1-presentarsi]

Esercizi:

- **Traduci**: Sono stanco dei miei compiti. → I am tired of my homework.
- **Traduci**: Sono francese. → I am French.
- **Traduci**: Parlo spagnolo. → I speak Spanish.
- **Traduci**: Sono inglese. → I am English.
- **Traduci**: Il mio nome è Leo. Sono vecchio. → My name is Leo. I'm old.

### a1-u1 · riordina

- ✗ (italiano sbagliato (età con essere (si dice ho … anni))) I'm two. — _Sono due._ [a1-presentarsi]
- ✗ (italiano sbagliato (età con essere (si dice ho … anni))) I'm three. — _Sono tre._ [a1-presentarsi]
- ✗ (italiano sbagliato (età con essere (si dice ho … anni))) I'm ten. — _Sono dieci._ [a1-presentarsi]
- ✗ (italiano sbagliato (età con essere (si dice ho … anni))) I'm twenty. — _Sono ventuno._ [a1-presentarsi]
- ✓ I'm tired. — _Sono stanco._ (I'm tired.) [a1-to-be]
- ✓ You're happy. — _Sei felice._ (You're happy.) [a1-to-be]
- ✗ (italiano sbagliato (essere caldo/freddo (si dice avere caldo/freddo))) It's cold. — _È freddo._ [a1-to-be]
- ✓ He's a student. — _È uno studente._ (He's a student.) [a1-to-be]
- ✓ Hi, what are you doing today? — _Ciao, cosa stai facendo oggi?_ (Hi, what are you doing today?) [a1-saluti]
- ✗ (la ritraduzione non torna) Goodbye, I will see you soon. — _Buona parte, ti vedrò presto._ (Most of you, I'll see you soon.) [a1-saluti]
- ✓ Thank you for your help. — _Grazie per la tua aiuto._ (Thank you for your help.) [a1-saluti]
- ✗ (italiano sbagliato (parole italiane nuove (bel))) Bye, have a nice day! — _Buona parte, un bel giorno!_ [a1-saluti]
- ✓ I'm from France. — _Sono dalla Francia._ (I am from France.) [a1-nazionalita]
- ✓ I am Spanish. — _Sono spagnolo._ (I am Spanish.) [a1-nazionalita]
- ✓ I'm German. — _Sono tedesco._ (I am German.) [a1-nazionalita]
- ✗ (doppione) I'm Italian. — _Sono italiano._ [a1-nazionalita]

Esercizi:

- **Riordina**: I'm tired. (Sono stanco.)
- **Riordina**: You're happy. (Sei felice.)
- **Riordina**: He's a student. (È uno studente.) + parola in più: an
- **Riordina**: Hi, what are you doing today? (Ciao, cosa stai facendo oggi?) + parola in più: is
- **Riordina**: Thank you for your help. (Grazie per la tua aiuto.)
- **Riordina**: I'm from France. (Sono dalla Francia.)

### a1-u2 · misti

- ✗ (italiano sbagliato (del mio padre)) My mother is my father's wife. — _Mia madre è la moglie del mio padre._ [a1-possessivi]
- ✗ (italiano sbagliato (il mio fratello)) My brother and my sister are my parents' children. — _Il mio fratello e la mia sorella sono i figli dei miei genitori._ [a1-possessivi]
- ✗ (italiano sbagliato (del mio fratello)) My parents are my brother and my sister's parents. — _I miei genitori sono i genitori del mio fratello e della mia sorella._ [a1-possessivi]
- ✗ (italiano sbagliato (il mio fratello)) My parents and my brother are my parents' children. — _I miei genitori e il mio fratello sono i figli dei miei genitori._ [a1-possessivi]
- ✗ (lunghezza) I have a nurse who can help me with my homework. — _Ho una infermiera che può aiutarmi con le mie compiti._ [a1-articoli]
- ✗ (parole nuove (gave, breakfast)) The doctor gave me an apple for breakfast. — _Il dottore mi ha dato una mela per colazione._ [a1-articoli]
- ✗ (lunghezza) It is an hour of the day when we will leave. — _È un'ora del giorno in cui andremo via._ [a1-articoli]
- ✗ (la ritraduzione non torna) I have a key to my house. — _Ho una chiave alla mia casa._ (I have a key at my house.) [a1-articoli]
- ✗ (italiano sbagliato (questo penna)) This pen is mine. — _Questo penna è mia._ [a1-this-that]
- ✗ (la ritraduzione non torna) These shoes are nice. — _Queste scarpe sono belle._ (These shoes are beautiful.) [a1-this-that]
- ✓ That phone is old. — _Quello telefono è vecchio._ (That phone is old.) [a1-this-that]
- ✓ Those hats are new. — _Quelli cappelli sono nuovi._ (Those hats are new.) [a1-this-that]
- ✗ (italiano sbagliato (parole italiane nuove (gente))) There are many people in the park. — _C'è molta gente nel parco._ [a1-plurale]
- ✗ (parole nuove (read, library)) The children read books in the library. — _I bambini leggono libri nella biblioteca._ [a1-plurale]
- ✓ There is a box on the table. — _C'è una scatola sul tavolo._ (There is a box on the table.) [a1-plurale]
- ✗ (parole nuove (needs, read)) The person needs a book to read. — _La persona ha bisogno di un libro da leggere._ [a1-plurale]

Esercizi:

- **Scelta**: Come si dice: «Quello telefono è vecchio.» → That phone are old. · Those phone is old. · **That phone is old.**
- **Completa**: Those hats ___ new. (to be) → are (Quelli cappelli sono nuovi.)
- **Traduci**: C'è una scatola sul tavolo. → There is a box on the table.

### a1-u2 · scelta

- ✓ I have a doctor's appointment tomorrow. — _Ho un appuntamento con il medico domani._ (I have a doctor's appointment tomorrow.) [a1-articoli]
- ✗ (italiano sbagliato (la infermiera)) The nurse brought some food for the children. — _La infermiera ha portato del cibo per i bambini._ [a1-articoli]
- ✗ (parole nuove (need, finish, homework)) I need an hour to finish my homework. — _Ho un'ora per finire i compiti._ [a1-articoli]
- ✓ Look, that apple is an orange. — _Guarda, quella mela è un'arancia._ (Look, that apple is an orange.) [a1-articoli]
- ✓ I love my wife. — _Amo mia moglie._ (I love my wife.) [a1-possessivi]
- ✓ My parents love me. — _I miei genitori mi amano._ (My parents love me.) [a1-possessivi]
- ✗ (italiano sbagliato (parole italiane nuove (ella))) She is my daughter. — _Ella è mia figlia._ [a1-possessivi]
- ✓ They are my parents. — _Loro sono i miei genitori._ (They are my parents.) [a1-possessivi]
- ✗ (la ritraduzione non torna) I see many children at the park. — _Vedo molti bambini nel parco._ (I see many children in the park.) [a1-plurale]
- ✓ There are many people in the city. — _Ci sono molte persone nella città._ (There are many people in the city.) [a1-plurale]
- ✗ (parole nuove (loves, reading)) She is a woman who loves reading. — _Lei è una donna che ama leggere._ [a1-plurale]
- ✗ (italiano sbagliato (parole italiane nuove (egli, velocemente))) He is a man who drives fast. — _Egli è un uomo che guida velocemente._ [a1-plurale]
- ✗ (italiano sbagliato (questo penna)) This pen is very old. — _Questo penna è molto vecchia._ [a1-this-that]
- ✓ These shoes are beautiful. — _Queste scarpe sono bellissime._ (These shoes are beautiful.) [a1-this-that]
- ✓ I have two old books. — _Ho due vecchi libri._ (I have two old books.) [a1-this-that]
- ✓ That house is new. — _Quella casa è nuova._ (That house is new.) [a1-this-that]

Esercizi:

- **Scelta**: Come si dice: «Guarda, quella mela è un'arancia.» → **Look, that apple is an orange.** · Look, those apple is an orange. · Look, that apple is a orange.
- **Scelta**: Come si dice: «Ci sono molte persone nella città.» → There are many person in the city. · There are many persons in the city. · **There are many people in the city.**
- **Scelta**: Come si dice: «Queste scarpe sono bellissime.» → **These shoes are beautiful.** · This shoes are beautiful. · These shoes is beautiful.
- **Scelta**: Come si dice: «Ho due vecchi libri.» → I have two old bookes. · I have two old book. · **I have two old books.**
- **Scelta**: Come si dice: «Quella casa è nuova.» → That house are new. · Those house is new. · **That house is new.**

### a1-u2 · completa

- ✗ (italiano sbagliato (parole italiane nuove (sposi))) My parents are married. — _I miei genitori sono sposi._ [a1-possessivi]
- ✗ (italiano sbagliato (il mio fratello)) My brother is a doctor. — _Il mio fratello è medico._ [a1-possessivi]
- ✗ (italiano sbagliato (la mia madre)) Her mother is a teacher. — _La mia madre è insegnante._ [a1-possessivi]
- ✗ (la ritraduzione non torna) They are my parents. — _Sono i miei genitori._ (I am my parents.) [a1-possessivi]
- ✓ I have three boxes in my room. — _Ho tre scatole in mia camera._ (I have three boxes in my room.) [a1-plurale]
- ✗ (la ritraduzione non torna) We are going to Rome and Milan. — _Andiamo a Roma e a Milano._ (Let's go to Rome and Milan.) [a1-plurale]
- ✗ (la ritraduzione non torna) She is a person who loves books. — _È una persona che ama i libri._ (It's a person who loves books.) [a1-plurale]
- ✓ There are many children at the park. — _Ci sono molti bambini al parco._ (There are many children at the park.) [a1-plurale]
- ✓ This is my new pen. — _Questo è la mia nuova penna._ (This is my new pen.) [a1-this-that]
- ✓ That is my old phone. — _Quello è il mio vecchio telefono._ (That is my old phone.) [a1-this-that]
- ✓ These are my beautiful shoes. — _Questi sono le mie belle scarpe._ (These are my beautiful shoes.) [a1-this-that]
- ✗ (italiano sbagliato (parole italiane nuove (pennarecchie))) Those are my old pens. — _Quelli sono le mie vecchie pennarecchie._ [a1-this-that]
- ✗ (italiano sbagliato (parole italiane nuove (chiaviere))) I have a key to open the door. — _Ho una chiaviere per aprire la porta._ [a1-articoli]
- ✗ (parole nuove (need, finish, work)) I need an hour to finish the work. — _Ho un'ora per finire il lavoro._ [a1-articoli]
- ✗ (italiano sbagliato (parole italiane nuove (visitando))) The doctor is visiting the sick patient. — _L'ospedale sta visitando il paziente malato._ [a1-articoli]
- ✗ (italiano sbagliato (la infermiera)) The nurse gave me a new medicine. — _La infermiera mi ha dato un nuovo farmaco._ [a1-articoli]

Esercizi:

- **Completa**: I have three ___ in my room. (box) → boxes (Ho tre scatole in mia camera.)
- **Completa**: There ___ many children at the park. (to be) → are (Ci sono molti bambini al parco.)
- **Completa**: This ___ my new pen. (to be) → is (Questo è la mia nuova penna.)
- **Completa**: That ___ my old phone. (to be) → is (Quello è il mio vecchio telefono.)
- **Completa**: These ___ my beautiful shoes. (to be) → are (Questi sono le mie belle scarpe.)

### a1-u2 · traduci

- ✗ (italiano sbagliato (questo penna)) This pen is mine. — _Questo penna è mia._ [a1-this-that]
- ✓ These shoes are old. — _Queste scarpe sono vecchie._ (These shoes are old.) [a1-this-that]
- ✗ (doppione) That house is beautiful. — _Quella casa è bella._ [a1-this-that]
- ✓ I have this book. — _Ho questo libro._ (I have this book.) [a1-this-that]
- ✓ The doctor is a bit old for me. — _Il medico è un po' vecchio per me._ (The doctor is a bit old for me.) [a1-articoli]
- ✗ (italiano sbagliato (la infermiera)) I want to buy an hour with the nurse. — _Voglio comprare un'ora con la infermiera._ [a1-articoli]
- ✗ (parole nuove (bit, heavy)) The key is a bit heavy for me. — _La chiave è un po' pesante per me._ [a1-articoli]
- ✗ (parole nuove (want, eat)) I want to eat an apple with my friend. — _Voglio mangiare una mela con il mio amico._ [a1-articoli]
- ✗ (italiano sbagliato (il mio padre)) My father is my father. — _Il mio padre è il mio padre._ [a1-possessivi]
- ✗ (italiano sbagliato (il mio fratello)) My brother is my brother. — _Il mio fratello è il mio fratello._ [a1-possessivi]
- ✗ (italiano sbagliato (il mio marito)) My husband is my husband. — _Il mio marito è il mio marito._ [a1-possessivi]
- ✗ (italiano sbagliato (il mio figlio)) My son is my son. — _Il mio figlio è il mio figlio._ [a1-possessivi]
- ✗ (italiano sbagliato (la mia sorella)) My sister has two boxes in her room. — _La mia sorella ha due scatole nella sua camera._ [a1-plurale]
- ✗ (italiano sbagliato (parole italiane nuove (antica))) The children are playing with the old box. — _I bambini stanno giocando con l'antica scatola._ [a1-plurale]
- ✗ (parole nuove (near, river)) There is a city near the river. — _C'è una città vicino al fiume._ [a1-plurale]
- ✗ (italiano sbagliato (età con essere (si dice ho … anni))) Man, woman and child are three kinds of people. — _Il uomo, la donna e l'infante sono tre tipi di persone._ [a1-plurale]

Esercizi:

- **Traduci**: Queste scarpe sono vecchie. → These shoes are old.
- **Traduci**: Ho questo libro. → I have this book.
- **Traduci**: Il medico è un po' vecchio per me. → The doctor is a bit old for me.

### a1-u2 · riordina

- ✗ (maiuscola o punto) This is a new pen. (Questo è una matita nuova.) — _Questa è una matita nuova._ [a1-this-that]
- ✗ (maiuscola o punto) Those shoes are old. (Quelli sono scarpe vecchie.) — _Quelli sono scarpe vecchie._ [a1-this-that]
- ✗ (maiuscola o punto) I have a beautiful phone. (Ho un telefono bellissimo.) — _Ho un telefono bellissimo._ [a1-this-that]
- ✗ (maiuscola o punto) These are my shoes. (Queste sono le mie scarpe.) — _Queste sono le mie scarpe._ [a1-this-that]
- ✓ I have a doctor to see. — _Ho un medico da vedere._ (I have a doctor to see.) [a1-articoli]
- ✗ (parole nuove (need, breakfast)) I need an egg for breakfast. — _Ho bisogno di un uovo per la colazione._ [a1-articoli]
- ✗ (la ritraduzione non torna) She bought a key today. — _Ha comprato una chiave oggi._ (He bought a key today.) [a1-articoli]
- ✗ (la ritraduzione non torna) It's an hour to the station. — _È un'ora alla stazione._ (It's one hour to the station.) [a1-articoli]
- ✗ (lunghezza) My father and I are very old. We are eighty years old. — _Il mio padre e io sono molto vecchi. Siamo ottant'anni._ [a1-possessivi]
- ✗ (italiano sbagliato (la mia madre)) My mother is a doctor. — _La mia madre è un medico._ [a1-possessivi]
- ✗ (italiano sbagliato (il mio figlio)) She is my daughter. — _Lui è il mio figlio._ [a1-possessivi]
- ✗ (italiano sbagliato (il suo padre)) Her father is a teacher. — _Il suo padre è un insegnante._ [a1-possessivi]
- ✓ There are four boxes on the table. — _Ci sono quattro scatole sul tavolo._ (There are four boxes on the table.) [a1-plurale]
- ✗ (parole nuove (play, games, park)) Children play games in the park. — _I bambini giocano nei parchi._ [a1-plurale]
- ✗ (italiano sbagliato (i persone)) People love big cities. — _I persone amano le grandi città._ [a1-plurale]
- ✓ There are three books in my bag. — _Ci sono tre libri nella mia borsa._ (There are three books in my bag.) [a1-plurale]

Esercizi:

- **Riordina**: I have a doctor to see. (Ho un medico da vedere.) + parola in più: an
- **Riordina**: There are four boxes on the table. (Ci sono quattro scatole sul tavolo.) + parola in più: is
- **Riordina**: There are three books in my bag. (Ci sono tre libri nella mia borsa.) + parola in più: is

