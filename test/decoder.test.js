import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KEYS, DecoderError, getStatus, sendKey } from '../src/decoder.js';
import { normalizeConfig } from '../src/config.js';
import { config, mockDecoder } from './helpers.js';

test('sendKey requests the key code on the configured address', async (t) => {
  const urls = mockDecoder(t, { on: true });
  await sendKey(config, 'mute');
  assert.equal(
    urls[0],
    `http://192.168.1.50:8080/remoteControl/cmd?operation=01&key=${KEYS.mute}&mode=0`,
  );
});

test('sendKey refuses an unknown key and an unconfigured address', async (t) => {
  mockDecoder(t, { on: true });
  await assert.rejects(sendKey(config, 'nope'), DecoderError);
  await assert.rejects(sendKey(normalizeConfig(), 'power'), /not configured/);
});

test('getStatus reads the standby state', async (t) => {
  const state = { on: true };
  mockDecoder(t, state);
  assert.deepEqual(await getStatus(config), { on: true });
  state.on = false;
  assert.deepEqual(await getStatus(config), { on: false });
});

test('getStatus fails when the box is unreachable, answers an error or garbage', async (t) => {
  mockDecoder(t, { reachable: false });
  await assert.rejects(getStatus(config), /unreachable/);
  t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 500 }));
  await assert.rejects(getStatus(config), /HTTP 500/);
  t.mock.method(globalThis, 'fetch', async () => Response.json({}));
  await assert.rejects(getStatus(config), /Unexpected/);
});
