import { demoData } from '../data/demo-data.js';
import { renderEvidencePanel } from '../components/evidence-panel.js';
import { renderAnomalyCard } from '../components/anomaly-card.js';

export function renderAiValidation(state = {}, { readOnly = false, uiState = {} } = {}) {
  const anomalies = state.anomalies?.length ? state.anomalies : demoData.anomalies.map((item) => ({ ...item, status: 'unresolved' }));
  const openCount = anomalies.filter((item) => !['included', 'closed', 'confirmed'].includes(item.status)).length;
  const includedCount = anomalies.filter((item) => ['included', 'closed', 'confirmed'].includes(item.status)).length;
  const allIncluded = anomalies.length > 0 && anomalies.every((item) => ['included', 'closed', 'confirmed'].includes(item.status));
  const stageLabel = state.metricsReleased ? '核算审核与指标放行完成' : state.supplement?.status === 'submitted' ? state.supplement?.closureConditions?.every((item) => item.status === 'verified') ? state.supplement?.calculation?.status === 'completed' ? '正式核算完成 · 待人工放行' : '待执行正式核算' : 'AI 自动核验完成 · 待人工复查' : state.supplement?.status === 'requested' ? '等待供应商补件' : allIncluded ? '补件范围已整理 · 待生成任务' : 'AI 风险提示待处理';
  return `
    <section class="system-view validation-view">
      <div class="view-heading"><div><p class="eyebrow">AI VALIDATION</p><h1>AI 核验中心</h1><p>跨 PDF、Excel 与系统接口抽取字段，回到原始证据定位，并展示规则命中与人工处理状态。</p></div><div class="view-badges"><span class="status status-success">28 / 30 字段已提取</span><span class="status ${openCount ? 'status-warning' : 'status-success'}">${stageLabel}</span></div></div>
      <div class="validation-summary-grid"><article><span>数据来源</span><strong>4 类</strong><small>PDF · Excel · API · 供应商门户</small></article><article><span>关键字段</span><strong>28 / 30</strong><small>报告、能耗台账与系统记录</small></article><article><span>规则检查</span><strong>27 条</strong><small>边界、期间、单位与版本</small></article><article><span>AI 风险提示</span><strong>${openCount} 项</strong><small>${includedCount} 项已加入补件清单</small></article></div>
      <div class="validation-section-heading"><div><span>FIELD-LEVEL TRACEABILITY</span><h2>字段结果与原始证据</h2></div><span class="prototype-pill">可追溯至来源记录</span></div>
      ${renderEvidencePanel({ readOnly, activeEvidence: uiState.activeEvidence || 'transport', activeFieldId: uiState.activeDataFieldId, activeCategory: uiState.fieldCategory || 'all', dictionaryFieldId: uiState.dictionaryFieldId, fieldOverrides: uiState.fieldOverrides, editingFieldId: uiState.editingFieldId, fieldParseStatus: uiState.fieldParseStatus })}
      <section class="validation-rules-panel"><div class="subsection-heading"><div><span>RULE ENGINE · REVIEW REQUIRED</span><h2>规则命中与问题清单</h2></div><button class="button button-secondary" data-action="${readOnly ? 'start-tour' : 'open-expert-review'}">在专家复核台逐项处理</button></div>
        <div class="rule-summary-strip"><span>检查范围：核算边界 / 排放因子 / 凭证期间</span><span>高风险 ${anomalies.filter((item) => item.severity === '高风险' && item.status === 'unresolved').length} 项</span><span>中风险 ${anomalies.filter((item) => item.severity !== '高风险' && item.status === 'unresolved').length} 项</span></div>
        <div class="anomaly-grid compact">${anomalies.map((item) => renderAnomalyCard(item, { interactive: false })).join('')}</div>
      </section>
      <div class="validation-footer-note"><strong>AI 与人的职责边界</strong><p>AI 负责材料归集、字段提取、完整性与一致性预核验；专家对照证据判断是否需要补件、如何处理及核算口径是否适用。正式核算结果仍需人工审核放行。解析成功不代表数据可信。</p></div>
    </section>
  `;
}
