import assert from 'node:assert/strict';
import test from 'node:test';
import {
  wantModel, getModelLabel, getReasoningEfforts, getReasoningEffort, configureReasoningSelect,
} from '../src/models.js';

test('discovers all nine requested family IDs without dropping existing models', () => {
  for (const version of ['', '.1', '.2']) {
    for (const family of ['luna', 'terra', 'sol']) {
      assert.equal(wantModel(`gpt-6${version}-${family}`), true);
    }
  }
  for (const model of ['gpt-5.2', 'gpt-5.2-2025-12-11', 'gpt-5.1', 'gpt-4o-mini', 'o3-mini']) {
    assert.equal(wantModel(model), true);
  }
  for (const model of ['gpt-6-astra', 'gpt-6.2-sol-healthcare', 'gpt-6.0-sol', 'gpt-6.3-sol', 'text-embedding-3-small']) {
    assert.equal(wantModel(model), false);
  }
});

test('uses each documented model reasoning contract', () => {
  assert.deepEqual(getReasoningEfforts('gpt-5.2'), ['none', 'low', 'medium', 'high', 'xhigh']);
  assert.deepEqual(getReasoningEfforts('gpt-5.2-2025-12-11'), getReasoningEfforts('gpt-5.2'));
  for (const model of ['gpt-6-luna', 'gpt-6-sol', 'gpt-6.1-terra']) {
    assert.deepEqual(getReasoningEfforts(model), ['none', 'low', 'medium', 'high', 'xhigh', 'max']);
  }
  for (const model of ['gpt-6.1-sol', 'gpt-6.2-sol']) {
    assert.deepEqual(getReasoningEfforts(model), ['low', 'medium', 'high', 'xhigh', 'max']);
  }
});

test('preserves valid preferences and normalizes unsupported ones without raising default effort', () => {
  assert.equal(getReasoningEffort('gpt-5.2', 'high'), 'high');
  assert.equal(getReasoningEffort('gpt-5.2', 'max'), 'none');
  assert.equal(getReasoningEffort('gpt-5.2', null), 'none');
  assert.equal(getReasoningEffort('gpt-6-sol', 'none'), 'none');
  assert.equal(getReasoningEffort('gpt-6-sol', undefined), 'none');
  assert.equal(getReasoningEffort('gpt-6.1-sol', 'none'), 'low');
  assert.equal(getReasoningEffort('gpt-6.2-sol', undefined), 'low');
  assert.equal(getReasoningEffort('o3-mini', undefined), 'high');
  assert.equal(getReasoningEffort('gpt-4o-mini', 'high'), null);
});

test('does not invent reasoning capabilities for unpublished family members', () => {
  for (const model of ['gpt-6-terra', 'gpt-6.1-luna', 'gpt-6.2-luna', 'gpt-6.2-terra']) {
    assert.deepEqual(getReasoningEfforts(model), []);
    assert.equal(getReasoningEffort(model, 'high'), null);
  }
});

test('labels the original generation as 6.0 while preserving its API ID', () => {
  assert.equal(getModelLabel('gpt-6-sol'), 'GPT-6.0 Sol (gpt-6-sol)');
  assert.equal(getModelLabel('gpt-6.1-terra'), 'GPT-6.1 Terra (gpt-6.1-terra)');
  assert.equal(getModelLabel('gpt-5.2'), 'gpt-5.2');
});

test('rebuilds reasoning dropdowns when switching models and removes invalid choices', (t) => {
  const originalOption = globalThis.Option;
  globalThis.Option = class Option {
    constructor(text, value) { this.text = text; this.value = value; }
  };
  t.after(() => { globalThis.Option = originalOption; });
  const select = { options: [], replaceChildren() { this.options = []; }, add(option) { this.options.push(option); } };
  configureReasoningSelect(select, 'gpt-6-sol', 'none');
  assert.equal(select.disabled, false);
  assert.equal(select.value, 'none');
  assert.equal(select.options.length, 6);
  configureReasoningSelect(select, 'gpt-6.2-sol', select.value);
  assert.equal(select.value, 'low');
  assert.equal(select.options.some((option) => option.value === 'none'), false);
  configureReasoningSelect(select, 'gpt-5.2', 'max');
  assert.equal(select.value, 'none');
  assert.equal(select.options.some((option) => option.value === 'max'), false);
  configureReasoningSelect(select, 'gpt-6.2-terra', 'high');
  assert.equal(select.disabled, true);
  assert.equal(select.options[0].text, 'API default');
  assert.match(select.title, /not documented/);
  configureReasoningSelect(select, 'gpt-4o-mini');
  assert.equal(select.options[0].text, 'N/A');
  assert.equal(select.title, '');
});
