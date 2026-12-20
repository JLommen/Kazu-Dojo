# Kazu Dojo

A simple Japanese learning app for practicing numbers and dates. Built with Vue 3 and TypeScript.

## What it does

- Generate random numbers with Japanese readings, with or without counters
- Practice dates and times in Japanese
- Listen to the pronunciation
- Customizable settings for different practice modes

## Setup

Needs Node 22.12 or newer.

```bash
npm install
npm run dev
```

Audio uses your browser's Japanese voice. For the better Google voice, see [TTS_SETUP.md](TTS_SETUP.md).

## Checks

```bash
npm run lint
npm run type-check
npm run test:unit
npm run test:e2e                 # first time: npx playwright install --with-deps chromium
cd server && npm ci && npm test
```

## Build

`npm run build` writes the app to `dist/`. To run it together with the speech server:

```bash
docker build -t kazu-dojo .
docker run -p 8080:8080 -e GOOGLE_API_KEY=your_api_key_here kazu-dojo
```

## Where things are

- `src/japanese/`: how numbers, counters and dates are read. Expected readings are in `__tests__/readings.spec.ts`.
- `src/composables/usePractice.ts`: the practice loop shared by both pages
- `src/stores/settings.ts`: settings, saved in the browser
- `server/`: serves the app and turns readings into speech
