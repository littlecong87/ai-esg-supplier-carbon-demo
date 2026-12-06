import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { createInitialDemoState, createReadOnlySnapshot, transitionDemo } from '../src/domain/demo-state.js';
import { renderLanding } from '../src/views/landing.js';
import { renderTour } from '../src/views/tour.js';
import { renderProcurement } from '../src/views/procurement.js';
import { renderAbout } from '../src/views/about.js';

test('public-facing copy states identity, simulation status, and non-official status', () => {
  const copy = `${renderLanding()} ${renderAbout()}`;
  assert.match(copy, /高聪.*AI 产品作品/s);
  assert.match(copy, /模拟数据/);
  assert.match(copy, /非宁德时代官方系统/);
  assert.match(copy, /个人概念验证作品/);
});

test('AI and purchasing boundaries remain explicit in the experience', () => {
  const state = createReadOnlySnapshot(5);
  const copy = `${renderTour(5, state, { readOnly: true })} ${renderProcurement(state)}`;
  assert.match(copy, /AI.*不.*正式碳核算|AI 无权绕过专家审批/s);
  assert.match(copy, /不自动.*采购|不自动下结论|最终供应商选择仍由采购负责人决定/s);
});

test('demo copy does not present known real suppliers as scenario data', () => {
  const copy = `${renderLanding()} ${renderAbout()} ${renderProcurement(createReadOnlySnapshot(5))}`;
  for (const forbidden of ['宁德新能源科技有限公司', '广东邦普循环科技有限公司']) {
    assert.equal(copy.includes(forbidden), false);
  }
});

test('document metadata and dedicated 390px stylesheet are present', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const responsive = await readFile(new URL('../src/styles/responsive.css', import.meta.url), 'utf8');
  assert.match(html, /property="og:title"/);
  assert.match(html, /property="og:description"/);
  assert.match(html, /src\/styles\/responsive\.css/);
  assert.match(responsive, /max-width:\s*390px/);
  assert.match(responsive, /min-height:\s*44px/);
});

test('implementation plan is organized by three phases without week numbers', () => {
  const copy = renderAbout();

  assert.match(copy, /第一阶段.*第二阶段.*第三阶段/s);
  assert.equal(/第.{0,3}周|\d+\s*周/.test(copy), false);
});

test('guided journey renders a contextual next-action prompt and focused target', () => {
  let state = createInitialDemoState();
  let html = renderTour(1, state);
  assert.match(html, /class="next-action-guide active"/);
  assert.match(html, /下一步：确认材料/);
  assert.match(html, /data-guide-focus="true"[^>]*data-action="complete-step"|data-action="complete-step"[^>]*data-guide-focus="true"/);

  state = transitionDemo(state, { type: 'COMPLETE_STEP_ACTION', step: 1 });
  html = renderTour(1, state);
  assert.match(html, /材料接入已完成/);
  assert.match(html, /data-action="tour-next"[^>]*data-guide-focus="true"|data-guide-focus="true"[^>]*data-action="tour-next"/);
});

test('read-only snapshots retain a contextual prompt for resuming the guided journey', () => {
  const html = renderTour(4, createReadOnlySnapshot(4), { readOnly: true });
  assert.equal(html.includes('next-action-guide'), true);
  assert.match(html, /从当前步骤开始引导/);
  assert.equal(html.includes('data-guide-focus="true"'), false);
});

