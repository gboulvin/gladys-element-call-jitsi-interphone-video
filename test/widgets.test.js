import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { getCurrentCall, resetCalls } from '../src/calls.js';
import { INTERCOM_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';

const gladys = createFakeGladys();
const config = normalizeConfig();
const widget = WIDGETS[INTERCOM_WIDGET];

const getContent = (cfg = config) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config: cfg });
const buttons = (content) => content.components.filter((c) => c.type === 'button');

test('the idle content is valid and offers to start a call', async () => {
  resetCalls();
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  assert.deepEqual(
    buttons(content).map((b) => b.action?.key),
    ['start_call'],
  );
});

test('starting a call from the widget shows the link and the end button', async () => {
  resetCalls();
  const message = await widget.action(gladys, { actionKey: 'start_call', params: {}, config });
  assert.ok(message.en && message.fr && message.de && message.es);
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  assert.ok(content.components.some((c) => c.type === 'text' && c.text === getCurrentCall().url));
  assert.ok(buttons(content).some((b) => b.link?.url === getCurrentCall().url));
  assert.ok(buttons(content).some((b) => b.action?.key === 'end_call'));
});

test('a plain-http local server shows no link button, the link stays as text', async () => {
  resetCalls();
  const local = normalizeConfig({ jitsi_url: 'http://jitsi.home.lan' });
  await widget.action(gladys, { actionKey: 'start_call', params: {}, config: local });
  const content = await getContent(local);
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(buttons(content).filter((b) => b.link).length, 0);
});

test('ending the call from the widget resets it', async () => {
  await widget.action(gladys, { actionKey: 'end_call', params: {}, config });
  assert.equal(getCurrentCall(), null);
});

test('an unknown widget action fails, so the user sees the error', async () => {
  await assert.rejects(
    widget.action(gladys, { actionKey: 'unknown', params: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
