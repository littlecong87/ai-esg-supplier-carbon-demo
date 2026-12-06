import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { createInitialDemoState, createReadOnlySnapshot } from '../src/domain/demo-state.js';
import { parseRoute } from '../src/router.js';
import { renderLanding } from '../src/views/landing.js';
import { renderRemediation } from '../src/views/remediation.js';
import { renderProcurement } from '../src/views/procurement.js';
import { renderSuppliers } from '../src/views/suppliers.js';
import { renderDashboard } from '../src/views/dashboard.js';
import { renderExpertReview } from '../src/views/expert-review.js';
import { renderEvidencePanel } from '../src/components/evidence-panel.js';

test('sessionless tour step one is a read-only snapshot that requires explicit start', () => {
  assert.equal(parseRoute('#/tour/1').readOnlySnapshot, true);
});

test('tour navigation resolves URL steps only when they are unlocked', async () => {
  const { resolveTourStep } = await import('../src/domain/tour-navigation.js');
  const initial = createInitialDemoState();
  assert.deepEqual(resolveTourStep(5, initial), { step: 1, redirected: true });

  const released = createReadOnlySnapshot(5);
  assert.deepEqual(resolveTourStep(3, released), { step: 3, redirected: false });
  assert.deepEqual(resolveTourStep(6, released), { step: 5, redirected: true });
});

test('read-only remediation cannot be closed by local UI state', () => {
  const html = renderRemediation(createInitialDemoState(), {
    readOnly: true,
    uiState: { remediationClosed: true },
  });
  assert.equal(html.includes('data-action="mark-remediation"'), false);
  assert.equal(html.includes('指标放行</span><strong>可信指标进入采购评审</strong><small>12 月 8 日'), false);
});

test('procurement and supplier modules reflect the same release state', () => {
  const initial = createInitialDemoState();
  const procurementBefore = renderProcurement(initial);
  assert.equal(procurementBefore.includes('专家已核验'), false);
  assert.equal(procurementBefore.includes('三项数据异常已关闭'), false);

  const released = createReadOnlySnapshot(5);
  const suppliersAfter = renderSuppliers(released);
  assert.match(suppliersAfter, /华辰新材[\s\S]*98%[\s\S]*0[\s\S]*已核验/);
  assert.equal(renderDashboard(released).includes('华辰新材：3 项异常待复核'), false);
});

test('evidence and expert queue selections change the rendered details', () => {
  assert.match(renderEvidencePanel({ activeEvidence: 'factor' }), /第 24 \/ 42 页/);
  assert.match(
    renderExpertReview(createInitialDemoState(), { uiState: { reviewCase: 'supplier-jingyuan' } }),
    /净源材料[\s\S]*仅提供概览/,
  );
});

test('mobile CSS keeps exit and simulated-data labels visible', async () => {
  const css = await readFile(new URL('../src/styles/components.css', import.meta.url), 'utf8');
  assert.equal(css.includes('.tour-actions > div:first-child { display: none; }'), false);
  assert.equal(css.includes('.nav-actions .prototype-pill, .nav-actions .button { display: none; }'), false);
  assert.match(renderLanding(), /建议试点目标/);
});

test('safe session store falls back to memory when browser storage throws', async () => {
  const { createSafeSessionStore } = await import('../src/domain/session-store.js');
  const throwingStorage = {
    getItem() { throw new DOMException('denied', 'SecurityError'); },
    setItem() { throw new DOMException('denied', 'SecurityError'); },
    removeItem() { throw new DOMException('denied', 'SecurityError'); },
  };
  const store = createSafeSessionStore(throwingStorage);
  store.setItem('state', '{"ok":true}');
  assert.equal(store.getItem('state'), '{"ok":true}');
});

