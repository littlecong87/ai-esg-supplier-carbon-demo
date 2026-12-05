import test from 'node:test';
import assert from 'node:assert/strict';

import { moduleRegistry } from '../src/views/module-registry.js';

test('module registry exposes every exploration module in navigation order', () => {
  assert.deepEqual(moduleRegistry.map((module) => module.id), [
    'dashboard',
    'suppliers',
    'ai-validation',
    'expert-review',
    'procurement',
    'remediation',
    'about',
  ]);
});

test('module routes and navigation labels are unique and renderers are callable', () => {
  const routes = moduleRegistry.map((module) => module.route);
  const labels = moduleRegistry.map((module) => module.navLabel);

  assert.equal(new Set(routes).size, routes.length);
  assert.equal(new Set(labels).size, labels.length);
  for (const module of moduleRegistry) {
    assert.equal(module.route, `#/system/${module.id}`);
    assert.equal(module.title.length > 0, true);
    assert.equal(module.navLabel.length > 0, true);
    assert.equal(typeof module.render, 'function');
  }
});

test('every module renderer produces substantive HTML for exploration', () => {
  const state = {
    anomalies: [],
    supplement: { status: 'not-requested', closureConditions: [] },
    metricsReleased: false,
    procurementCitation: { accepted: false },
  };

  for (const module of moduleRegistry) {
    const html = module.render(state, { readOnly: true });
    assert.equal(html.includes('<section'), true, `${module.id} must render a section`);
    assert.equal(html.length > 200, true, `${module.id} must provide more than a placeholder`);
  }
});

