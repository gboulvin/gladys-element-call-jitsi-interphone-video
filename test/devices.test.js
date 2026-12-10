import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import { intercom, CALL_STARTED_TRIGGER } from '../src/devices/intercom.js';
import { getCurrentCall, resetCalls } from '../src/calls.js';
import { normalizeConfig } from '../src/config.js';

const config = normalizeConfig();

test('every blueprint exposes the required shape', () => {
  for (const bp of DEVICE_BLUEPRINTS) {
    assert.equal(typeof bp.key, 'string');
    assert.equal(typeof bp.deviceExternalId, 'function');
    assert.equal(typeof bp.buildDevice, 'function');
  }
});

test('Gladys accepts the discovery payload', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
});

test('every feature carries the columns Gladys needs to create it', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const feature of device.features) {
      const where = `${device.name} / ${feature.name}`;
      assert.ok(feature.name, `${where}: name`);
      assert.ok(Number.isFinite(feature.min), `${where}: min`);
      assert.ok(Number.isFinite(feature.max), `${where}: max`);
      assert.ok(feature.min <= feature.max, `${where}: min <= max`);
      assert.equal(typeof feature.read_only, 'boolean', `${where}: read_only`);
      assert.equal(typeof feature.has_feedback, 'boolean', `${where}: has_feedback`);
    }
  }
});

test('findBlueprintByDevice routes by external_id', () => {
  const gladys = createFakeGladys();
  const device = intercom.buildDevice(gladys, config);
  assert.equal(findBlueprintByDevice(gladys, device), intercom);
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'other' }), undefined);
});

test('switching the intercom on opens a call, publishes its link and fires the trigger', async () => {
  resetCalls();
  const gladys = createFakeGladys();
  const device = intercom.buildDevice(gladys, config);
  const [callFeature, linkFeature] = device.features;
  await intercom.onSetValue(gladys, { feature: callFeature, value: 1, config });

  const call = getCurrentCall();
  assert.ok(call.url.startsWith('https://meet.jit.si/gladys-intercom-'));
  const states = gladys.fake.states;
  assert.equal(
    states.find((s) => s.device_feature_external_id === callFeature.external_id)?.state,
    1,
  );
  assert.ok(JSON.stringify(states).includes(call.url));
  assert.ok(states.some((s) => s.device_feature_external_id === linkFeature.external_id));
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, CALL_STARTED_TRIGGER);
  assert.equal(gladys.fake.sceneEvents[0].data.url, call.url);
});

test('switching the intercom off closes the call without any event', async () => {
  resetCalls();
  const gladys = createFakeGladys();
  const [callFeature, linkFeature] = intercom.buildDevice(gladys, config).features;
  await intercom.onSetValue(gladys, { feature: callFeature, value: 1, config });
  await intercom.onSetValue(gladys, { feature: callFeature, value: 0, config });
  assert.equal(getCurrentCall(), null);
  const last = (id) => gladys.fake.states.filter((s) => s.device_feature_external_id === id).at(-1);
  assert.equal(last(callFeature.external_id).state, 0);
  assert.equal(last(linkFeature.external_id).text, '');
  assert.equal(gladys.fake.sceneEvents.length, 1, 'only the start fired an event');
});

test('a command on the read-only link feature is refused', async () => {
  const gladys = createFakeGladys();
  const [, linkFeature] = intercom.buildDevice(gladys, config).features;
  await assert.rejects(
    intercom.onSetValue(gladys, { feature: linkFeature, value: 1, config }),
    /read-only/,
  );
});

test('the test_call action returns a link without opening a call', () => {
  resetCalls();
  const gladys = createFakeGladys();
  const message = intercom.actions.test_call(gladys, { config });
  assert.match(message.en, /https:\/\/meet\.jit\.si\//);
  assert.ok(message.fr && message.de && message.es);
  assert.equal(getCurrentCall(), null);
});
