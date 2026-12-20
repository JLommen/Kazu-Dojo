# Google Text-to-Speech setup

This is optional. Without it, the app uses the browser's own Japanese voice. The API key stays on the server and never reaches the browser.

## 1. Get an API key

1. Open the [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
2. Under "APIs & Services" > "Library", enable the **Cloud Text-to-Speech API**.
3. Under "APIs & Services" > "Credentials", create an API key and restrict it to that API.

## 2. Use it

For development, create `server/.env`. Git ignores this file, so the key isn't committed.

```env
GOOGLE_API_KEY=your_api_key_here
```

Then run the server next to the app:

```bash
(cd server && npm ci)
npm run dev:server   # in one terminal
npm run dev          # in another
```

The app passes requests for `/api` on to the server at port 8080.

In production, set these environment variables on the container:

- `GOOGLE_API_KEY`: the API key
- `PORT`: the port to listen on, 8080 by default. Cloud Run sets it for you.

## Limits

- Each visitor can request new audio once every 3 seconds. Faster requests use the browser's voice.
- The server keeps up to 500 clips in memory. Replaying those costs nothing and isn't limited.
- The server only accepts hiragana, up to 100 characters, so it can't be used to read out other texts.
- **There is no limit across all visitors together.** Set a quota for the API in the Google Cloud Console to cap your costs.
- Limits and clips are kept per running copy of the server, and are gone after a restart.
- Visitors are told apart by the address that one proxy in front of the server passes on, as on Cloud Run. Without a proxy, visitors can fake that address and get around the limit.

## API

`POST /api/tts` with `{"text": "いち"}` returns an MP3 file, or one of these errors:

| Status | Meaning                                    |
| ------ | ------------------------------------------ |
| 400    | The text isn't 1 to 100 hiragana           |
| 429    | Too soon after this visitor's last request |
| 502    | Google returned an error or didn't answer  |
| 503    | The server has no API key                  |

`GET /api/health` returns `{"status": "healthy", "ttsConfigured": true}`. `ttsConfigured` is `false` without an API key.

The voice (`ja-JP-Wavenet-D`) and speed (0.8) are set in `server/app.js`.

## Troubleshooting

The app falls back to the browser's voice without showing an error. If you hear that voice instead of Google's:

1. Check that http://localhost:8080/api/health shows `"ttsConfigured": true`. If not, check `server/.env` and restart the server.
2. Look for `TTS failed` in the server's output. It includes Google's error, such as an API that isn't enabled or a key with the wrong restrictions.

If you hear nothing at all, your browser or system may not have a Japanese voice installed.
