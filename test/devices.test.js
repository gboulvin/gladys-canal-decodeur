import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import {
  decoder,
  resetMemory,
  setPower,
  POWER_CHANGED_TRIGGER,
  UNREACHABLE_TRIGGER,
} from '../src/devices/decoder.js';
import { normalizeConfig } from '../src/config.js';
import { config, mockDecoder } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);

beforeEach(() => resetMemory());

test('Gladys accepts the discovery payload', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
});

test('every feature carries the columns Gladys needs to create it', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const feature of device.features) {
      assert.ok(feature.name, 'name');
      assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max));
      assert.ok(feature.min <= feature.max);
      assert.equal(typeof feature.read_only, 'boolean');
      assert.equal(typeof feature.has_feedback, 'boolean');
    }
  }
});

test('the external id does not depend on the address', () => {
  const gladys = createFakeGladys();
  const a = decoder.buildDevice(gladys, config).external_id;
  const b = decoder.buildDevice(gladys, normalizeConfig({ host: '10.0.0.9' })).external_id;
  assert.equal(a, b);
  assert.equal(findBlueprintByDevice(gladys, { external_id: a }), decoder);
});

test('onPoll publishes the power and reachability states', async (t) => {
  mockDecoder(t, { on: true });
  const gladys = createFakeGladys();
  await decoder.onPoll(gladys, config);
  assert.deepEqual(
    gladys.fake.states.map((entry) => entry.state),
    [1, 1],
  );
  assert.equal(gladys.fake.sceneEvents.length, 0, 'the first read fires nothing');
});

test('onPoll fires power_changed on a transition only', async (t) => {
  const state = { on: true };
  mockDecoder(t, state);
  const gladys = createFakeGladys();
  await decoder.onPoll(gladys, config);
  await decoder.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0);
  state.on = false;
  await decoder.onPoll(gladys, config);
  await decoder.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const [{ key, data }] = gladys.fake.sceneEvents;
  assert.equal(key, POWER_CHANGED_TRIGGER);
  assert.equal(data.state, 'off');
  assert.equal(data.device, decoder.deviceExternalId(gladys));
});

test('onPoll fires decoder_unreachable once per outage', async (t) => {
  const state = { on: true };
  mockDecoder(t, state);
  const gladys = createFakeGladys();
  await decoder.onPoll(gladys, config);
  state.reachable = false;
  await decoder.onPoll(gladys, config);
  await decoder.onPoll(gladys, config);
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => e.key),
    [UNREACHABLE_TRIGGER],
  );
});

test('trigger data only carries keys the manifest declares', async (t) => {
  const state = { on: true };
  mockDecoder(t, state);
  const gladys = createFakeGladys();
  await decoder.onPoll(gladys, config);
  state.on = false;
  await decoder.onPoll(gladys, config);
  const [{ key, data }] = gladys.fake.sceneEvents;
  const trigger = manifest.scene_triggers.find((x) => x.key === key);
  const declared = [...trigger.fields, ...trigger.variables].map((f) => f.key);
  for (const k of Object.keys(data)) {
    assert.ok(declared.includes(k), `data.${k} is not declared`);
  }
});

test('onPoll does nothing while the address is not configured', async (t) => {
  const urls = mockDecoder(t, { on: true });
  const gladys = createFakeGladys();
  await decoder.onPoll(gladys, normalizeConfig());
  assert.equal(urls.length, 0);
  assert.equal(gladys.fake.states.length, 0);
});

test('setting the power on sends the key once and publishes the confirmed state', async (t) => {
  const state = { on: false };
  const urls = mockDecoder(t, state);
  const gladys = createFakeGladys();
  const feature = { external_id: decoder.powerFeatureId(gladys) };
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const done = decoder.onSetValue(gladys, { feature, value: 1, config });
  // Let the status read finish, then skip the settle delay.
  for (let i = 0; i < 5; i += 1) {
    await new Promise((resolve) => setImmediate(resolve));
    t.mock.timers.tick(3000);
  }
  await done;
  assert.equal(urls.filter((u) => u.includes('key=116')).length, 1);
  assert.equal(gladys.fake.states.at(-1).state, 1);
});

test('setting the power to the current state sends no key', async (t) => {
  const urls = mockDecoder(t, { on: true });
  const gladys = createFakeGladys();
  await setPower(gladys, config, true);
  assert.equal(urls.filter((u) => u.includes('operation=01')).length, 0);
});

test('a decoder that does not change state is reported as a failure', async (t) => {
  mockDecoder(t, { on: false });
  t.mock.method(globalThis, 'fetch', async (url) =>
    Response.json(
      { result: { data: { activeStandbyState: '1' } } },
      { status: String(url) ? 200 : 200 },
    ),
  );
  const gladys = createFakeGladys();
  await assert.rejects(setPower(gladys, config, true, { settleMs: 0 }), /did not change/);
});

test('the poller honours the configured interval', async (t) => {
  mockDecoder(t, { on: true });
  const gladys = createFakeGladys();
  const poll = createPoller();
  const device = { external_id: decoder.deviceExternalId(gladys) };
  assert.equal(await poll(gladys, device, config), true);
  assert.equal(await poll(gladys, device, config), false);
});
