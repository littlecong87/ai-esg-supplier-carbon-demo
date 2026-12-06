import { demoData } from '../data/demo-data.js';

export function renderSuppliers(state = {}, { uiState = {}, readOnly = false } = {}) {
  const filter = uiState.supplierFilter || '全部';
  const scenarioSupplier = {
    ...demoData.suppliers[0],
    completeness: state.metricsReleased ? 98 : 82,
    risks: state.metricsReleased ? 0 : (state.anomalies?.filter((item) => item.status !== 'closed').length ?? 3),
    status: state.metricsReleased ? '已核验' : state.supplement?.status === 'requested' ? '待补件' : '待复核',
  };
  const allSuppliers = [scenarioSupplier, ...demoData.suppliers.slice(1)];
  const suppliers = filter === '全部' ? allSuppliers : allSuppliers.filter((item) => item.status === filter);
  const selected = allSuppliers.find((item) => item.id === (uiState.selectedSupplier || 'supplier-huachen')) || allSuppliers[0];
  return `
    <section class="system-view suppliers-view">
      <div class="view-heading"><div><p class="eyebrow">SUPPLIER DATA</p><h1>供应商数据工作台</h1><p>统一查看材料完整度、核验状态与风险分布。</p></div><span class="status status-warning">${demoData.suppliers.filter((item) => item.risks > 0).length} 家需处理</span></div>
      <div class="filter-row">${['全部', '待复核', '待补件', '已核验', '整改中'].map((status) => `<button class="filter-chip ${filter === status ? 'active' : ''}" data-action="filter-suppliers" data-filter="${status}">${status}</button>`).join('')}</div>
      <div class="master-detail">
        <div class="data-table" role="table" aria-label="供应商碳数据状态"><div class="table-row table-head" role="row"><span>供应商 / 材料</span><span>完整度</span><span>风险</span><span>状态</span></div>${suppliers.map((supplier) => `<button class="table-row ${supplier.id === selected.id ? 'selected' : ''}" data-action="select-supplier" data-id="${supplier.id}" role="row"><span><strong>${supplier.name}</strong><small>${supplier.material}</small></span><span>${supplier.completeness}%</span><span>${supplier.risks}</span><span>${supplier.status}</span></button>`).join('')}</div>
        <aside class="detail-drawer"><span class="status ${selected.risks ? 'status-warning' : 'status-success'}">${selected.status}</span><h3>${selected.name}</h3><p>${selected.material}</p><dl><div><dt>材料完整度</dt><dd>${selected.completeness}%</dd></div><div><dt>待处理风险</dt><dd>${selected.risks} 项</dd></div><div><dt>最近提交</dt><dd>2026-12-04</dd></div></dl>${selected.id === 'supplier-huachen' ? `<button class="button button-primary" data-action="${readOnly ? 'start-tour' : 'open-validation'}">查看 AI 核验详情</button>` : '<p class="drawer-note">该供应商仅提供概览数据。</p>'}</aside>
      </div>
    </section>
  `;
}

