// -----------------------------------------------------------------------------
// Dashboard widget: the intercom at a glance (call state, link, shortcuts).
// Declared in the manifest `widgets`, registered by index.js.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { getCurrentCall } from './calls.js';
import { endCall, startCall } from './devices/intercom.js';
import { PROVIDERS } from './config.js';

const logger = createLogger({ name: 'widgets' });

export const INTERCOM_WIDGET = 'intercom';

const ACTIONS = { START: 'start_call', END: 'end_call' };

const PROVIDER_LABELS = {
  [PROVIDERS.JITSI]: 'Jitsi Meet',
  [PROVIDERS.ELEMENT_CALL]: 'Element Call',
};

export const WIDGETS = {
  [INTERCOM_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${INTERCOM_WIDGET}`);
      const call = getCurrentCall();
      const items = [
        {
          label: { en: 'Call', fr: 'Appel', de: 'Anruf', es: 'Llamada' },
          icon: 'video',
          value: call
            ? { en: 'In progress', fr: 'En cours', de: 'Läuft', es: 'En curso' }
            : { en: 'No call', fr: 'Aucun appel', de: 'Kein Anruf', es: 'Sin llamada' },
          color: call ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.NEUTRAL,
        },
        {
          label: { en: 'Service', fr: 'Service', de: 'Dienst', es: 'Servicio' },
          icon: 'server',
          value: PROVIDER_LABELS[call?.provider ?? config.provider],
          color: WIDGET_COLORS.NEUTRAL,
        },
      ];
      const components = [{ type: 'status', items }];
      if (call) {
        components.push({ type: 'text', text: call.url });
        // A `link` button is https only: a plain-http local server shows the
        // link as text above, to copy.
        if (call.url.startsWith('https://')) {
          components.push({
            type: 'button',
            label: {
              en: 'Join the call',
              fr: "Rejoindre l'appel",
              de: 'Anruf beitreten',
              es: 'Unirse',
            },
            icon: 'video',
            style: 'primary',
            link: { url: call.url },
          });
        }
        components.push({
          type: 'button',
          label: {
            en: 'End the call',
            fr: "Terminer l'appel",
            de: 'Anruf beenden',
            es: 'Terminar',
          },
          icon: 'phone-off',
          style: 'danger',
          action: { key: ACTIONS.END },
        });
      } else {
        components.push({
          type: 'button',
          label: {
            en: 'Start a call',
            fr: 'Lancer un appel',
            de: 'Anruf starten',
            es: 'Iniciar llamada',
          },
          icon: 'phone',
          style: 'primary',
          action: { key: ACTIONS.START },
        });
      }
      // The content changes with every call: the actions refresh it, the TTL
      // is a safety net.
      return { ttl_seconds: 300, components };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${INTERCOM_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.START) {
        await startCall(gladys, config, { announce: true });
        return {
          en: 'Call opened.',
          fr: 'Appel ouvert.',
          de: 'Anruf geöffnet.',
          es: 'Llamada abierta.',
        };
      }
      if (actionKey === ACTIONS.END) {
        await endCall(gladys);
        return {
          en: 'Call ended.',
          fr: 'Appel terminé.',
          de: 'Anruf beendet.',
          es: 'Llamada terminada.',
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now (config changed, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
