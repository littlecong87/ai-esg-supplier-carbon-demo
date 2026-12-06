import { demoData } from '../data/demo-data.js';
import { renderEvidencePanel } from '../components/evidence-panel.js';
import { renderAnomalyCard } from '../components/anomaly-card.js';

export function renderAiValidation(state = {}, { readOnly = false, uiState = {} } = {}) {
  const anomalies = state.anomalies?.length ? state.anomalies : demoData.anomalies.map((item) => ({ ...item, status: 'unresolved' }));
  const openCount = anomalies.filter((item) => !['closed', 'confirmed'].includes(item.status)).length;
  const confirmedCount = anomalies.filter((item) => ['confirmed', 'closed'].includes(item.status)).length;
  const allConfirmed = anomalies.length > 0 && anomalies.every((item) => ['confirmed', 'closed'].includes(item.status));
  const stageLabel = state.metricsReleased ? '专家复核完成' : state.supplement?.status === 'submitted' ? '补件待复验' : state.supplement?.status === 'requested' ? '等待供应商补件' : allConfirmed ? '问题已确认 · 待补件' : '待专家确认';
  return `
    <section class="system-view validation-view">
      <div class="view-heading"><div><p class="eyebrow">AI VALIDATION</p><h1>AI 核验中心</h1><p>跨 PDF、Excel 与系统接口抽取字段，回到原始证据定位，并展示规则命中与人工处理状态。</p></div><div class="view-badges"><span class="status status-success">28 / 30 字段已提取</span><span class="status ${openCount ? 'status-warning' : 'status-success'}">${stageLabel}</span></div></div>
      <div class="validation-summary-grid"><article><span>数据来源</span><strong>4 类</strong><small>PDF · Excel · API · 供应商门户</small></article><article><span>关键字段</span><strong>28 / 30</strong><small>报告、能耗台账与系统记录</small></article><article><span>规则检查</span><strong>27 条</strong><small>边界、期间、单位与版本</small></article><article><span>待处理问题</span><strong>${openCount} 项</strong><small>${confirmedCount} 项已确认，进入后续处理</small></article></div>
      <div class="validation-section-heading"><div><span>FIELD-LEVEL TRACEABILITY</span><h2>字段结果与原始证据</h2></div><span class="prototype-pill">可追溯至来源记录</span></div>
      ${renderEvidencePanel({ readOnly, activeEvidence: uiState.activeEvidence || 'transport', activeFieldId: uiState.activeDataFieldId, activeCategory: uiState.fieldCategory || 'all', dictionaryFieldId: uiState.dictionaryFieldId })}
      <section class="validation-rules-panel"><div class="subsection-heading"><div><span>RULE ENGINE · REVIEW REQUIRED</span><h2>规则命中与问题清单</h2></div><button class="button button-secondary" data-action="${readOnly ? 'start-tour' : 'open-expert-review'}">在专家复核台逐项处理</button></div>
        <div class="rule-summary-strip"><span>检查范围：核算边界 / 排放因子 / 凭证期间</span><span>高风险 ${anomalies.filter((item) => item.severity === '高风险' && item.status === 'unresolved').length} 项</span><span>中风险 ${anomalies.filter((item) => item.severity !== '高风险' && item.status === 'unresolved').length} 项</span></div>
        <div class="anomaly-grid compact">${anomalies.map((item) => renderAnomalyCard(item, { interactive: false })).join('')}</div>
      </section>
      <div class="validation-footer-note"><strong>AI 与人的职责边界</strong><p>AI 负责材料归集、字段提取和风险提示；规则引擎负责一致性检查；专家负责确认问题、补件要求和指标放行。解析成功不代表核验通过。</p></div>
    </section>
  `;
}
