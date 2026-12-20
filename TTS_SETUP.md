# Google Text-to-Speech setup

Without this setup the app uses the browser's own voice. The API key stays on the server and never reaches the browser.

## 1. Get an API key

1. Open the [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
2. Under "APIs & Services" > "Library", enable the **Cloud Text-to-Speech API**.
3. Under "APIs & Services" > "Credentials", create an API key and restrict it to that API.

## 2. Use it

For development, create `server/.env`:

```env
GOOGLE_API_KEY=your_api_key_here
```

Then run the server next to the app:

```bash
cd server && npm ci && cd ..
npm run dev:server   # in one terminal
npm run dev          # in another
```

In production, set `GOOGLE_API_KEY` as an environment variable of the container.

## Limits

- Each visitor can request new audio once every 3 seconds. Beyond that, the browser voice is used.
- The server keeps the 500 most recently generated clips in memory. Replaying those is free and not limited.
- There is no limit across all visitors together, so set a quota for the API in the Google Cloud Console to cap costs.

## Troubleshooting

`http://localhost:8080/api/health` shows `"ttsConfigured": true` when the server has a key. If audio still falls back to the browser voice, the server log shows Google's error.
