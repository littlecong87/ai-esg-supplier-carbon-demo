import { escapeHtml, renderExpertAnomalyEditor } from './expert-anomaly-editor.js';

export function renderAnomalyCard(anomaly, { interactive = true, focused = false } = {}) {
  const confirmed = anomaly.status === 'confirmed' || anomaly.status === 'closed';
  const resolution = anomaly.expertResolution || anomaly.resolution;
  return `
    <article class="anomaly-card ${confirmed ? 'confirmed' : ''}">
      <div class="anomaly-head"><span class="severity ${anomaly.severity === '高风险' ? 'high' : 'medium'}">${anomaly.severity}</span><span>${confirmed ? '已确认' : '待确认'}</span></div>
      <h3>${anomaly.title}</h3>
      <dl>
        <div><dt>命中字段</dt><dd>${anomaly.field}</dd></div>
        <div><dt>证据位置</dt><dd>${anomaly.evidence}</dd></div>
        <div><dt>规则依据</dt><dd>${anomaly.rule}</dd></div>
        <div class="anomaly-recommendation"><dt>建议处理${anomaly.expertResolution ? ' · 专家已编辑' : ''}</dt><dd>${escapeHtml(resolution)}</dd></div>
      </dl>
      ${renderExpertAnomalyEditor(anomaly, { editable: interactive && !confirmed })}
      ${interactive && !confirmed ? `<div class="anomaly-card-action"><small>专家确认问题成立后，系统会按此建议生成补件关闭条件。</small><button class="button button-secondary" data-action="confirm-anomaly" data-id="${anomaly.id}"${focused ? ' data-guide-focus="true"' : ''}>确认问题成立</button></div>` : ''}
    </article>
  `;
}

