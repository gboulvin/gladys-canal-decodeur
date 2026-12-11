// Manifest action (button of the Configuration screen): test the connection.

import { getStatus } from './decoder.js';
import { isConfigured } from './config.js';
import { MESSAGES } from './i18n.js';

export const ACTIONS = {
  async test_connection(gladys, { config }) {
    if (!isConfigured(config)) {
      return MESSAGES.notConfigured;
    }
    try {
      await getStatus(config);
      return MESSAGES.testOk;
    } catch {
      return MESSAGES.testFailed;
    }
  },
};
