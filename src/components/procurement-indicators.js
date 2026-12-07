import { demoData } from '../data/demo-data.js';

const defaultIndicatorIds = ['carbon-intensity', 'data-completeness', 'evidence-traceability'];

export function renderProcurementIndicators(state = {}, { readOnly = false, governanceEntry = '' } = {}) {
  const selection = state.procurementIndicatorSelection || { mode: 'default', selectedIds: defaultIndicatorIds, librarySelectedIds: [] };
  const locked = readOnly || Boolean(state.procurementCitation?.accepted);
  const isLibraryMode = selection.mode === 'library';
  const selectedIds = isLibraryMode ? selection.selectedIds || [] : defaultIndicatorIds;
  const pickerSelectedIds = isLibraryMode
    ? selectedIds
    : (selection.librarySelectedIds || []).filter((id) => demoData.reviewIndicators.some((indicator) => indicator.id === id));
  const selectedIndicators = demoData.reviewIndicators.filter((indicator) => selectedIds.includes(indicator.id));
  const confirmed = isLibraryMode && Boolean(selection.confirmed);

  const options = demoData.reviewIndicators.map((indicator) => {
    const selected = pickerSelectedIds.includes(indicator.id);
    return `
      <label class="released-indicator-option ${selected ? 'selected' : ''}">
        <input type="checkbox" data-indicator-id="${indicator.id}" ${selected ? 'checked' : ''} ${locked ? 'disabled' : ''}>
        <span class="released-indicator-option-main">
          <strong>${indicator.name}</strong>
          <small>${indicator.code} · ${indicator.version} · ${indicator.creator}</small>
          <em>${indicator.definition}</em>
        </span>
        <span class="status status-success">口径已放行</span>
      </label>
    `;
  }).join('');

  const feedback = isLibraryMode
    ? confirmed
      ? `<span><strong>已确认 ${selectedIds.length} 项评审指标</strong><small>本次评审将使用下方所列指标。</small></span><div class="indicator-selection-feedback-actions"><button class="button button-secondary" data-action="open-procurement-indicator-picker" ${locked ? 'disabled' : ''}>修改所选指标</button></div>`
      : `<span><strong>本次已选 ${selectedIds.length} 项指标</strong><small>${selectedIds.length ? '应用后请在这里确认本次评审指标。' : '请从放行指标库选择指标，再确认本次评审。'}</small></span><div class="indicator-selection-feedback-actions"><button class="button button-secondary" data-action="open-procurement-indicator-picker" ${locked ? 'disabled' : ''}>${selectedIds.length ? '修改选择' : '选择指标'}</button><button class="button button-primary" data-action="confirm-procurement-indicators" ${locked || selectedIds.length === 0 ? 'disabled' : ''}>确认本次评审指标</button></div>`
    : `<span><strong>当前使用默认指标 ${selectedIds.length} 项</strong><small>如需扩展本次评审口径，可从已放行指标库中选择。</small></span><div class="indicator-selection-feedback-actions"><button class="button button-secondary" data-action="open-procurement-indicator-picker" ${locked ? 'disabled' : ''}>从指标库选择</button></div>`;

  const cards = selectedIndicators.map((indicator) => `
    <article class="selected-indicator-card">
      <div class="selected-indicator-card-heading"><div><span>${indicator.code} · ${indicator.version}</span><h4>${indicator.name}</h4></div><span class="status status-success">口径已放行</span></div>
      <strong class="selected-indicator-value">${indicator.demoValue}<small>${indicator.demoUnit}</small></strong>
      <p>${indicator.resultNote}</p>
      <footer>${indicator.definition}</footer>
    </article>
  `).join('');

  return `
    <section class="procurement-indicator-config" aria-labelledby="procurement-indicator-title">
      <div class="procurement-indicator-heading"><div><span>REVIEW INDICATORS</span><h3 id="procurement-indicator-title">采购评审指标</h3><p>使用默认指标，或从已放行指标库中选择本次评审使用项。</p></div><span class="prototype-pill">放行指标库</span></div>
      <div class="indicator-selection-feedback">${feedback}</div>
      <div class="procurement-indicator-modes" aria-label="指标来源">
        <button type="button" class="${!isLibraryMode ? 'active' : ''}" data-action="set-procurement-indicator-mode" data-mode="default" ${locked ? 'disabled' : ''}>默认指标 <small>3 项</small></button>
        <button type="button" class="${isLibraryMode ? 'active' : ''}" data-action="open-procurement-indicator-picker" ${locked ? 'disabled' : ''}>放行指标库 <small>${demoData.reviewIndicators.length} 项</small></button>
        ${governanceEntry}
      </div>
      <div class="selected-indicators-heading"><strong>本次评审指标</strong><span>${selectedIds.length} 项</span></div>
      <div class="selected-indicators-grid">${cards || '<p class="empty-indicator-selection">尚未选择评审指标，请从放行指标库中选择。</p>'}</div>
      ${locked ? '<p class="indicator-selection-lock">评审已留痕，指标选择已锁定。</p>' : ''}
    </section>
    <dialog class="indicator-picker-dialog" id="procurement-indicator-picker" aria-labelledby="procurement-indicator-picker-title">
      <div class="indicator-picker-layout">
        <header class="indicator-picker-header"><div><span>RELEASED INDICATOR LIBRARY</span><h2 id="procurement-indicator-picker-title">选择采购评审指标</h2><p>勾选本次评审需要使用的指标，应用后回到页面确认。</p></div><button type="button" class="data-dictionary-close" data-action="close-procurement-indicator-picker" aria-label="关闭">×</button></header>
        <div class="indicator-picker-list"><div class="released-indicator-library-heading"><strong>已放行的评审指标</strong><span>${demoData.reviewIndicators.length} 项</span></div>${options}</div>
        <footer class="indicator-picker-footer"><span data-picker-feedback>勾选后应用，返回页面后再确认本次评审指标。</span><div><button type="button" class="button button-secondary" data-action="close-procurement-indicator-picker" ${locked ? 'disabled' : ''}>取消</button><button type="button" class="button button-primary" data-action="apply-procurement-indicators" ${locked ? 'disabled' : ''}>应用所选指标</button></div></footer>
      </div>
    </dialog>
  `;
}
