import assert from 'node:assert/strict'
import { afterEach, beforeEach, test } from 'node:test'
import { createApp } from './app.js'

let server, time, googleCalls, googleStatus

const say = (text, visitor = '1.1.1.1') =>
  fetch(`http://localhost:${server.address().port}/api/tts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': visitor },
    body: JSON.stringify({ text }),
  })

async function start(apiKey) {
  const fakeGoogle = async (url, options) => {
    googleCalls.push(JSON.parse(options.body).input.text)
    const audioContent = Buffer.from('mp3').toString('base64')
    return new Response(JSON.stringify({ audioContent }), { status: googleStatus })
  }
  server = createApp({ apiKey, fetch: fakeGoogle, now: () => time }).listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
}

beforeEach(async () => {
  time = 0
  googleCalls = []
  googleStatus = 200
  await start('key')
})
afterEach(() => server.close())

test('returns audio', async () => {
  const response = await say('いち')
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('content-type'), 'audio/mpeg')
  assert.equal(await response.text(), 'mp3')
})

test('limits each visitor separately', async () => {
  assert.equal((await say('いち', '1.1.1.1')).status, 200)
  assert.equal((await say('に', '1.1.1.1')).status, 429)
  assert.equal((await say('に', '2.2.2.2')).status, 200)
  time = 3000
  assert.equal((await say('さん', '1.1.1.1')).status, 200)
})

test('cached audio is free: no Google call and no limit', async () => {
  await say('いち')
  assert.equal((await say('いち')).status, 200)
  assert.deepEqual(googleCalls, ['いち'])
})

test('refuses anything but short hiragana', async () => {
  for (const text of [undefined, 5, '', 'hello', 'いち two', 'あ'.repeat(101)]) {
    assert.equal((await say(text)).status, 400)
  }
  assert.deepEqual(googleCalls, [])
})

test('reports Google errors as 502 and does not cache them', async (t) => {
  t.mock.method(console, 'error', () => {})
  googleStatus = 403
  assert.equal((await say('いち')).status, 502)
  googleStatus = 200
  time = 3000
  assert.equal((await say('いち')).status, 200)
})

test('answers 503 without an API key', async () => {
  server.close()
  await start(undefined)
  assert.equal((await say('いち')).status, 503)
})
