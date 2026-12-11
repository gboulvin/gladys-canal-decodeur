// Scene actions (manifest `scene_actions`). Throwing fails THIS action only.
// Never fire a scene event as a consequence of an action: it could loop.

import { createLogger } from '@gladysassistant/integration-sdk';
import { sendKey } from './decoder.js';
import { setPower } from './devices/decoder.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  async send_key(gladys, { fields, config }) {
    logger.info(`Scene action send_key <- ${fields.key}`);
    await sendKey(config, fields.key);
    return { sent: true };
  },

  async set_power(gladys, { fields, config }) {
    logger.info(`Scene action set_power <- ${fields.state}`);
    const on = await setPower(gladys, config, fields.state === 'on');
    return { power: on };
  },
};
