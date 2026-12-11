import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { KEYS } from '../src/decoder.js';
import { ACTIONS } from '../src/actions.js';
import { config, mockDecoder } from './helpers.js';
import { normalizeConfig } from '../src/config.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const declaration = (key) => manifest.scene_actions.find((a) => a.key === key);

test('every key offered by send_key exists, and the key is sent', async (t) => {
  const urls = mockDecoder(t, { on: true });
  const gladys = createFakeGladys();
  for (const { value } of declaration('send_key').fields[0].options) {
    assert.ok(value in KEYS, `${value} is not a known key`);
    const outputs = await SCENE_ACTIONS.send_key(gladys, { fields: { key: value }, config });
    assert.deepEqual(outputs, { sent: true });
  }
  assert.equal(urls.length, declaration('send_key').fields[0].options.length);
});

test('send_key fails when the decoder is unreachable', async (t) => {
  mockDecoder(t, { reachable: false });
  await assert.rejects(
    SCENE_ACTIONS.send_key(createFakeGladys(), { fields: { key: 'ok' }, config }),
    /unreachable/,
  );
});

test('set_power returns the declared output', async (t) => {
  mockDecoder(t, { on: true });
  const outputs = await SCENE_ACTIONS.set_power(createFakeGladys(), {
    fields: { state: 'on' },
    config,
  });
  assert.deepEqual(outputs, { power: true });
  for (const key of Object.keys(outputs)) {
    assert.ok(declaration('set_power').outputs.some((o) => o.key === key));
  }
});

test('test_connection answers in every language', async (t) => {
  const gladys = createFakeGladys();
  mockDecoder(t, { on: true });
  const ok = await ACTIONS.test_connection(gladys, { config });
  mockDecoder(t, { reachable: false });
  const ko = await ACTIONS.test_connection(gladys, { config });
  const unset = await ACTIONS.test_connection(gladys, { config: normalizeConfig() });
  for (const message of [ok, ko, unset]) {
    for (const lang of ['en', 'fr', 'de', 'es']) {
      assert.ok(message[lang]);
    }
  }
  assert.notDeepEqual(ok, ko);
});
