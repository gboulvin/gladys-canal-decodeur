// -----------------------------------------------------------------------------
// Device: the Canal+ decoder. One device per integration (one box), with:
//   - a power switch (state read from the box, command = the power key, which
//     is a toggle on the box, so it is only sent when the state differs);
//   - a read-only "reachable" binary sensor.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { getStatus, sendKey } from '../decoder.js';
import { isConfigured } from '../config.js';

const DEVICE_TYPE = 'decoder';
// A single box per integration: a fixed id, never the IP address (the user's
// DHCP lease can change, and the external id must not).
const PLATFORM_DEVICE_ID = 'main';
const FEATURE = { POWER: 'power', REACHABLE: 'reachable' };

// Scene trigger keys, as declared in the manifest. Keys are forever.
export const POWER_CHANGED_TRIGGER = 'power_changed';
export const UNREACHABLE_TRIGGER = 'decoder_unreachable';

const logger = createLogger({ name: DEVICE_TYPE });

// Last known observations, to fire an event per TRANSITION only.
let lastOn;
let lastReachable;

export function resetMemory() {
  lastOn = undefined;
  lastReachable = undefined;
}

// How long the box needs to change its standby state after the power key.
const SETTLE_MS = 3000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function ids(gladys) {
  return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
}

export const decoder = {
  key: DEVICE_TYPE,
  sceneTriggers: [POWER_CHANGED_TRIGGER, UNREACHABLE_TRIGGER],

  deviceExternalId(gladys) {
    return ids(gladys).device;
  },

  powerFeatureId(gladys) {
    return ids(gladys).feature(FEATURE.POWER);
  },

  buildDevice(gladys) {
    const { device, feature } = ids(gladys);
    return {
      name: 'Canal+ decoder',
      external_id: device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        {
          name: 'Power',
          external_id: feature(FEATURE.POWER),
          category: DEVICE_FEATURE_CATEGORIES.TELEVISION,
          type: DEVICE_FEATURE_TYPES.TELEVISION.BINARY,
          min: 0,
          max: 1,
          read_only: false,
          has_feedback: true,
          keep_history: true,
        },
        {
          name: 'Reachable',
          external_id: feature(FEATURE.REACHABLE),
          category: DEVICE_FEATURE_CATEGORIES.PRESENCE_SENSOR,
          type: DEVICE_FEATURE_TYPES.SENSOR.BINARY,
          min: 0,
          max: 1,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
      ],
    };
  },

  // Read the box, publish the states, fire the events on transitions.
  async onPoll(gladys, config) {
    if (!isConfigured(config)) {
      return;
    }
    const featureIds = ids(gladys);
    let status;
    try {
      status = await getStatus(config);
    } catch (err) {
      logger.warn(`Status read failed: ${err.message}`);
      await gladys.publishState(featureIds.feature(FEATURE.REACHABLE), 0);
      if (lastReachable !== false) {
        lastReachable = false;
        // Not on the very first read after a start: nothing "happened" yet.
        await gladys.publishSceneEvent(UNREACHABLE_TRIGGER, { device: featureIds.device });
      }
      return;
    }
    lastReachable = true;
    await gladys.publishState(featureIds.feature(FEATURE.REACHABLE), 1);
    await gladys.publishState(featureIds.feature(FEATURE.POWER), status.on ? 1 : 0);
    if (lastOn !== undefined && lastOn !== status.on) {
      await gladys.publishSceneEvent(POWER_CHANGED_TRIGGER, {
        device: featureIds.device,
        state: status.on ? 'on' : 'off',
      });
    }
    lastOn = status.on;
  },

  async onSetValue(gladys, { feature, value, config }) {
    if (feature.external_id !== ids(gladys).feature(FEATURE.POWER)) {
      throw new Error(`Feature ${feature.external_id} is read-only`);
    }
    await setPower(gladys, config, value === 1);
  },
};

/**
 * Put the box on or off. The power key toggles, so read the state first.
 * Resolves the state confirmed by the box.
 */
export async function setPower(gladys, config, wantOn, { settleMs = SETTLE_MS } = {}) {
  const current = await getStatus(config);
  if (current.on !== wantOn) {
    await sendKey(config, 'power');
    await sleep(settleMs);
  }
  const confirmed = await getStatus(config);
  await gladys.publishState(ids(gladys).feature(FEATURE.POWER), confirmed.on ? 1 : 0);
  lastOn = confirmed.on;
  if (confirmed.on !== wantOn) {
    throw new Error('The decoder did not change state');
  }
  return confirmed.on;
}
