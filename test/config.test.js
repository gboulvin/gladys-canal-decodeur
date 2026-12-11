import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG, isConfigured } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig keeps user values and coerces form strings', () => {
  const config = normalizeConfig({ host: ' 192.168.1.50 ', port: '8081', poll_frequency: '120' });
  assert.equal(config.host, '192.168.1.50');
  assert.equal(config.port, 8081);
  assert.equal(config.poll_frequency, 120);
});

test('normalizeConfig falls back on invalid values', () => {
  const config = normalizeConfig({ port: 'abc', poll_frequency: 5, command_path: 'x' });
  assert.equal(config.port, DEFAULT_CONFIG.port);
  assert.equal(config.poll_frequency, DEFAULT_CONFIG.poll_frequency);
  assert.equal(config.command_path, DEFAULT_CONFIG.command_path);
});

test('isConfigured accepts hosts and addresses only', () => {
  assert.equal(isConfigured(normalizeConfig()), false);
  assert.equal(isConfigured(normalizeConfig({ host: '192.168.1.50' })), true);
  assert.equal(isConfigured(normalizeConfig({ host: 'decodeur.local' })), true);
  assert.equal(isConfigured(normalizeConfig({ host: 'a.com/evil?x=' })), false);
  assert.equal(isConfigured(normalizeConfig({ host: 'user@host' })), false);
});
