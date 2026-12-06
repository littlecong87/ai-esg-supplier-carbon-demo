import { demoData } from '../data/demo-data.js';
import { createInitialDemoState } from '../domain/demo-state.js';
import { escapeHtml, renderExpertAnomalyEditor, renderSupplementFields } from '../components/expert-anomaly-editor.js';

const reviewCases = [
  { id: 'supplier-huachen', name: '华辰新材', material: '高镍正极材料', period: '2026.01—09', assigned: '李敏', due: '今天 17:00', risk: '高风险', preview: '3 项规则异常 · 含边界与因子问题' },
  { id: 'supplier-jingyuan', name: '净源材料', material: '隔膜', period: '2026 年度', assigned: '周越', due: '明天 12:00', risk: '中风险', preview: '2 项来源口径待复核', recommendation: '先核对采购物料编码、供应商报告期和碳足迹功能单位；字段匹配后，再由专家确认上游数据边界。' },
  { id: 'supplier-anheng', name: '安恒能源', material: '电解液', period: '2026 年度', assigned: '李敏', due: '2 天后', risk: '中风险', preview: '1 项绿电凭证待补件', recommendation: '向供应商补交覆盖完整报告期的绿电凭证及月度用电清单，按月份核对凭证数量与实际抵扣电量。' },
  { id: 'supplier-yuantuo', name: '远拓矿业', material: '锂盐', period: '2026 年度', assigned: '陈立', due: '今天 16:00', risk: '高风险', preview: '4 项异常 · 供应商边界需复核', recommendation: '优先核查矿区到加工厂的核算边界；补充矿区产量、能源活动与上游运输台账，并在来源可追溯后再评估是否放行。' },
];

function renderIssueCard(item, state, readOnly) {
  const confirmed = ['confirmed', 'closed'].includes(item.status);
  const closure = state.supplement?.closureConditions?.find((condition) => condition.id === item.id);
  const awaitingRecheck = state.supplement?.status === 'submitted' && closure?.status !== 'verified';
  const resolved = closure?.status === 'verified' || state.metricsReleased;
  const hasSupplement = ['submitted', 'verified'].includes(closure?.status);
  const originalEvidenceId = item.id === 'transport-missing' ? 'transport' : item.id === 'factor-expired' ? 'factor' : 'certificate';
  const supplementEvidenceId = item.id === 'transport-missing' ? 'transport-supplement' : item.id === 'factor-expired' ? 'factor-supplement' : 'certificate-supplement';
  const sourceId = hasSupplement ? supplementEvidenceId : originalEvidenceId;
  const sourceName = hasSupplement
    ? item.id === 'transport-missing' ? '运输活动补充台账.xlsx · 运输明细' : item.id === 'factor-expired' ? '电力因子备案说明.pdf · 第 3 页' : '绿电凭证-2026-09.pdf · 第 1 页'
    : item.id === 'certificate-period' ? '绿电凭证.pdf 第 5 页' : item.id === 'factor-expired' ? '产品碳足迹报告.pdf 第 24 页' : '产品碳足迹报告.pdf 第 18 页';
  return `
    <article class="expert-issue-card ${confirmed ? 'confirmed' : ''} ${resolved ? 'resolved' : ''}">
      <div class="expert-issue-head"><div><span class="severity ${item.severity === '高风险' ? 'high' : 'medium'}">${item.severity}</span><span class="issue-number">${item.field}</span></div><span class="status ${resolved ? 'status-success' : confirmed ? 'status-warning' : 'status-danger'}">${resolved ? '复验通过' : confirmed ? awaitingRecheck ? '待专家复验' : '已确认问题' : '待确认问题'}</span></div>
      <h3>${item.title}</h3>
      <div class="expert-issue-details">
        <div><span>AI 发现</span><p>${item.evidence}</p></div>
        <div><span>规则依据</span><p>${item.rule}</p></div>
        <div><span>${item.expertResolution ? '专家处理意见' : '建议处理'}</span><p>${escapeHtml(item.expertResolution || item.resolution)}</p></div>
      </div>
      ${renderExpertAnomalyEditor(item, { editable: !readOnly && !confirmed && state.supplement?.status === 'not-requested' })}
      ${hasSupplement ? `<div class="supplement-evidence-note"><strong>供应商新提交证据</strong><p>${item.id === 'transport-missing' ? '已补充 1—9 月运输方式、里程和批次活动数据，并关联原报告边界。' : item.id === 'factor-expired' ? '已补交因子来源、适用区域、批准版本和影响字段重算记录。' : '已补交 9 月绿电凭证及对应月度用电抵扣关系。'}</p></div>` : ''}
      <div class="expert-evidence-link"><span>证据来源 · ${sourceName}</span><button class="text-button" data-action="open-evidence" data-evidence="${sourceId}">查看${hasSupplement ? '补件' : '原始'}证据 →</button></div>
      <div class="expert-issue-footer"><small>复核人：${confirmed ? '碳管理专家 · 李敏' : '待分配'} · ${resolved ? '复验记录已留存' : '决策前须查看原始依据'}</small>
        ${!readOnly && !confirmed && state.supplement?.status === 'not-requested' ? `<button class="button button-secondary" data-action="confirm-anomaly" data-id="${item.id}">确认问题成立</button>` : ''}
        ${!readOnly && awaitingRecheck ? `<button class="button button-secondary" data-action="verify-supplement" data-id="${item.id}">确认补件满足关闭条件</button>` : ''}
      </div>
    </article>
  `;
}

function renderScenarioWork(selected, state, readOnly) {
  const anomalies = state.anomalies?.length ? state.anomalies : demoData.anomalies.map((item) => ({ ...item, status: 'unresolved' }));
  const open = anomalies.filter((item) => item.status === 'unresolved').length;
  const allConfirmed = anomalies.every((item) => item.status === 'confirmed' || item.status === 'closed');
  const conditions = state.supplement?.closureConditions || [];
  const allVerified = conditions.length > 0 && conditions.every((item) => item.status === 'verified');
  const stage = state.metricsReleased ? 4 : state.supplement?.status === 'submitted' ? 3 : state.supplement?.status === 'requested' ? 2 : allConfirmed ? 2 : 1;
  const timeline = ['问题确认', '供应商补件', '专家复验', '指标放行'];
  const history = state.reviewHistory || [];
  const historyTitles = {
    confirmed: '确认异常成立',
    'expert-details-updated': '更新专家意见与补充字段',
    'supplement-requested': '创建供应商补件任务',
    'supplement-submitted': '供应商提交补充材料',
    'supplement-verified': '专家确认关闭条件满足',
    'metrics-released': '放行可信指标',
    'procurement-cited': '采购评审引用核验结果',
  };
  return `
    <div class="review-case">
      <div class="review-case-head"><div><span>当前复核对象 · ${selected.period}</span><h2>${selected.name} · ${selected.material}</h2></div><span class="status ${state.metricsReleased ? 'status-success' : 'status-warning'}">${state.metricsReleased ? '指标已放行' : state.supplement?.status === 'submitted' ? '补件已提交 · 待复验' : state.supplement?.status === 'requested' ? '等待供应商补件' : allConfirmed ? '问题已确认 · 待发起补件' : `${open} 项待专家确认`}</span></div>
      <div class="review-context-grid"><div><span>报告批次</span><strong>HC-2026-09-PCF</strong></div><div><span>核算范围</span><strong>苏州基地 · 高镍正极材料</strong></div><div><span>主审专家</span><strong>碳管理专家 · 李敏</strong></div><div><span>处理时限</span><strong>12 月 6 日 17:00</strong></div></div>
      <ol class="review-stage-track">${timeline.map((label, index) => `<li class="${index + 1 < stage ? 'done' : index + 1 === stage ? 'current' : ''}"><span>${index + 1}</span><small>${label}</small></li>`).join('')}</ol>
      <div class="review-decision-boundary"><strong>专家核验职责</strong><span>核对口径、边界、因子与凭证适用性；每项决定记录依据和处理人。AI 只提供定位与建议，不自动确认异常或放行指标。</span></div>
      ${state.supplement?.status === 'not-requested' ? `
        <div class="expert-task-heading"><div><span>ISSUE CONFIRMATION</span><h3>异常逐项核实</h3></div><span class="status status-warning">${anomalies.length - open} / ${anomalies.length} 已确认</span></div>
        <div class="expert-issue-list">${anomalies.map((item) => renderIssueCard(item, state, readOnly)).join('')}</div>
        <div class="expert-action-bar"><div><strong>${allConfirmed ? '问题确认已完成' : `还有 ${open} 项异常待专家确认`}</strong><small>${allConfirmed ? '确认的问题将转化为供应商补件与整改条件。' : '请逐项查看证据、规则依据和建议处理后再确认。'}</small></div>${!readOnly ? `<button class="button button-primary" data-action="request-supplement" ${allConfirmed ? '' : 'disabled'}>确认完成并发起供应商补件</button>` : ''}</div>
      ` : state.supplement?.status === 'requested' ? `
        <div class="supplier-response-card"><span class="status status-warning">等待供应商响应</span><h3>补件任务已发送至华辰新材</h3><div class="response-grid"><div><small>责任人</small><strong>${state.supplement.owner || '华辰新材 · 王晨'}</strong></div><div><small>截止时间</small><strong>${state.supplement.deadline || '2026-12-12'}</strong></div><div><small>关闭条件</small><strong>${conditions.length} 项待提交依据</strong></div></div><p>供应商需补充运输活动数据、更新有效排放因子并补交匹配报告期的绿电凭证。提交后将进入专家复验。</p>${!readOnly ? '<button class="button button-secondary" data-action="complete-supplement">模拟供应商提交补充材料</button>' : ''}</div>
        <div class="closure-list expert-closure-list">${conditions.map((item) => `<article class="closure-item pending"><div><span>供应商补件要求</span><strong>${escapeHtml(item.title)}</strong>${renderSupplementFields(item.supplementFields || [])}</div><span class="status status-warning">等待提交</span></article>`).join('')}</div>
      ` : state.supplement?.status === 'submitted' ? `
        <div class="expert-task-heading"><div><span>SUPPLEMENT RE-CHECK</span><h3>补件复验与关闭判断</h3></div><span class="status status-warning">${conditions.filter((item) => item.status === 'verified').length} / ${conditions.length} 项已复验</span></div>
        <div class="expert-issue-list">${anomalies.map((item) => renderIssueCard(item, state, readOnly)).join('')}</div>
        <div class="expert-action-bar"><div><strong>${allVerified ? '所有关闭条件均已复验通过' : '按关闭条件逐项核对供应商新材料'}</strong><small>确认补件可以解决原异常后，才放行可信指标进入采购评审。</small></div>${!readOnly ? `<button class="button button-primary" data-action="release-metrics" ${allVerified ? '' : 'disabled'}>复验完成，放行可信指标</button>` : ''}</div>
      ` : `
        <div class="release-confirmation"><span class="status status-success">专家复验完成</span><h3>可信指标已放行至采购评审</h3><p>3 项原始异常均已完成补件与复验，相关决定、证据位置和处理人已记录。</p><a class="button button-primary" href="#/system/procurement">查看采购评审引用 →</a></div>
      `}
      <div class="review-history-panel"><div class="card-title"><div><span>AUDIT TRAIL</span><h3>复核留痕</h3></div><span>${history.length} 条操作记录</span></div>${history.length ? `<ol>${history.map((item, index) => `<li><span class="audit-index">${String(index + 1).padStart(2, '0')}</span><div><strong>${historyTitles[item.action] || '更新复核结论'} · ${item.anomalyId}</strong><small>${item.reviewer} · ${item.reviewedAt || '2026-12-06 15:20'} · 已记录</small></div></li>`).join('')}</ol>` : '<p class="drawer-note">尚无专家决策记录。每次确认、补件和复验都会写入此处。</p>'}</div>
    </div>
  `;
}

function renderOtherCase(selected) {
  return `<div class="review-case review-case-overview"><div class="review-case-head"><div><span>组合复核队列 · ${selected.period}</span><h2>${selected.name} · ${selected.material}</h2></div><span class="status ${selected.risk === '高风险' ? 'status-danger' : 'status-warning'}">${selected.risk}</span></div><div class="review-context-grid"><div><span>问题摘要</span><strong>${selected.preview}</strong></div><div><span>当前负责人</span><strong>${selected.assigned}</strong></div><div><span>目标处理时间</span><strong>${selected.due}</strong></div><div><span>下一步</span><strong>${selected.risk === '中风险' ? '按建议补件或完成口径复核' : '先核查高风险边界与活动数据'}</strong></div></div><article class="review-recommendation"><span>建议处理</span><p>${selected.recommendation}</p><small>处理后保留提交材料、来源位置、责任人和复核结论。</small></article><div class="review-placeholder-details"><h3>处理记录要求</h3><ul><li>补件时记录责任人、截止时间和逐项关闭条件</li><li>确认时关联原始材料或业务系统数据来源</li><li>指标未完成专家复核前，不进入碳绩效排序</li></ul><span class="prototype-pill">该供应商当前仅提供概览与处理建议；完整可操作链路：华辰新材</span></div><a class="button button-secondary" href="#/system/suppliers">查看供应商数据总览</a></div>`;
}

export function renderExpertReview(state = {}, { uiState = {}, readOnly = false } = {}) {
  const initial = createInitialDemoState();
  const currentState = {
    ...initial,
    ...state,
    anomalies: state.anomalies?.length ? state.anomalies : initial.anomalies,
    supplement: { ...initial.supplement, ...state.supplement },
    reviewHistory: state.reviewHistory || [],
  };
  const anomalies = currentState.anomalies;
  const unresolved = anomalies.filter((item) => item.status === 'unresolved').length;
  const selected = reviewCases.find((item) => item.id === uiState.reviewCase) || reviewCases[0];
  const queueOpen = reviewCases.length - (currentState.metricsReleased ? 1 : 0);
  const queue = reviewCases.map((item) => {
    const isScenario = item.id === 'supplier-huachen';
    const count = isScenario ? `${unresolved || (currentState.metricsReleased ? 0 : anomalies.length)} 项异常` : item.preview;
    return `<button class="queue-item ${item.id === selected.id ? 'active' : ''}" data-action="${readOnly ? 'start-tour' : 'select-review-case'}" data-id="${item.id}"><span class="queue-priority ${item.risk === '高风险' ? 'high' : 'medium'}">${item.risk}</span><strong>${item.name}</strong><small>${count} · ${item.assigned}</small><em>时限：${item.due}</em></button>`;
  }).join('');
  const mainCase = selected.id === 'supplier-huachen' ? renderScenarioWork(selected, currentState, readOnly) : renderOtherCase(selected);
  return `
    <section class="system-view review-view">
      <div class="view-heading"><div><p class="eyebrow">HUMAN IN THE LOOP</p><h1>专家复核台</h1><p>围绕供应商、批次和异常逐项复核，记录依据、责任人、处理结论与指标放行条件。</p></div><span class="status status-warning">队列中 ${queueOpen} 个案例 · ${unresolved} 项待确认</span></div>
      <div class="review-summary-grid"><article><span>待专家确认</span><strong>${unresolved} 项</strong><small>AI 风险提示，尚未形成结论</small></article><article><span>待供应商补件</span><strong>${currentState.supplement.status === 'requested' ? `${currentState.supplement.closureConditions.length} 项` : '0 项'}</strong><small>${currentState.supplement.status === 'requested' ? '已分配责任人与截止时间' : '问题确认后创建补件任务'}</small></article><article><span>待复验关闭</span><strong>${currentState.supplement.status === 'submitted' ? `${currentState.supplement.closureConditions.filter((item) => item.status !== 'verified').length} 项` : '0 项'}</strong><small>专家确认后才能放行</small></article><article><span>已放行指标</span><strong>${currentState.metricsReleased ? '1 组' : '0 组'}</strong><small>采购端只显示通过核验的数据</small></article></div>
      <div class="review-queue"><aside><div class="review-queue-title"><span>复核工作队列</span><small>风险优先 · 时限排序</small></div>${queue}</aside>${mainCase}</div>
    </section>
  `;
}
