import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG, slugify } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig keeps user values and strips the trailing slash of URLs', () => {
  const config = normalizeConfig({
    provider: 'element_call',
    jitsi_url: 'http://jitsi.home.lan:8443/',
    display_name: ' Porte ',
  });
  assert.equal(config.provider, 'element_call');
  assert.equal(config.jitsi_url, 'http://jitsi.home.lan:8443');
  assert.equal(config.display_name, 'Porte');
});

test('normalizeConfig refuses unknown providers and non-http URLs', () => {
  const config = normalizeConfig({
    provider: 'zoom',
    jitsi_url: 'javascript:alert(1)',
    element_call_url: 'not a url',
    room_prefix: '!!!',
    display_name: '   ',
  });
  assert.deepEqual(config, DEFAULT_CONFIG);
});

test('slugify makes URL-safe room names', () => {
  assert.equal(slugify('Portail Évé!'), 'portail-eve');
  assert.equal(slugify(undefined), '');
});
