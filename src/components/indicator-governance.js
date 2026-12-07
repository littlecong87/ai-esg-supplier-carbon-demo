import { demoData } from '../data/demo-data.js';

export function renderIndicatorGovernance({ readOnly = false, released = false, uiState = {}, selectedIds = [] } = {}) {
  const indicators = demoData.reviewIndicators;
  const activeId = indicators.some((item) => item.id === uiState.activeGovernanceIndicatorId)
    ? uiState.activeGovernanceIndicatorId
    : selectedIds.find((id) => indicators.some((item) => item.id === id)) || indicators[0]?.id;
  const activeIndicator = indicators.find((item) => item.id === activeId) || indicators[0];
  const drawerOpen = Boolean(uiState.indicatorGovernanceOpen);

  const drawer = drawerOpen && activeIndicator ? `
    <dialog class="indicator-governance-dialog" id="indicator-governance-dialog" aria-labelledby="indicator-governance-title" data-action="close-indicator-governance-drawer">
      <div class="indicator-governance-drawer-shell">
        <header class="indicator-governance-drawer-header">
          <div><span>INDICATOR GOVERNANCE</span><h2 id="indicator-governance-title">指标口径与来源</h2><p>查看指标定义、版本记录与数据依据。</p></div>
          <div class="indicator-governance-header-actions"><span class="prototype-pill">${indicators.length} 项</span><button type="button" class="data-dictionary-close" data-action="close-indicator-governance-drawer" aria-label="关闭指标口径与来源">×</button></div>
        </header>
        <div class="indicator-governance-drawer-body">
          <nav class="indicator-governance-list" aria-label="评审指标列表">
            <strong>评审指标</strong>
            ${indicators.map((indicator) => `<button type="button" class="indicator-governance-list-item ${indicator.id === activeId ? 'active' : ''}" data-action="select-governance-indicator" data-id="${indicator.id}" aria-pressed="${indicator.id === activeId}"><span>${indicator.code} · ${indicator.version}</span><strong>${indicator.name}</strong></button>`).join('')}
          </nav>
          <article class="indicator-governance-detail" aria-live="polite">
            <div class="indicator-governance-detail-heading"><div><span>${activeIndicator.code} · ${activeIndicator.version}</span><h3>${activeIndicator.name}</h3></div><span class="status status-success">指标口径已放行</span></div>
            <p class="indicator-governance-definition">${activeIndicator.definition}</p>
            <div class="indicator-governance-metadata">
              <div><span>维护人</span><strong>${activeIndicator.creator}</strong></div>
              <div><span>创建时间</span><strong>${activeIndicator.createdAt}</strong></div>
              <div><span>更新时间</span><strong>${activeIndicator.updatedAt}</strong></div>
              <div><span>供应商数值</span><strong>${released ? '已放行' : '待核验'}</strong></div>
            </div>
            <section class="indicator-governance-basis"><h4>数据来源与依据</h4><p>${activeIndicator.dataBasis}</p><div class="indicator-source-links">${activeIndicator.sources.map((source) => readOnly
              ? `<span class="indicator-source-chip">${source.label}</span>`
              : `<button type="button" class="indicator-source-chip" data-action="open-evidence" data-evidence="${source.evidenceId}">${source.label} ↗</button>`).join('')}</div></section>
          </article>
        </div>
      </div>
    </dialog>
  ` : '';

  return `
    <section class="indicator-governance-access" aria-label="指标治理信息">
      <button type="button" class="indicator-governance-entry" data-action="open-indicator-governance-drawer" aria-haspopup="dialog" aria-expanded="${drawerOpen}">
        <span class="indicator-governance-entry-mark" aria-hidden="true">口径</span>
        <span class="indicator-governance-entry-copy"><strong>指标口径与来源</strong><small>${indicators.length} 项指标 · 定义、版本、维护人和证据依据</small></span>
        <span class="indicator-governance-entry-action">查看台账 <span aria-hidden="true">→</span></span>
      </button>
      ${drawer}
    </section>
  `;
}
