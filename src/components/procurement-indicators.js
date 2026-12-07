import { demoData } from '../data/demo-data.js';

const indicatorDefinitions = [
  { id: 'carbon-intensity', value: (metrics) => `${metrics.carbonIntensity}`, unit: (metrics) => metrics.carbonUnit, source: '正式核算结果 · CALC-HC-2026-09-V1' },
  { id: 'data-completeness', value: (metrics) => `${metrics.completeness}%`, unit: () => '关键字段通过核验 / 应核验字段', source: '最终人工复查汇总 · 对照 ESG-DQ-02' },
  { id: 'evidence-traceability', value: (metrics) => `${metrics.traceability}%`, unit: () => '评审字段可回溯至原始来源', source: 'PDF 页码 · Excel 行号 · API 批次血缘' },
];
const indicatorIds = indicatorDefinitions.map(({ id }) => id);

function getSelection(state = {}) {
  const current = state.procurementIndicatorSelection;
  if (!current || !['default', 'library'].includes(current.mode)) return { mode: 'default', selectedIds: indicatorIds };
  return {
    mode: current.mode,
    selectedIds: current.selectedIds?.filter((id) => indicatorIds.includes(id)) || indicatorIds,
  };
}

export function renderProcurementIndicators(state = {}, { readOnly = false } = {}) {
  const metrics = demoData.verifiedMetrics;
  const selection = getSelection(state);
  const locked = readOnly || Boolean(state.procurementCitation?.accepted);
  const library = demoData.reviewIndicators.filter((item) => indicatorIds.includes(item.id));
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
    return `<article class="selected-indicator-card"><div class="selected-indicator-card-heading"><div><span>${metadata.code} · ${metadata.version}</span><h4>${metadata.name}</h4></div><span class="status status-success">口径已放行</span></div><strong class="selected-indicator-value">${state.metricsReleased ? definition.value(metrics) : '待核算放行'}</strong><small>${state.metricsReleased ? definition.unit(metrics) : '供应商对应值待正式核算与审核放行'}</small><p>${definition.source}</p><footer>维护人：${metadata.creator} · 更新：${metadata.updatedAt}</footer></article>`;
  }).join('');

  return `
    <section class="procurement-indicator-config" aria-label="采购评审指标配置">
      <div class="procurement-indicator-heading"><div><span>REVIEW INDICATORS</span><h3>采购评审指标</h3><p>沿用默认指标，或从已放行指标目录中挑选本次评审使用项。</p></div><span class="prototype-pill">放行指标库 · 演示数据</span></div>
      <div class="procurement-indicator-modes" role="group" aria-label="选择采购评审指标来源"><button type="button" class="${selection.mode === 'default' ? 'active' : ''}" data-action="set-procurement-indicator-mode" data-mode="default" ${locked ? 'disabled' : ''}>默认指标 <small>3 项</small></button><button type="button" class="${selection.mode === 'library' ? 'active' : ''}" data-action="set-procurement-indicator-mode" data-mode="library" ${locked ? 'disabled' : ''}>从放行指标库选择 <small>${selection.selectedIds.length} 项已选</small></button></div>
      ${selection.mode === 'library' ? `<div class="released-indicator-library"><div class="released-indicator-library-heading"><strong>已放行的评审指标</strong><span>当前原型以演示数据模拟线上目录；勾选后加入本次评审，取消勾选即可移除。</span></div>${libraryOptions}</div>` : '<div class="default-indicator-note"><strong>当前使用系统默认的 3 项评审指标</strong><span>切换到“从放行指标库选择”可调整本次使用的指标。</span></div>'}
      <div class="selected-indicators-grid">${selectedCards || '<p class="empty-indicator-selection">尚未选择评审指标，请从放行指标库至少勾选一项。</p>'}</div>
      ${locked && state.procurementCitation?.accepted ? '<p class="indicator-selection-lock">本次评审已留痕，引用的指标集合已锁定；新一轮评审可重新选择。</p>' : ''}
    </section>
  `;
}
