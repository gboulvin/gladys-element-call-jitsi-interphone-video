// -----------------------------------------------------------------------------
// Video calls: build the link of a Jitsi Meet or Element Call room and keep
// track of the call opened from the doorbell.
//
// Nothing here touches the network: a call is a link to a room on the server
// the user chose (ideally self-hosted on the home network). The room only
// exists once someone opens the link, which is what the doorbell scene sends
// to the residents' phones.
// -----------------------------------------------------------------------------

import { randomBytes } from 'node:crypto';
import { PROVIDERS, slugify } from './config.js';

/**
 * A room name nobody can guess: the link is the only protection of the call,
 * so a random suffix is always added to the prefix (and the optional label).
 */
export function buildRoomName(config, label) {
  return [config.room_prefix, slugify(label), randomBytes(5).toString('hex')]
    .filter(Boolean)
    .join('-');
}

/**
 * Build the link opening a room as a guest.
 * @param {ReturnType<import('./config.js').normalizeConfig>} config
 * @param {{ provider?: string, room: string }} call
 */
export function buildCallUrl(config, { provider = config.provider, room }) {
  const name = encodeURIComponent(config.display_name);
  if (provider === PROVIDERS.ELEMENT_CALL) {
    return `${config.element_call_url}/room/#/${encodeURIComponent(room)}?displayName=${name}`;
  }
  // Jitsi reads its settings from JSON-encoded hash parameters; skipping the
  // pre-join screen makes the doorbell answer one tap.
  const displayName = encodeURIComponent(JSON.stringify(config.display_name));
  return (
    `${config.jitsi_url}/${encodeURIComponent(room)}` +
    `#userInfo.displayName=${displayName}&config.prejoinPageEnabled=false`
  );
}

// The call currently opened (null when none). In memory only: a call link is
// short-lived and must not survive a restart.
let currentCall = null;

export function getCurrentCall() {
  return currentCall;
}

export function resetCalls() {
  currentCall = null;
}

/**
 * Build a call (new room, new link) without opening it.
 * @param {{ provider?: string, label?: string }} [options]
 */
export function makeCall(config, { provider, label } = {}) {
  const chosen = Object.values(PROVIDERS).includes(provider) ? provider : config.provider;
  const room = buildRoomName(config, label);
  return {
    provider: chosen,
    room,
    url: buildCallUrl(config, { provider: chosen, room }),
    started_at: new Date().toISOString(),
  };
}

/** Open a call: it becomes the current one and replaces the previous one. */
export function createCall(config, options) {
  currentCall = makeCall(config, options);
  return currentCall;
}

/** Close the current call. Resolves `true` when there was one. */
export function closeCall() {
  const hadCall = currentCall !== null;
  currentCall = null;
  return hadCall;
}
