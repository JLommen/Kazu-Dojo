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

Google charges per character above a monthly free tier, so the server limits what it sends to Google. These limits are for all visitors together:

- One request every 3 seconds
- 30,000 characters a day (days start at 00:00 UTC). That is less than 1 million a month, which is within the [free tier](https://cloud.google.com/text-to-speech/pricing).

Above a limit, the app uses the browser's voice. The limits are set at the top of `server/app.js`.

**Run only one copy of the server.** Each copy counts for itself, so more copies would multiply the limits. On Cloud Run, set this once:

```bash
gcloud run services update kazu-dojo-vue --region=us-central1 --project=kazu-dojo --max-instances=1
```

The counts start again when the server restarts, which on Cloud Run also happens after a quiet period. For more certainty:

- Lower the requests per minute quota of the Text-to-Speech API in the Google Cloud Console. Google has no daily quota.
- Set a budget alert. It sends an email but doesn't stop the spending.

The server also keeps up to 500 clips in memory, and replaying those is free and not limited. It only accepts hiragana, up to 100 characters, so it can't be used to read out other texts.

## API

`POST /api/tts` with `{"text": "いち"}` returns an MP3 file, or one of these errors:

| Status | Meaning                                                      |
| ------ | ------------------------------------------------------------ |
| 400    | The text isn't 1 to 100 hiragana                             |
| 429    | A limit was reached. `Retry-After` gives the seconds to wait |
| 502    | Google returned an error or didn't answer                    |
| 503    | The server has no API key                                    |

`GET /api/health` returns `{"status": "healthy", "ttsConfigured": true}`. `ttsConfigured` is `false` without an API key.

The voice (`ja-JP-Wavenet-D`) and speed (0.8) are set in `server/app.js`.

## Troubleshooting

The app falls back to the browser's voice without showing an error. If you hear that voice instead of Google's:

1. Check that http://localhost:8080/api/health shows `"ttsConfigured": true`. If not, check `server/.env` and restart the server.
2. Look for `TTS failed` in the server's output. It includes Google's error, such as an API that isn't enabled or a key with the wrong restrictions.

If you hear nothing at all, your browser or system may not have a Japanese voice installed.
