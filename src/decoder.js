// -----------------------------------------------------------------------------
// Local client of the decoder: plain HTTP on the home network, no cloud.
//
// ASSUMPTION (not verified against a real box): Canal+ publishes no local API
// for its UHD / G9 decoders. The client speaks the "remote control over HTTP"
// dialect used by French operator set-top boxes (GET <path>?operation=01 to
// press a key, ?operation=10 to read the status). Host, port and path are
// configurable so the dialect can be adjusted without a new release.
// -----------------------------------------------------------------------------

import { isConfigured } from './config.js';

const TIMEOUT_MS = 4000;

// Remote control keys (Linux input key codes, as used by that dialect).
export const KEYS = {
  power: 116,
  mute: 113,
  volume_up: 115,
  volume_down: 114,
  channel_up: 402,
  channel_down: 403,
  up: 103,
  down: 108,
  left: 105,
  right: 106,
  ok: 352,
  back: 158,
  menu: 139,
  play_pause: 164,
};

export class DecoderError extends Error {}

function buildUrl(config, params) {
  if (!isConfigured(config)) {
    throw new DecoderError('The decoder address is not configured');
  }
  const query = new URLSearchParams(params).toString();
  return `http://${config.host}:${config.port}${config.command_path}?${query}`;
}

async function request(config, params) {
  const url = buildUrl(config, params);
  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (err) {
    throw new DecoderError(`Decoder unreachable: ${err.message}`, { cause: err });
  }
  if (!response.ok) {
    throw new DecoderError(`Decoder answered HTTP ${response.status}`);
  }
  try {
    return await response.json();
  } catch {
    // Some boxes answer a key press with an empty body: not an error.
    return {};
  }
}

/** Press a key of the remote control. */
export async function sendKey(config, keyName) {
  const code = KEYS[keyName];
  if (code === undefined) {
    throw new DecoderError(`Unknown key: ${keyName}`);
  }
  await request(config, { operation: '01', key: String(code), mode: '0' });
}

/**
 * Read the status: `{ on: boolean }`. The box answers
 * `result.data.activeStandbyState`: "0" awake, anything else standby.
 */
export async function getStatus(config) {
  const body = await request(config, { operation: '10' });
  const state = body?.result?.data?.activeStandbyState;
  if (state === undefined) {
    throw new DecoderError('Unexpected status answer from the decoder');
  }
  return { on: String(state) === '0' };
}
