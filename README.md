# Kazu Dojo

A simple Japanese learning app for practicing numbers and dates. Built with Vue 3 and TypeScript.

## What it does

- Generate random numbers with Japanese readings
- Practice dates and times in Japanese
- Text-to-speech using Google's API (optional)
- Customizable settings for different practice modes

## Setup

```bash
npm install
npm run dev
```

For text-to-speech, you'll need a Google Cloud API key. Create a `.env` file:

```
VITE_GOOGLE_API_KEY=your_api_key_here
```

See `TTS_SETUP.md` for more details.

## Build

```bash
npm run build
```

That's it. The app works offline and can be installed as a PWA.
