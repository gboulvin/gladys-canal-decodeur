// Integration configuration, filled in by the user in Gladys from the
// `config_schema` of the manifest. Defaults MUST mirror the manifest defaults.

export const DEFAULT_CONFIG = {
  host: '',
  port: 8080,
  command_path: '/remoteControl/cmd',
  // Seconds between two status reads. Gladys polls at most once a minute:
  // slower intervals are applied by skipping polls (see createPoller).
  poll_frequency: 60,
};

/**
 * Merge the user config with the defaults and force the types (a form can
 * send numbers as strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const port = Number(raw.port ?? DEFAULT_CONFIG.port);
  const poll = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  const path = String(raw.command_path ?? DEFAULT_CONFIG.command_path).trim();
  return {
    host: String(raw.host ?? DEFAULT_CONFIG.host).trim(),
    port: Number.isInteger(port) && port > 0 && port < 65536 ? port : DEFAULT_CONFIG.port,
    command_path: path.startsWith('/') ? path : DEFAULT_CONFIG.command_path,
    poll_frequency: Number.isFinite(poll) && poll >= 60 ? poll : DEFAULT_CONFIG.poll_frequency,
  };
}

// A hostname or an IPv4 address: nothing that could smuggle a path, a port or
// credentials into the URL built from it.
const HOST_PATTERN = /^[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?$/;

export function isConfigured(config) {
  return HOST_PATTERN.test(config.host);
}
