import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { CALL_STARTED_TRIGGER, intercom, startCall } from '../src/devices/intercom.js';
import { getCurrentCall, resetCalls } from '../src/calls.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig();

const declarationOf = (list, key) => manifest[list].find((entry) => entry.key === key);
const keysOf = (list) => (list ?? []).map((entry) => entry.key);

test('start_call opens a call, returns the declared outputs and fires no event', async () => {
  resetCalls();
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.start_call(gladys, {
    fields: { provider: 'element_call', room: 'Portail' },
    config,
  });
  assert.equal(outputs.provider, 'element_call');
  assert.match(outputs.room, /^gladys-intercom-portail-/);
  assert.equal(outputs.url, getCurrentCall().url);
  const declared = keysOf(declarationOf('scene_actions', 'start_call').outputs);
  for (const key of Object.keys(outputs)) {
    assert.ok(declared.includes(key), `output "${key}" is not declared`);
  }
  assert.equal(gladys.fake.sceneEvents.length, 0, 'a scene action must not fire a trigger');
});

test('start_call uses the configured provider when none is given', async () => {
  resetCalls();
  const outputs = await SCENE_ACTIONS.start_call(createFakeGladys(), { fields: {}, config });
  assert.equal(outputs.provider, config.provider);
});

test('end_call reports whether a call was ended', async () => {
  resetCalls();
  const gladys = createFakeGladys();
  assert.deepEqual(await SCENE_ACTIONS.end_call(gladys, {}), { ended: false });
  await SCENE_ACTIONS.start_call(gladys, { fields: {}, config });
  assert.deepEqual(await SCENE_ACTIONS.end_call(gladys, {}), { ended: true });
});

test('call_started data only carries declared, primitive keys', async () => {
  resetCalls();
  const gladys = createFakeGladys();
  await startCall(gladys, config, { announce: true });
  const [{ key, data }] = gladys.fake.sceneEvents;
  assert.equal(key, CALL_STARTED_TRIGGER);
  const trigger = declarationOf('scene_triggers', CALL_STARTED_TRIGGER);
  const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  for (const [name, value] of Object.entries(data)) {
    assert.ok(declared.includes(name), `data.${name} is not declared`);
    assert.notEqual(typeof value, 'object');
  }
  assert.equal(data.device, intercom.deviceExternalId(gladys));
  const providers = trigger.fields.find((f) => f.key === 'provider').options;
  assert.ok(providers.some((o) => o.value === data.provider));
});
