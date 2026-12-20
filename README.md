# Kazu Dojo

A web app for practicing how to read Japanese numbers, counters, dates and times. Built with Vue 3 and TypeScript.

## What it does

- Shows a random number, date or time. Read it out loud, then check the reading in hiragana and romaji.
- Numbers of 1 to 16 digits, written the Japanese way (123万4567), in fours, the Western way or plain
- Fifteen counters: つ, 人, 円, 個, 本, 枚, 杯, 冊, 台, 匹, 回, 階, 歳, 時間 and か月
- Dates and times from years down to seconds, on a 24-hour or 12-hour (午前/午後) clock
- Brings back what you missed until you get it right twice
- Plays the pronunciation, also before you reveal the reading, to train your ear
- Remembers your settings and what you missed, in your browser only

### Keyboard shortcuts

| Key   | Action                             |
| ----- | ---------------------------------- |
| Space | Show the reading, then "Got it"    |
| M     | "Missed it"                        |
| L     | Listen (Z, the old key, works too) |
| ?     | Open help                          |

If you tab to a button or list, keys do their normal job there. The shortcuts can be turned off in the help.

## Setup

Needs Node 22.12 or newer.

```bash
npm install
npm run dev
```

The app then runs at http://localhost:5173. Audio uses your browser's Japanese voice, if it has one. For the better Google voice, see [TTS_SETUP.md](TTS_SETUP.md).

## Checks

GitHub runs these for every pull request:

```bash
npm run lint
npm run test:unit                # readings, random items and settings
npm run build                    # includes the type check
npm run test:e2e                 # the app in a browser, including accessibility
(cd server && npm ci && npm test)
```

Before the first browser test, run `npx playwright install --with-deps chromium`. `npm run lint:fix` and `npm run format` fix most style problems.

## Build and deploy

`npm run build` writes the app to `dist/`, which any static host can serve. Audio then uses the browser's voice.

To run it together with the speech server:

```bash
docker build -t kazu-dojo .
docker run -p 8080:8080 -e GOOGLE_API_KEY=your_api_key_here kazu-dojo
```

The app then runs at http://localhost:8080. The container is set up for Google Cloud Run. Read the limits in [TTS_SETUP.md](TTS_SETUP.md#limits) before you put it online.

Every push to `main` that passes the checks is built by GitHub Actions and stored in Artifact Registry, tagged with the short commit hash and `latest`. This doesn't deploy it. To put the newest image online:

```bash
gcloud run deploy kazu-dojo-vue --project=kazu-dojo --region=us-central1 \
  --image=us-central1-docker.pkg.dev/kazu-dojo/kazu-dojo-repo/kazu-dojo-vue:latest
```

## How the code is organized

- `src/japanese/`: reads and writes numbers, counters and dates. It doesn't depend on Vue.
- `src/composables/`: the practice loop shared by both pages, and the keyboard shortcuts
- `src/components/practice/`: the parts both pages are built from
- `src/components/features/`: the numbers page and the dates page
- `src/stores/`: settings and missed patterns, checked when they are loaded
- `src/services/tts.ts`: plays audio from the server, or with the browser's voice
- `src/assets/main.css`: the [Nord](https://www.nordtheme.com) colors, for light and dark mode
- `server/`: serves the app and turns readings into speech
- `e2e/`: browser tests

### Readings

Readings are built from small tables of hiragana, and the romaji is derived from them. The expected readings are in `src/japanese/__tests__/readings.spec.ts`. To correct one, change it there first, then change the tables until the tests pass.

Some numbers have more than one accepted reading. The app shows one of them, for example:

- 4 is よん, 7 is なな and 9 is きゅう, except where a date or time needs another reading: 4月 しがつ, 7時 しちじ, 9時 くじ
- 17日 is じゅうしちにち and 19日 is じゅうくにち
- 7人 is ななにん, 7時間 is しちじかん and 8か月 is はっかげつ
- 10 before a sound change is じゅっ: 10本 じゅっぽん
- 1000万 is いっせんまん, but 1100万 is せんひゃくまん
- On the 12-hour clock, midnight is 午前0時 and noon is 午後0時

### Repeating what was missed

Each item has patterns: the rules needed to read it. 13本 has the pattern `hon:3` (本 after a 3), and so do 3本 and 23本. They are listed in `src/japanese/patterns.ts`.

- "Missed it" marks all patterns of the item. Each needs two correct answers before it is cleared.
- About half of the items repeat a missed pattern, and the rest are random. A pattern is never picked again right after it was shown. See `src/composables/pickItem.ts`.
- The app can't tell which part of a long date was missed, so it marks every part. Parts you know are cleared quickly.

### Adding a counter

1. Add its id to `CounterId` and an entry to `COUNTERS` in `src/japanese/counters.ts`. `max` is the largest count to practice, `rules` describe sound changes and `special` lists irregular readings.
2. Add its expected readings to `readings.spec.ts`. The type check fails until you do.

It then shows up in the settings by itself.

### Accessibility

The app aims for WCAG 2.2 level AA. The browser tests check both pages and the help in light and dark mode, and that everything fits on a 320 pixel wide screen. If you change a color, keep a contrast of at least 4.5:1 for text and 3:1 for the outlines of controls.
