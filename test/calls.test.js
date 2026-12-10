import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildCallUrl, buildRoomName, closeCall, createCall, makeCall } from '../src/calls.js';
import { normalizeConfig } from '../src/config.js';

const config = normalizeConfig({ display_name: 'Porte & Co' });

test('room names are prefixed, labelled and unguessable', () => {
  const a = buildRoomName(config, 'Front Door');
  const b = buildRoomName(config, 'Front Door');
  assert.match(a, /^gladys-intercom-front-door-[0-9a-f]{10}$/);
  assert.notEqual(a, b);
  assert.match(buildRoomName(config), /^gladys-intercom-[0-9a-f]{10}$/);
});

test('Jitsi link skips the pre-join page and carries the display name', () => {
  const url = buildCallUrl(config, { provider: 'jitsi', room: 'r1' });
  assert.equal(
    url,
    'https://meet.jit.si/r1#userInfo.displayName=%22Porte%20%26%20Co%22&config.prejoinPageEnabled=false',
  );
});

test('Element Call link points to the room of the configured server', () => {
  const cfg = normalizeConfig({ element_call_url: 'http://call.home.lan:8080/' });
  const url = buildCallUrl(cfg, { provider: 'element_call', room: 'r1' });
  assert.equal(url, 'http://call.home.lan:8080/room/#/r1?displayName=Gladys');
});

test('makeCall falls back to the configured provider and never stores the call', () => {
  closeCall();
  const call = makeCall(normalizeConfig({ provider: 'element_call' }), { provider: 'zoom' });
  assert.equal(call.provider, 'element_call');
  assert.equal(closeCall(), false, 'makeCall opened nothing');
  createCall(config);
  assert.equal(closeCall(), true);
});
