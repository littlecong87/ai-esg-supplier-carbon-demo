import test from 'node:test';
import assert from 'node:assert/strict';

import { parseRoute, systemModules } from '../src/router.js';

test('empty and unknown hashes resolve to the landing page', () => {
  assert.deepEqual(parseRoute(''), { name: 'landing' });
  assert.deepEqual(parseRoute('#/not-a-page'), { name: 'landing' });
});

test('tour route parses a valid step and marks a sessionless deep link read only', () => {
  assert.deepEqual(parseRoute('#/tour/3'), {
    name: 'tour',
    step: 3,
    readOnlySnapshot: true,
  });
  assert.deepEqual(parseRoute('#/tour/3', { hasSession: true }), {
    name: 'tour',
    step: 3,
    readOnlySnapshot: false,
  });
});

test('invalid tour steps fall back to the guided start', () => {
  assert.deepEqual(parseRoute('#/tour/9'), {
    name: 'tour',
    step: 1,
    readOnlySnapshot: false,
  });
});

test('every declared system module has a unique direct route', () => {
  const expected = [
    'dashboard',
    'suppliers',
    'ai-validation',
    'expert-review',
    'procurement',
    'remediation',
    'about',
  ];

  assert.deepEqual(systemModules, expected);
  assert.equal(new Set(systemModules).size, systemModules.length);

  for (const module of systemModules) {
    assert.deepEqual(parseRoute(`#/system/${module}`), {
      name: 'system',
      module,
      readOnlySnapshot: true,
    });
  }
});

test('an active session makes system routes interactive', () => {
  assert.deepEqual(parseRoute('#/system/dashboard', { hasSession: true }), {
    name: 'system',
    module: 'dashboard',
    readOnlySnapshot: false,
  });
});

