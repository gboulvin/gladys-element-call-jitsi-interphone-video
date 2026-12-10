// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. This module provides the defaults and normalizes the received
// object, so the rest of the code never has to deal with `undefined`.
// -----------------------------------------------------------------------------

export const PROVIDERS = { JITSI: 'jitsi', ELEMENT_CALL: 'element_call' };

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  provider: PROVIDERS.JITSI,
  jitsi_url: 'https://meet.jit.si',
  element_call_url: 'https://call.element.io',
  room_prefix: 'gladys-intercom',
  display_name: 'Gladys',
};

// Keep only an http(s) origin/path, without the trailing slash; anything else
// (empty, "javascript:", garbage) falls back to the default.
function normalizeUrl(value, fallback) {
  try {
    const url = new URL(String(value ?? '').trim());
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      return fallback;
    }
    return `${url.origin}${url.pathname}`.replace(/\/+$/, '');
  } catch {
    return fallback;
  }
}

/**
 * Turn free text into a URL-safe room slug (lowercase letters, digits, dashes).
 * @param {unknown} value
 */
export function slugify(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const provider = Object.values(PROVIDERS).includes(raw.provider)
    ? raw.provider
    : DEFAULT_CONFIG.provider;
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    provider,
    jitsi_url: normalizeUrl(raw.jitsi_url, DEFAULT_CONFIG.jitsi_url),
    element_call_url: normalizeUrl(raw.element_call_url, DEFAULT_CONFIG.element_call_url),
    room_prefix: slugify(raw.room_prefix) || DEFAULT_CONFIG.room_prefix,
    display_name: String(raw.display_name ?? '').trim() || DEFAULT_CONFIG.display_name,
  };
}
