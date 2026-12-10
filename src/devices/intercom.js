// -----------------------------------------------------------------------------
// Device type: VIDEO INTERCOM
// One virtual device: a switch that opens (1) or closes (0) a video call, and a
// read-only text holding the link of the current call. Scenes can read the
// link with the standard "device state" blocks, or get it from the
// `start_call` scene action outputs.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
} from '@gladysassistant/integration-sdk';
import { closeCall, createCall, makeCall } from '../calls.js';

const DEVICE_TYPE = 'intercom';
const logger = createLogger({ name: DEVICE_TYPE });

// The intercom is a virtual device: its platform id is a fixed, stable name.
const PLATFORM_DEVICE_ID = 'front-door';

const FEATURE = { CALL: 'call', LINK: 'call-link' };

// Scene trigger key, as declared in the manifest `scene_triggers` field.
export const CALL_STARTED_TRIGGER = 'call_started';

function featureIds(gladys) {
  const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
  return { device: ids.device, call: ids.feature(FEATURE.CALL), link: ids.feature(FEATURE.LINK) };
}

/**
 * Open a call and reflect it in the device states.
 * `announce` fires the `call_started` trigger: only for a call a person
 * started (device switch, widget), never for a scene action, or a scene bound
 * to the trigger could loop through the integration.
 */
export async function startCall(gladys, config, { provider, label, announce = false } = {}) {
  const call = createCall(config, { provider, label });
  const ids = featureIds(gladys);
  await gladys.publishState(ids.call, 1);
  await gladys.publishState(ids.link, { text: call.url });
  if (announce) {
    await gladys.publishSceneEvent(CALL_STARTED_TRIGGER, {
      device: ids.device,
      provider: call.provider,
      room: call.room,
      url: call.url,
    });
  }
  return call;
}

/** Close the call and reflect it in the device states. */
export async function endCall(gladys) {
  const hadCall = closeCall();
  const ids = featureIds(gladys);
  await gladys.publishState(ids.call, 0);
  await gladys.publishState(ids.link, { text: '' });
  return hadCall;
}

export const intercom = {
  key: DEVICE_TYPE,

  sceneTriggers: [CALL_STARTED_TRIGGER],

  deviceExternalId(gladys) {
    return featureIds(gladys).device;
  },

  buildDevice(gladys) {
    const ids = featureIds(gladys);
    return {
      name: 'Video intercom',
      external_id: ids.device,
      features: [
        {
          name: 'Video call',
          external_id: ids.call,
          category: DEVICE_FEATURE_CATEGORIES.SWITCH,
          type: DEVICE_FEATURE_TYPES.SWITCH.BINARY,
          min: 0,
          max: 1,
          read_only: false,
          has_feedback: true,
          keep_history: true,
        },
        {
          name: 'Call link',
          external_id: ids.link,
          category: DEVICE_FEATURE_CATEGORIES.TEXT,
          type: DEVICE_FEATURE_TYPES.TEXT.TEXT,
          min: 0,
          max: 0,
          read_only: true,
          has_feedback: false,
          keep_history: false,
        },
      ],
    };
  },

  async onSetValue(gladys, { feature, value, config }) {
    const ids = featureIds(gladys);
    if (feature.external_id !== ids.call) {
      throw new Error(`Feature ${feature.external_id} is read-only`);
    }
    if (value === 1) {
      const call = await startCall(gladys, config, { announce: true });
      logger.info(`Call opened in room ${call.room}`);
    } else {
      await endCall(gladys);
      logger.info('Call closed');
    }
  },

  // Manifest action (Configuration screen): check the setup without ringing.
  actions: {
    test_call(gladys, { config }) {
      // Not opened: the test room never replaces the current call.
      const call = makeCall(config);
      return {
        en: `Test link (${call.provider}): ${call.url}`,
        fr: `Lien de test (${call.provider}) : ${call.url}`,
        de: `Testlink (${call.provider}): ${call.url}`,
        es: `Enlace de prueba (${call.provider}): ${call.url}`,
      };
    },
  },
};
