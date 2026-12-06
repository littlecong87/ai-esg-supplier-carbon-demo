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
      ${interactive && canEdit && !closed ? `<div class="anomaly-card-action"><small>${included ? '已在补件清单中；任务生成前仍可修改处理意见和补充字段。' : '可先编辑处理意见和补充字段，再将需要供应商提供的内容加入补件清单。'}</small>${included ? `<button type="button" class="button button-secondary" data-action="edit-anomaly-details" data-id="${anomaly.id}">修改补件信息</button>` : `<button type="button" class="button button-secondary" data-action="add-anomaly-supplement" data-id="${anomaly.id}"${focused ? ' data-guide-focus="true"' : ''}>加入补件清单</button>`}</div>` : ''}
    </article>
  `;
}

