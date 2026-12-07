import { demoData } from '../data/demo-data.js';
import { renderAnomalyCard } from '../components/anomaly-card.js';
import { renderEvidencePanel } from '../components/evidence-panel.js';
import { renderIndicatorGovernance } from '../components/indicator-governance.js';
import { renderProcurementIndicators } from '../components/procurement-indicators.js';
import { renderNoSupplementDecision } from '../components/no-supplement-decision.js';
import { escapeHtml, renderSupplementFields } from '../components/expert-anomaly-editor.js';
import { renderTourControls, renderTourProgress } from '../components/tour-controls.js';
import { getNextActionGuide } from '../domain/next-action-guide.js';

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
  return `${renderEvidencePanel({ readOnly, activeEvidence: uiState.activeEvidence || 'transport', activeFieldId: uiState.activeDataFieldId, activeCategory: uiState.fieldCategory || 'all', dictionaryFieldId: uiState.dictionaryFieldId, fieldOverrides: uiState.fieldOverrides, editingFieldId: uiState.editingFieldId, fieldParseStatus: uiState.fieldParseStatus })}${readOnly ? '' : `<button class="button button-primary workspace-action" data-action="complete-step" data-step="2"${focusAttr(guide, 'complete-step')} ${complete ? 'disabled' : ''}>${complete ? '证据定位已查看' : '确认已查看 AI 证据定位'}</button>`}`;
}

function stepThree(state, readOnly, _uiState, guide) {
  const inScope = (item) => ['included', 'confirmed'].includes(item.status);
  const requested = state.supplement.status !== 'not-requested';
  const includedCount = requested
    ? state.supplement.closureConditions.length
    : state.anomalies.filter(inScope).length;
  const excludedCount = state.anomalies.length - includedCount;
  const canEdit = !requested;
  return `
    <div class="anomaly-selection-note"><strong>勾选需要供应商补充的事项</strong><span>取消勾选可从本次补件任务中移除；未勾选的风险仍会保留，不会被当成已解决。</span></div>
    <div class="anomaly-grid">${state.anomalies.map((item, index) => renderAnomalyCard(item, { interactive: !readOnly, canEdit, focused: guide?.target === 'set-anomaly-supplement' && index === 0 })).join('')}</div>
    <div class="action-bar"><div><strong>已勾选 ${includedCount} / ${state.anomalies.length} 项加入补件清单</strong><span>${includedCount ? `${excludedCount} 项未勾选，不会进入本次供应商任务；这些风险仍需后续人工处理。` : '勾选至少一项后，才能生成供应商补件任务。'}</span></div>${readOnly ? '' : `<button class="button button-primary" data-action="request-supplement"${focusAttr(guide, 'request-supplement')} ${includedCount > 0 && !requested ? '' : 'disabled'}>${requested ? '补件任务已生成' : `生成供应商补件任务（${includedCount} 项）`}</button>`}</div>
  `;
}

function stepFour(state, readOnly, _uiState, guide) {
  const submitted = ['submitted', 'verified'].includes(state.supplement.status);
  const conditions = state.supplement.closureConditions;
  const allVerified = conditions.length > 0 && conditions.every((item) => item.status === 'verified');
  const coveredIds = new Set(conditions.map((item) => item.id));
  const unselectedRisks = state.anomalies.filter((item) => !coveredIds.has(item.id) && !['confirmed', 'closed'].includes(item.status));
  const allRisksCovered = unselectedRisks.length === 0;
  const precheck = state.supplement.aiPrecheck || { status: 'not-run', results: [] };
  const calculation = state.supplement.calculation || { status: 'not-run', results: null };
  const results = calculation.results;
  return `
    <div class="review-layout">
      <section class="task-card">
        <div class="panel-heading"><div><span class="status status-warning">供应商补件任务</span><h3>关闭 ${conditions.length} 项数据异常</h3></div><span>截止 ${state.supplement.deadline || '2026-12-12'}</span></div>
        <div class="task-meta"><span>责任人</span><strong>${state.supplement.owner || '华辰新材 · 王晨'}</strong><span>任务状态</span><strong>${state.metricsReleased ? '可信指标已放行' : submitted ? precheck.status === 'completed' ? allVerified ? calculation.status === 'completed' ? '待人工审核计算结果' : '待执行指标计算' : 'AI 预核验完成 · 待人工复查' : '等待 AI 预核验' : '等待供应商补件'}</strong></div>
        ${!readOnly && !submitted ? `<button class="button button-secondary" data-action="complete-supplement"${focusAttr(guide, 'complete-supplement')}>模拟供应商提交补件并触发 AI 自动核验</button>` : ''}
      </section>
      ${unselectedRisks.length ? `<section class="risk-scope-notice"><div><strong>${unselectedRisks.length} 项风险未加入本次补件任务</strong><span>这些事项不会要求供应商补充，也不会自动视为已解决；填写人工处理依据并保存后，才可进入指标计算和指标放行。</span></div><div class="no-supplement-decision-list">${unselectedRisks.map((item, index) => renderNoSupplementDecision(item, { readOnly, focused: guide?.target === 'resolve-without-supplement' && index === 0 })).join('')}</div></section>` : ''}
      ${precheck.status === 'completed' ? `<section class="ai-precheck-card"><div class="ai-precheck-heading"><div><span>AI AUTO CHECK · 演示模拟</span><h3>AI 自动核验结果</h3></div><span class="status status-success">${precheck.results.length} 项已完成</span></div><p>AI 检查材料完整性、字段关联和报告期间，并定位潜在问题；涉及边界、版本适用性和抵扣判断仍由人工复查。</p><div class="ai-precheck-results">${precheck.results.map((item) => `<article><span class="status status-success">${item.status}</span><strong>${escapeHtml(item.summary)}</strong><small>${escapeHtml(item.boundary)}</small></article>`).join('')}</div><small class="ai-precheck-timestamp">完成时间：${precheck.checkedAt} · 系统不会凭 AI 预核验自动关闭异常</small></section>` : ''}
      <section class="closure-list">
        ${(conditions.length ? conditions : demoData.anomalies.map((item) => ({ id: item.id, title: item.resolution, status: 'pending' }))).map((item) => `
          <article class="closure-item ${item.status}"><div><span>${item.status === 'verified' ? '人工复查通过' : item.status === 'submitted' ? 'AI 自动核验完成 · 待人工复查' : '待补件'}</span><strong>${escapeHtml(item.title)}</strong>${renderSupplementFields(item.supplementFields || [])}</div>${!readOnly && item.status === 'submitted' && precheck.status === 'completed' ? `<button class="button button-secondary" data-action="verify-supplement" data-id="${item.id}"${focusAttr(guide, 'verify-supplement')}>人工复查通过</button>` : ''}</article>
        `).join('')}
      </section>
      ${results ? `<section class="formal-calculation-card"><div class="ai-precheck-heading"><div><span>INDICATOR CALCULATION · ${results.runId || calculation.runId}</span><h3>指标计算结果</h3></div><span class="status status-warning">${state.metricsReleased ? '已审核放行' : '待人工审核'}</span></div><div class="calculation-metric"><span>单位产品碳强度</span><strong>${results.carbonIntensity} <small>${results.carbonUnit}</small></strong></div><dl><div><dt>计算公式</dt><dd>${results.formula}</dd></div><div><dt>计算边界</dt><dd>${results.boundary}</dd></div><div><dt>因子版本</dt><dd>${results.factorVersion}</dd></div><div><dt>数据来源</dt><dd>${results.sources}</dd></div><div><dt>计算时间</dt><dd>${results.calculatedAt}</dd></div></dl></section>` : ''}
      <div class="action-bar"><div><strong>${state.metricsReleased ? '可信指标已放行' : !allVerified ? '人工复查全部通过后，才能执行指标计算' : !allRisksCovered ? '仍有未纳入补件的风险，暂不能放行指标' : calculation.status !== 'completed' ? '关闭条件已通过，待执行指标计算' : '指标计算完成，待人工审核放行'}</strong><span>${!allRisksCovered ? `尚有 ${unselectedRisks.length} 项风险不在本次补件范围内；需先完成对应人工处理。` : 'AI 预核验不等于人工复查；指标计算完成后仍需人工审核'}</span></div>${readOnly ? '' : !allVerified || !allRisksCovered ? '' : calculation.status !== 'completed' ? `<button class="button button-secondary" data-action="run-formal-calculation"${focusAttr(guide, 'run-formal-calculation')}>执行指标计算</button>` : `<button class="button button-primary" data-action="release-metrics"${focusAttr(guide, 'release-metrics')} ${state.metricsReleased ? 'disabled' : ''}>${state.metricsReleased ? '可信指标已放行' : '审核结果并放行'}</button>`}</div>
    </div>
  `;
}

function stepFive(state, readOnly, uiState, guide) {
  const selectedIndicatorCount = state.procurementIndicatorSelection?.selectedIds?.length ?? 3;
  const citedIndicatorNames = demoData.reviewIndicators.filter((item) => state.procurementCitation.indicatorIds?.includes(item.id)).map((item) => item.name).join('、');
  const citedIndicatorMode = state.procurementCitation.indicatorMode === 'library' ? '放行指标库' : '默认指标';
  return `
    <div class="procurement-layout">
      <section class="supplier-scorecard">
        <div class="workspace-head"><div><p class="eyebrow">VERIFIED SUPPLIER METRICS</p><h3>华辰新材 · 采购评审参考</h3></div><span class="status status-success">人工审核已放行</span></div>
        ${renderProcurementIndicators(state, { readOnly, governanceEntry: renderIndicatorGovernance({ readOnly, released: true, uiState }) })}
        <div class="boundary-box"><strong>AI 与采购决策边界</strong><p>AI 无权绕过专家审批，也不替代指标计算或人工审核；系统提供碳绩效和数据质量依据，采购权重、商业条款和最终供应商选择仍由采购负责人决定。</p></div>
      </section>
      <section class="citation-card ${state.procurementCitation.accepted ? 'accepted' : ''}">
        <span>评审采纳记录</span><h3>${state.procurementCitation.accepted ? '本次评审已引用可信指标' : '尚未形成业务采纳证据'}</h3><p>${state.procurementCitation.accepted ? `${state.procurementCitation.reviewer} · ${state.procurementCitation.citedAt} · ${citedIndicatorMode}：${citedIndicatorNames || '指标集'}` : '点击引用后，系统记录使用场景、引用人、所选指标和时间。'}</p>
        ${readOnly ? '' : `<button class="button button-primary" data-action="cite-in-review"${focusAttr(guide, 'cite-in-review')} ${state.procurementCitation.accepted || selectedIndicatorCount === 0 ? 'disabled' : ''}>${state.procurementCitation.accepted ? '引用已记录' : selectedIndicatorCount === 0 ? '请先选择评审指标' : '引用本次核验结果'}</button>`}
      </section>
    </div>
  `;
}

function stepSix() {
  const metrics = demoData.verifiedMetrics;
  return `
    <div class="value-summary">
      <div class="summary-hero"><span class="status status-success">业务闭环演示完成</span><h3>AI + ESG 的价值，被业务行为验证</h3><p>本次体验追踪可信数据是否被采纳、补件任务是否关闭、核验工时是否下降；效率与绩效数值均为演示模拟，需要在真实试点中用基线复测。</p></div>
      <div class="summary-grid">
        <article><span>核验效率</span><strong>-54%</strong><p>单份材料人工核验工时</p></article>
        <article><span>可信覆盖</span><strong>98%</strong><p>关键字段完成复查与审核放行 · 演示模拟</p></article>
        <article><span>业务采纳</span><strong>已引用</strong><p>采购评审留下采纳记录</p></article>
        <article><span>整改闭环</span><strong>3 / 3</strong><p>异常完成补件与复验</p></article>
      </div>
      <section class="baseline-card"><div><span>同口径碳强度</span><strong>${metrics.historicalBaseline} → ${metrics.carbonIntensity}</strong><small>${metrics.carbonUnit}</small></div><div><strong>-9.9%</strong><p>${metrics.baselineLabel}</p><small>独立历史基线，不把口径修正冒充减排成效</small></div></section>
    </div>
  `;
}

export function renderTour(step, state, { readOnly = false, uiState = {} } = {}) {
  const nextAction = readOnly
    ? {
        status: 'ready',
        title: '从当前步骤开始引导',
        instruction: `当前是第 ${step} 步只读示例。点击页面上方“从当前步骤继续引导”，进入可操作状态；后续每一步都会出现气泡，告诉你下一步查看什么、点击哪里。`,
        outcome: '已完成的前置步骤会保留，不需要从头重做。',
        target: 'snapshot-resume',
      }
    : getNextActionGuide(step, state);
  const view = [stepOne, stepTwo, stepThree, stepFour, stepFive, stepSix][step - 1](state, readOnly, uiState, nextAction);
  return `
    <section class="tour-shell ${readOnly ? 'read-only' : ''}">
      ${renderTourProgress(step)}
      <div class="tour-workspace">${nextAction ? renderNextActionGuide(nextAction) : ''}${view}</div>
      ${renderTourControls(step, state, { readOnly, guide: nextAction })}
    </section>
  `;
}

