// Dashboard widget: power state (live), address, and remote control buttons.

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { decoder } from './devices/decoder.js';
import { sendKey } from './decoder.js';
import { isConfigured } from './config.js';
import { MESSAGES } from './i18n.js';

const logger = createLogger({ name: 'widgets' });

export const DECODER_STATUS_WIDGET = 'decoder_status';

// Widget button action key -> remote control key. `params` are declared in the
// content, never user input.
export const BUTTONS = [
  {
    action: 'power',
    key: 'power',
    icon: 'power',
    style: 'primary',
    label: { en: 'Power', fr: 'Marche/arrêt', de: 'Ein/Aus', es: 'Encendido' },
  },
  {
    action: 'mute',
    key: 'mute',
    icon: 'volume-x',
    style: 'secondary',
    label: { en: 'Mute', fr: 'Muet', de: 'Stumm', es: 'Silencio' },
  },
  {
    action: 'volume_up',
    key: 'volume_up',
    icon: 'volume-2',
    style: 'secondary',
    label: { en: 'Volume +', fr: 'Volume +', de: 'Lauter', es: 'Volumen +' },
  },
  {
    action: 'volume_down',
    key: 'volume_down',
    icon: 'volume-1',
    style: 'secondary',
    label: { en: 'Volume -', fr: 'Volume -', de: 'Leiser', es: 'Volumen -' },
  },
];

// Status values are capped at 40 characters by Gladys.
const NOT_CONFIGURED = {
  en: 'Not configured',
  fr: 'Non configuré',
  de: 'Nicht konfiguriert',
  es: 'Sin configurar',
};

export const WIDGETS = {
  [DECODER_STATUS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${DECODER_STATUS_WIDGET}`);
      const configured = isConfigured(config);
      return {
        ttl_seconds: 300,
        components: [
          {
            type: 'value',
            label: { en: 'Power', fr: 'Alimentation', de: 'Strom', es: 'Alimentación' },
            icon: 'power',
            device_feature: decoder.powerFeatureId(gladys),
          },
          {
            type: 'status',
            items: [
              {
                label: { en: 'Address', fr: 'Adresse', de: 'Adresse', es: 'Dirección' },
                icon: 'wifi',
                value: configured ? `${config.host}:${config.port}` : NOT_CONFIGURED,
                color: configured ? WIDGET_COLORS.NEUTRAL : WIDGET_COLORS.WARNING,
              },
            ],
          },
          ...BUTTONS.map((button) => ({
            type: 'button',
            label: button.label,
            icon: button.icon,
            style: button.style,
            action: { key: button.action, params: {} },
          })),
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${DECODER_STATUS_WIDGET}.${actionKey}`);
      const button = BUTTONS.find((b) => b.action === actionKey);
      if (!button) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      await sendKey(config, button.key);
      return MESSAGES.keySent;
    },
  },
};

/** Ask the core to re-pull every widget now (config changed, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
