import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { createReadOnlySnapshot } from '../src/domain/demo-state.js';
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

