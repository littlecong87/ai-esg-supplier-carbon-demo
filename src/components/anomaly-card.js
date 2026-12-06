import { escapeHtml, renderExpertAnomalyEditor } from './expert-anomaly-editor.js';

export function renderAnomalyCard(anomaly, { interactive = true, canEdit = true, focused = false } = {}) {
  const included = ['included', 'confirmed', 'closed'].includes(anomaly.status);
  const closed = anomaly.status === 'closed';
  const resolution = anomaly.expertResolution || anomaly.resolution;
  return `
    <article class="anomaly-card ${included ? 'confirmed' : ''} ${closed ? 'resolved' : ''}">
      <div class="anomaly-head"><span class="severity ${anomaly.severity === '高风险' ? 'high' : 'medium'}">${anomaly.severity}</span><span>${closed ? '已关闭' : included ? '已加入补件' : '待处理'}</span></div>
      <h3>${anomaly.title}</h3>
      <dl>
        <div><dt>命中字段</dt><dd>${anomaly.field}</dd></div>
        <div><dt>证据位置</dt><dd>${anomaly.evidence}</dd></div>
        <div><dt>规则依据</dt><dd>${anomaly.rule}</dd></div>
        <div class="anomaly-recommendation"><dt>建议处理${anomaly.expertResolution ? ' · 专家已编辑' : ''}</dt><dd>${escapeHtml(resolution)}</dd></div>
      </dl>
      ${renderExpertAnomalyEditor(anomaly, { editable: interactive && canEdit && !closed })}
      ${interactive && canEdit && !closed ? `<div class="anomaly-card-action"><label class="supplement-selection ${included ? 'selected' : ''}"${focused ? ' data-guide-focus="true"' : ''}><input type="checkbox" data-action="set-anomaly-supplement" data-id="${anomaly.id}" aria-label="${included ? '从补件清单移除：' : '加入补件清单：'}${anomaly.title}" ${included ? 'checked' : ''}><span><strong>${included ? '已加入本次补件' : '加入供应商补件'}</strong><small>${included ? '取消勾选可移除此项' : '勾选后列入供应商补件任务'}</small></span></label><button type="button" class="button button-secondary" data-action="edit-anomaly-details" data-id="${anomaly.id}">编辑处理意见与字段</button></div>` : ''}
    </article>
  `;
}

