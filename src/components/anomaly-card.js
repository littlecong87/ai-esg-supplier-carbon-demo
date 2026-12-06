export function renderAnomalyCard(anomaly, { interactive = true, focused = false } = {}) {
  const confirmed = anomaly.status === 'confirmed' || anomaly.status === 'closed';
  return `
    <article class="anomaly-card ${confirmed ? 'confirmed' : ''}">
      <div class="anomaly-head"><span class="severity ${anomaly.severity === '高风险' ? 'high' : 'medium'}">${anomaly.severity}</span><span>${confirmed ? '已确认' : '待确认'}</span></div>
      <h3>${anomaly.title}</h3>
      <dl>
        <div><dt>命中字段</dt><dd>${anomaly.field}</dd></div>
        <div><dt>证据位置</dt><dd>${anomaly.evidence}</dd></div>
        <div><dt>规则依据</dt><dd>${anomaly.rule}</dd></div>
      </dl>
      ${interactive && !confirmed ? `<button class="button button-secondary" data-action="confirm-anomaly" data-id="${anomaly.id}"${focused ? ' data-guide-focus="true"' : ''}>确认问题</button>` : ''}
    </article>
  `;
}

