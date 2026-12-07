import { demoData } from '../data/demo-data.js';

const defaultIndicatorIds = ['carbon-intensity', 'data-completeness', 'evidence-traceability'];
const calculatedValues = {
  'carbon-intensity': (metrics) => `${metrics.carbonIntensity}`,
  'data-completeness': (metrics) => `${metrics.completeness}%`,
  'evidence-traceability': (metrics) => `${metrics.traceability}%`,
};
const indicatorDefinitions = demoData.reviewIndicators.map((indicator) => ({
  ...indicator,
  value: calculatedValues[indicator.id] || (() => indicator.demoValue || '—'),
  unit: indicator.id === 'carbon-intensity'
    ? (metrics) => metrics.carbonUnit
    : () => indicator.demoUnit || '',
  source: indicator.resultNote || indicator.dataBasis,
}));
const indicatorIds = indicatorDefinitions.map(({ id }) => id);

function getSelection(state = {}) {
  const current = state.procurementIndicatorSelection;
  if (!current || !['default', 'library'].includes(current.mode)) return { mode: 'default', selectedIds: defaultIndicatorIds };
  return {
    mode: current.mode,
    selectedIds: current.selectedIds?.filter((id) => indicatorIds.includes(id)) || defaultIndicatorIds,
    confirmed: Boolean(current.confirmed),
  };
}

export function renderProcurementIndicators(state = {}, { readOnly = false } = {}) {
  const metrics = demoData.verifiedMetrics;
  const selection = getSelection(state);
  const locked = readOnly || Boolean(state.procurementCitation?.accepted);
  const library = demoData.reviewIndicators;
  const selected = indicatorDefinitions.filter((item) => selection.selectedIds.includes(item.id));
  const libraryOptions = library.map((indicator) => `
    <label class="released-indicator-option ${selection.selectedIds.includes(indicator.id) ? 'selected' : ''}">
      <input type="checkbox" data-action="toggle-procurement-indicator" data-id="${indicator.id}" ${selection.selectedIds.includes(indicator.id) ? 'checked' : ''} ${locked ? 'disabled' : ''}>
      <span class="released-indicator-option-main"><strong>${indicator.name}</strong><small>${indicator.code} · ${indicator.version} · ${indicator.creator}</small><em>${indicator.dataBasis}</em></span>
      <span class="status status-success">口径已放行</span>
    </label>
  `).join('');
  const selectedCards = selected.map((definition) => {
    const metadata = library.find((item) => item.id === definition.id);
    return `<article class="selected-indicator-card"><div class="selected-indicator-card-heading"><div><span>${metadata.code} · ${metadata.version}</span><h4>${metadata.name}</h4></div><span class="status status-success">口径已放行</span></div><strong class="selected-indicator-value">${state.metricsReleased ? definition.value(metrics) : '—'}</strong><small>${state.metricsReleased ? definition.unit(metrics) : '完成指标计算后显示'}</small><p>${definition.source}</p><footer>维护人：${metadata.creator} · 更新：${metadata.updatedAt}</footer></article>`;
  }).join('');
  const confirmationControl = selection.mode === 'library'
    ? selection.confirmed
      ? `<div class="indicator-selection-feedback" role="status"><span><strong>已确认 ${selection.selectedIds.length} 项指标</strong><small>已加入本次采购评审，可在下方查看。</small></span><button type="button" class="button button-secondary" data-action="edit-procurement-indicators" ${locked ? 'disabled' : ''}>修改所选指标</button></div>`
      : `<div class="indicator-selection-confirm"><span><strong>本次已选 ${selection.selectedIds.length} 项</strong><small>${selection.selectedIds.length ? '确认后将在主页面保留本次选择。' : '请至少勾选一项，再确认本次评审指标。'}</small></span><button type="button" class="button button-primary" data-action="confirm-procurement-indicators" ${locked || !selection.selectedIds.length ? 'disabled' : ''}>确认本次评审指标</button></div>`
    : '';
  const libraryContent = selection.mode === 'library'
    ? `${selection.confirmed ? '' : `<div class="released-indicator-library"><div class="released-indicator-library-heading"><strong>已放行的评审指标</strong><span>勾选后加入本次评审，取消勾选即可移除。新增指标的样例值为 Demo 模拟值。</span></div>${libraryOptions}</div>`}${confirmationControl}`
    : `<div class="default-indicator-note"><strong>当前使用系统默认的 ${defaultIndicatorIds.length} 项评审指标</strong><span>切换到“从放行指标库选择”可添加环境表现、供应商审核、尽责管理及整改相关指标。</span></div>`;

  return `
    <section class="procurement-indicator-config" aria-label="采购评审指标配置">
      <div class="procurement-indicator-heading"><div><span>REVIEW INDICATORS</span><h3>采购评审指标</h3><p>默认指标可直接使用，也可按本次评审范围选择已放行指标。</p></div><span class="prototype-pill">指标口径参考宁德时代 2024 ESG 报告</span></div>
      <div class="procurement-indicator-modes" role="group" aria-label="选择采购评审指标来源"><button type="button" class="${selection.mode === 'default' ? 'active' : ''}" data-action="set-procurement-indicator-mode" data-mode="default" ${locked ? 'disabled' : ''}>默认指标 <small>${defaultIndicatorIds.length} 项</small></button><button type="button" class="${selection.mode === 'library' ? 'active' : ''}" data-action="set-procurement-indicator-mode" data-mode="library" ${locked ? 'disabled' : ''}>从放行指标库选择 <small>${selection.selectedIds.length} 项已选</small></button></div>
      ${libraryContent}
      <div class="selected-indicators-grid">${selectedCards || '<p class="empty-indicator-selection">尚未选择评审指标，请从放行指标库至少勾选一项。</p>'}</div>
      ${locked && state.procurementCitation?.accepted ? '<p class="indicator-selection-lock">本次评审已留痕，引用的指标集合已锁定；新一轮评审可重新选择。</p>' : ''}
    </section>
  `;
}
