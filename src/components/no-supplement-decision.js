import { escapeHtml } from './expert-anomaly-editor.js';

export function renderNoSupplementDecision(anomaly, { readOnly = false, focused = false } = {}) {
  return `
    <article class="no-supplement-decision">
      <div><strong>${escapeHtml(anomaly.title)}</strong><small>未纳入供应商补件任务；填写处理依据并保存后，作为人工处理结论留痕。</small></div>
      ${readOnly ? '<span class="status status-neutral">只读快照</span>' : `
        <label><span>人工处理依据</span><textarea data-no-supplement-reason rows="2" placeholder="说明为什么无需供应商补件，以及依据来源">${escapeHtml(anomaly.expertNote || '')}</textarea><small class="no-supplement-status" aria-live="polite"></small></label>
        <button type="button" class="button button-secondary" data-action="resolve-without-supplement" data-id="${anomaly.id}"${focused ? ' data-guide-focus="true"' : ''}>记录无需供应商补件</button>
      `}
    </article>
  `;
}
