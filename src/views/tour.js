import { demoData } from '../data/demo-data.js';
import { renderAnomalyCard } from '../components/anomaly-card.js';
import { renderEvidencePanel } from '../components/evidence-panel.js';
import { renderIndicatorGovernance } from '../components/indicator-governance.js';
import { escapeHtml, renderSupplementFields } from '../components/expert-anomaly-editor.js';
import { renderTourControls } from '../components/tour-controls.js';
import { getNextActionGuide } from '../domain/next-action-guide.js';

const guideCopy = [
  {
    problem: '供应商数据来自 PDF、Excel 和业务系统接口，格式与口径不一，原始数据尚未核验。',
    action: '统一接入文件与 SRM、ERP、MES、EMS 系统数据，识别供应商、工厂、物料与报告期。',
    boundary: '原始数据保持“待核验”，不能直接进入采购或披露。',
    result: '把分散材料组织成可继续校验的一组数据对象。',
  },
  {
    problem: '专家逐页寻找字段和证据，核验成本随材料规模快速增加。',
    action: 'AI 提取字段、映射指标，并把结果定位到原文页码。',
    boundary: 'AI 只负责提取与解释，不修改正式核算口径。',
    result: '28 个字段完成结构化，3 个疑点进入规则校验。',
  },
  {
    problem: '边界、因子和凭证期间不一致，可能让错误结果进入业务。',
    action: '规则逐项核对边界、因子和凭证期间；每项异常展示处理建议，由专家确认后再生成补件任务。',
    boundary: '规则提示风险，专家判断是否构成实际问题。',
    result: '形成可追踪的补件任务、责任人和关闭条件。',
  },
  {
    problem: '确认异常后，如果没有补件、复验和放行，问题仍不会真正关闭。',
    action: '补齐运输数据、更新因子、补交凭证，再由专家逐项复验。',
    boundary: '只有专家确认三项关闭条件后，系统才放行可信指标。',
    result: '指标获得正式业务使用资格，过程与责任完整留痕。',
  },
  {
    problem: '可信碳结果如果停留在核算页面，仍然无法产生经营价值。',
    action: '采购评审显式引用已核验指标，并记录引用人和时间。',
    boundary: '系统提供依据，不自动决定供应商选择或采购权重。',
    result: '首次形成“可信数据被业务采纳”的可验证证据。',
  },
  {
    problem: '项目不能只证明 AI 做了什么，还要证明业务结果是否改善。',
    action: '持续跟踪工时、覆盖、采纳、整改关闭和同口径碳变化。',
    boundary: '口径修正不冒充减排，碳变化使用独立历史同口径基线。',
    result: '形成效率、可信、业务采纳和整改四类价值证据。',
  },
];

function renderGuide(step) {
  const copy = guideCopy[step - 1];
  return `
    <aside class="guide-panel">
      <span class="guide-step">体验步骤 ${step} / 6</span>
      <h2>${['接入供应商材料', 'AI 解析与证据定位', '确认数据异常', '专家复核与指标放行', '把结果用于采购评审', '验证业务价值'][step - 1]}</h2>
      <dl class="guide-list">
        <div><dt>当前问题</dt><dd>${copy.problem}</dd></div>
        <div><dt>产品动作</dt><dd>${copy.action}</dd></div>
        <div><dt>人机边界</dt><dd>${copy.boundary}</dd></div>
        <div><dt>业务结果</dt><dd>${copy.result}</dd></div>
      </dl>
    </aside>
  `;
}

function focusAttr(guide, target) {
  return guide?.target === target ? ' data-guide-focus="true"' : '';
}

function renderNextActionGuide(guide) {
  return `
    <section id="next-action-guide" class="next-action-guide ${guide.status}" role="note" aria-live="polite" aria-label="新手引导">
      <div class="next-action-marker" aria-hidden="true">→</div>
      <div>
        <span>下一步操作提示</span>
        <h3>${guide.title}</h3>
        <p>${guide.instruction}</p>
        <small><strong>完成后：</strong>${guide.outcome}</small>
      </div>
    </section>
  `;
}

function stepOne(state, readOnly, _uiState, guide) {
  const complete = state.completedSteps.includes(1);
  return `
    <div class="workspace-card">
      <div class="workspace-head"><div><p class="eyebrow">SUPPLIER INTAKE</p><h3>华辰新材 · 高镍正极材料</h3></div><span class="completeness">材料完整度 <strong>82%</strong></span></div>
      <div class="intake-grid">
        ${demoData.scenario.files.map((file) => `<article><span>${file.type || file.name.split('.').pop().toUpperCase()}</span><strong>${file.name}</strong><small>${file.pages ? `${file.pages} 页` : file.rows ? `${file.rows} 行` : `${file.records} 条记录`} · ${file.status === 'synced' ? '模拟同步' : '已解析'}</small></article>`).join('')}
      </div>
      <div class="risk-summary"><strong>系统预检：发现 3 项需进一步核验的风险</strong><span>原始数据仍为待核验状态</span></div>
      ${readOnly ? '' : `<button class="button button-primary" data-action="complete-step" data-step="1"${focusAttr(guide, 'complete-step')} ${complete ? 'disabled' : ''}>${complete ? '材料已确认' : '确认材料并解锁下一步'}</button>`}
    </div>
  `;
}

function stepTwo(state, readOnly, uiState = {}, guide) {
  const complete = state.completedSteps.includes(2);
  return `${renderEvidencePanel({ readOnly, activeEvidence: uiState.activeEvidence || 'transport', activeFieldId: uiState.activeDataFieldId, activeCategory: uiState.fieldCategory || 'all', dictionaryFieldId: uiState.dictionaryFieldId })}${readOnly ? '' : `<button class="button button-primary workspace-action" data-action="complete-step" data-step="2"${focusAttr(guide, 'complete-step')} ${complete ? 'disabled' : ''}>${complete ? '证据定位已查看' : '确认已查看 AI 证据定位'}</button>`}`;
}

function stepThree(state, readOnly, _uiState, guide) {
  const allConfirmed = state.anomalies.every((item) => item.status !== 'unresolved');
  const requested = state.supplement.status !== 'not-requested';
  const confirmedCount = state.anomalies.filter((item) => item.status !== 'unresolved').length;
  return `
    <div class="anomaly-grid">${state.anomalies.map((item) => renderAnomalyCard(item, { interactive: !readOnly, focused: guide?.target === 'confirm-anomaly' })).join('')}</div>
    <div class="action-bar"><div><strong>${confirmedCount} / 3 项已确认</strong><span>${allConfirmed ? '问题均已确认，可发起供应商补件任务。' : `先阅读每项处理建议并确认问题成立；还剩 ${state.anomalies.length - confirmedCount} 项。`}</span></div>${readOnly ? '' : `<button class="button button-primary" data-action="request-supplement"${focusAttr(guide, 'request-supplement')} ${allConfirmed && !requested ? '' : 'disabled'}>${requested ? '补件任务已生成' : '发起供应商补件任务'}</button>`}</div>
  `;
}

function stepFour(state, readOnly, _uiState, guide) {
  const submitted = ['submitted', 'verified'].includes(state.supplement.status);
  const allVerified = state.supplement.closureConditions.length === 3 && state.supplement.closureConditions.every((item) => item.status === 'verified');
  return `
    <div class="review-layout">
      <section class="task-card">
        <div class="panel-heading"><div><span class="status status-warning">供应商补件任务</span><h3>关闭 3 项数据异常</h3></div><span>截止 ${state.supplement.deadline || '2026-12-12'}</span></div>
        <div class="task-meta"><span>责任人</span><strong>${state.supplement.owner || '华辰新材 · 王晨'}</strong><span>任务状态</span><strong>${state.metricsReleased ? '已放行' : submitted ? '待专家复验' : '等待供应商补件'}</strong></div>
        ${!readOnly && !submitted ? `<button class="button button-secondary" data-action="complete-supplement"${focusAttr(guide, 'complete-supplement')}>模拟供应商完成补件</button>` : ''}
      </section>
      <section class="closure-list">
        ${(state.supplement.closureConditions.length ? state.supplement.closureConditions : demoData.anomalies.map((item) => ({ id: item.id, title: item.resolution, status: 'pending' }))).map((item) => `
          <article class="closure-item ${item.status}"><div><span>${item.status === 'verified' ? '已通过' : item.status === 'submitted' ? '待复验' : '待补件'}</span><strong>${escapeHtml(item.title)}</strong>${renderSupplementFields(item.supplementFields || [])}</div>${!readOnly && item.status === 'submitted' ? `<button class="button button-secondary" data-action="verify-supplement" data-id="${item.id}"${focusAttr(guide, 'verify-supplement')}>专家确认</button>` : ''}</article>
        `).join('')}
      </section>
      <div class="action-bar"><div><strong>${state.metricsReleased ? '可信指标已放行' : '全部复验通过后才能放行指标'}</strong><span>AI 无权绕过专家审批</span></div>${readOnly ? '' : `<button class="button button-primary" data-action="release-metrics"${focusAttr(guide, 'release-metrics')} ${allVerified && !state.metricsReleased ? '' : 'disabled'}>${state.metricsReleased ? '指标已放行' : '放行可信指标'}</button>`}</div>
    </div>
  `;
}

function stepFive(state, readOnly, _uiState, guide) {
  const metrics = demoData.verifiedMetrics;
  return `
    <div class="procurement-layout">
      <section class="supplier-scorecard">
        <div class="workspace-head"><div><p class="eyebrow">VERIFIED SUPPLIER METRICS</p><h3>华辰新材 · 采购评审参考</h3></div><span class="status status-success">专家已放行</span></div>
        <div class="metric-grid"><article><span>单位产品碳强度</span><strong>${metrics.carbonIntensity}</strong><small>${metrics.carbonUnit}</small></article><article><span>关键字段完整率</span><strong>${metrics.completeness}%</strong><small>已核验</small></article><article><span>证据可追溯率</span><strong>${metrics.traceability}%</strong><small>可回到原始材料</small></article></div>
        ${renderIndicatorGovernance({ readOnly, released: true })}
        <div class="boundary-box"><strong>AI 与采购决策边界</strong><p>AI 不替代正式碳核算或专家审批；系统提供碳绩效和数据质量依据，采购权重、商业条款和最终供应商选择仍由采购负责人决定。</p></div>
      </section>
      <section class="citation-card ${state.procurementCitation.accepted ? 'accepted' : ''}">
        <span>评审采纳记录</span><h3>${state.procurementCitation.accepted ? '本次评审已引用可信指标' : '尚未形成业务采纳证据'}</h3><p>${state.procurementCitation.accepted ? `${state.procurementCitation.reviewer} · ${state.procurementCitation.citedAt}` : '点击引用后，系统记录使用场景、引用人和时间。'}</p>
        ${readOnly ? '' : `<button class="button button-primary" data-action="cite-in-review"${focusAttr(guide, 'cite-in-review')} ${state.procurementCitation.accepted ? 'disabled' : ''}>${state.procurementCitation.accepted ? '引用已记录' : '引用本次核验结果'}</button>`}
      </section>
    </div>
  `;
}

function stepSix() {
  const metrics = demoData.verifiedMetrics;
  return `
    <div class="value-summary">
      <div class="summary-hero"><span class="status status-success">业务闭环完成</span><h3>AI + ESG 的价值，被业务行为验证</h3><p>本次体验不是以“AI 生成了多少内容”为终点，而是追踪可信数据是否被采纳、问题是否关闭、工时是否下降。</p></div>
      <div class="summary-grid">
        <article><span>核验效率</span><strong>-54%</strong><p>单份材料人工核验工时</p></article>
        <article><span>可信覆盖</span><strong>98%</strong><p>关键字段完成专家核验</p></article>
        <article><span>业务采纳</span><strong>已引用</strong><p>采购评审留下采纳记录</p></article>
        <article><span>整改闭环</span><strong>3 / 3</strong><p>异常完成补件与复验</p></article>
      </div>
      <section class="baseline-card"><div><span>同口径碳强度</span><strong>${metrics.historicalBaseline} → ${metrics.carbonIntensity}</strong><small>${metrics.carbonUnit}</small></div><div><strong>-9.9%</strong><p>${metrics.baselineLabel}</p><small>独立历史基线，不把口径修正冒充减排成效</small></div></section>
    </div>
  `;
}

export function renderTour(step, state, { readOnly = false, uiState = {} } = {}) {
  const nextAction = readOnly ? null : getNextActionGuide(step, state);
  const view = [stepOne, stepTwo, stepThree, stepFour, stepFive, stepSix][step - 1](state, readOnly, uiState, nextAction);
  return `
    <section class="tour-shell ${readOnly ? 'read-only' : ''}">
      ${readOnly ? '<div class="snapshot-banner inline"><strong>只读示例快照</strong><span>页面已补齐前置状态，便于通过直链独立阅读。</span></div>' : ''}
      <div class="tour-grid">${renderGuide(step)}<div class="tour-workspace">${nextAction ? renderNextActionGuide(nextAction) : ''}${view}</div></div>
      ${renderTourControls(step, state, { readOnly, guide: nextAction })}
    </section>
  `;
}

