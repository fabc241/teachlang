<p align="center">
  <img src="assets/teddy/saluta.png" alt="Teddy, the TeachLang corgi mascot, waving" width="180">
</p>

<p align="center">
  <img src="docs/readme/title.svg" alt="TeachLang" width="420">
</p>

<p align="center">
  <strong>An English course for Italian speakers, with an AI teacher that runs entirely on the phone.</strong><br>
  No account, no cloud, no internet needed once the models are downloaded.
</p>

<p align="center">
  <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-1D3A6E">
  <img alt="React Native 0.88" src="https://img.shields.io/badge/React%20Native-0.88-1D3A6E">
  <img alt="iOS and Android" src="https://img.shields.io/badge/platforms-iOS%20%7C%20Android-1D3A6E">
  <img alt="Levels A1 to C2" src="https://img.shields.io/badge/levels-A1%E2%80%93C2-EF6A32">
  <img alt="On-device AI" src="https://img.shields.io/badge/AI-on--device-C9481B">
  <img alt="MIT License" src="https://img.shields.io/badge/license-MIT-1D3A6E">
</p>

---

## What it is

TeachLang teaches English to Italian speakers from **A1 to C2**, and is designed first of all for adults
aged 50–60: large, highly legible text (Atkinson Hyperlegible Next), high contrast, one coloured action
per screen and a friendly mascot, **Teddy** the corgi.

It runs on **iPhone and Android** phones (Android 10 or later) from the same code. The AI features need
a phone with at least 4 GB of memory (on iPhone, the iPhone 11 or later); the lessons work without them.

The app's interface and lessons are **in Italian**, because that is the learners' language. The code,
comments and documentation in this repository are in English.

## Features

| Area | What you get |
|---|---|
| **Course** | 27 units, 77 lessons and about 700 exercises (multiple choice, complete the sentence, translate, reorder), each lesson built on a verified grammar card. End-of-unit tests unlock the next unit. |
| **Placement test** | 15 adaptive questions that estimate your level and skip the units you already know. |
| **The Prof** | An AI teacher (Qwen3.5 2B) that answers grammar questions. It never answers "from memory": it explains a hand-written, verified grammar card, and the examples it shows are copied from that card. |
| **Listening** | Dictations, "listen and choose" and dialogues read by an on-device English voice (Supertonic 3), with slow, normal and fast speeds. |
| **Speaking** | Read aloud or answer aloud; Whisper transcribes on the phone and every word is coloured green, orange or red. |
| **Writing** | Short compositions corrected by the Prof, with explanations backed by more than 100 hand-written rules for typical Italian mistakes. |
| **Voice conversation** | 10 role-play scenarios (at the bar, at the doctor's, a job interview…) with goals the app checks for you. |
| **Games** | Word Memory, Hangman, Flash sentence, Quick listening, Tongue twisters and Spot the mistake. |
| **Motivation** | Points, day streaks, a daily goal and medals for every milestone. |

## Privacy by design

Every model runs **on the device** through the [QVAC SDK](https://github.com/tetherto/qvac):

- the student's voice and texts never leave the phone; recordings are deleted right after transcription;
- the only logs are timing numbers, and they are switched off in release builds;
- the Course, Listening, Speaking and Games work even before the AI models (about 1.7 GB) are downloaded.

## How the AI is kept honest

Small models make mistakes, so TeachLang never shows model output without a safety net:

- **Grounded answers**: the Prof explains a verified grammar card; a filter removes any sentence that presents a known mistake as correct.
- **Rule-checked corrections**: the model only rewrites the student's text; the app diffs it word by word, and verified rules supply the explanations.
- **Checked exercises**: generated sentences must pass grammar rules, a vocabulary check, an Italian grammar check and a back-translation test before they become exercises.
- **Checked dialogue**: every role-play line is validated (correct English, no Italian, length) with a hand-written fallback.

The measurements behind these choices are in [`docs/`](docs) and the test benches in [`tools/eval/`](tools/eval).

## Getting started

Requirements: a recent Node.js LTS, npm; for iOS a Mac with Xcode, for Android JDK 17 and the Android SDK (NDK 29).

```bash
npm install
```

Try the interface in the browser (the AI models are simulated there):

```bash
npx expo start --web
```

Run on an iPhone (the models need a real device with at least 4 GB of RAM):

```bash
echo "APPLE_TEAM_ID=<your Apple team id>" > .env.local
npx expo run:ios --device
```

`.env.local` is ignored by git; `app.config.js` reads the team ID from it.

Run on Android (arm64 phones with Android 10 or later; the emulator works for everything but speed):

```bash
npx expo run:android --variant release
```

Setup, emulator and Android-specific notes: [docs/android.md](docs/android.md).

## Scripts

| Command | What it does |
|---|---|
| `npm test` | Runs the Jest test suite (content checks, scoring, correction rules, games, progress). |
| `npm run typecheck` | TypeScript check. |
| `npm run lint` | ESLint via Expo. |
| `npm run valida` | Validates all course content and prints a summary per level. |

## Project structure

Source file and identifier names are in Italian, matching the domain of the app.

```
src/
  app/        screens (Expo Router): corso = course, pratica = practice, giochi = games, prof, impostazioni = settings
  content/    course data per level: levels, schede (grammar cards), ascolto (listening), parlato (speaking),
              scrittura (writing), giochi (games), scenari (role-play), ingresso (placement test)
  ai/         on-device models and their logic: prof, scrittura (correction), regole (rules), scoring, voce (voice), whisper
  engine/     answer checking, lesson sessions, placement test
  progress/   points, streaks, medals, course path
  ui/         shared components and theme
__tests__/    Jest tests
tools/eval/   test benches run on a Mac with the same models (reports are raw Italian model output)
docs/         design decisions and measurements, phase by phase
```

## Documentation

- [Technical decisions](docs/technical-decisions.md) — model choice and on-device benchmarks
- [Android version](docs/android.md) — build setup and what differs from iOS
- Phases [1](docs/phase-1.md) · [2](docs/phase-2.md) · [3](docs/phase-3.md) · [4](docs/phase-4.md) · [5](docs/phase-5.md) · [6](docs/phase-6.md) · [7](docs/phase-7.md) ([B1](docs/phase-7-b1.md), [B2](docs/phase-7-b2.md), [C1](docs/phase-7-c1.md), [C2](docs/phase-7-c2.md)) · [8](docs/phase-8.md)

## License

The code is released under the [MIT License](LICENSE).

The AI models and some bundled components have their own licences (Qwen3.5: Apache 2.0, Whisper and
Silero VAD: MIT, Supertonic 3: BigScience OpenRAIL-M, Atkinson Hyperlegible Next: SIL OFL 1.1, and others).
The full list is in the app under Settings → Licences and in [`src/content/licenze.ts`](src/content/licenze.ts).
