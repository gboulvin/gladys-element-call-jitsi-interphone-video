// -----------------------------------------------------------------------------
// Scene actions: operations a scene author places in a scene, declared in the
// manifest `scene_actions` and registered by index.js with `onSceneAction`.
//
// The typical scene: "doorbell pressed" -> `start_call` -> send the `url`
// output to the residents' phones with a Gladys message action.
//
// A scene action never fires a scene event (a scene bound to it would loop).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { endCall, startCall } from './devices/intercom.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  async start_call(gladys, { fields, config }) {
    logger.info('Scene action start_call');
    const call = await startCall(gladys, config, {
      provider: fields.provider || undefined,
      label: fields.room,
    });
    return { url: call.url, room: call.room, provider: call.provider };
  },

  async end_call(gladys) {
    logger.info('Scene action end_call');
    const hadCall = await endCall(gladys);
    return { ended: hadCall };
  },
};
