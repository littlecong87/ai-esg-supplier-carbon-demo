import { demoData } from '../data/demo-data.js';
import { renderEvidencePanel } from '../components/evidence-panel.js';
import { renderAnomalyCard } from '../components/anomaly-card.js';

export function renderAiValidation(state = {}, { readOnly = false, uiState = {} } = {}) {
  const anomalies = state.anomalies?.length ? state.anomalies : demoData.anomalies.map((item) => ({ ...item, status: 'unresolved' }));
  return `
    <section class="system-view validation-view">
      <div class="view-heading"><div><p class="eyebrow">AI VALIDATION</p><h1>AI 核验中心</h1><p>字段结果与原始证据并排呈现，所有高风险项进入人工复核。</p></div><div class="view-badges"><span class="status status-success">28 / 30 字段已提取</span><span class="status status-warning">3 项异常</span></div></div>
      ${renderEvidencePanel({ readOnly, activeEvidence: uiState.activeEvidence || 'transport' })}
      <div class="subsection-heading"><div><span>规则校验结果</span><h2>需要专家确认的异常</h2></div><button class="button button-secondary" data-action="start-tour">在引导中处理</button></div>
      <div class="anomaly-grid compact">${anomalies.map((item) => renderAnomalyCard(item, { interactive: false })).join('')}</div>
    </section>
  `;
}

