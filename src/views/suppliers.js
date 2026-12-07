import { demoData } from '../data/demo-data.js';

const views = [
  ['overview', '供应商总览'],
  ['sources', '数据来源'],
  ['verification', '数据核验'],
];

function renderSupplierTable(suppliers, selected, readOnly) {
  if (!suppliers.length) {
    return `<div class="empty-state"><strong>当前筛选下没有供应商</strong><p>可查看全部状态或选择其他核验状态。</p><button class="button button-secondary" data-action="filter-suppliers" data-filter="全部">清除筛选</button></div>`;
  }
  return `
    <div class="data-table supplier-table" role="table" aria-label="供应商碳数据状态">
      <div class="table-row table-head" role="row"><span>供应商 / 材料</span><span>完整度</span><span>风险</span><span>状态</span></div>
      ${suppliers.map((supplier) => `<button class="table-row ${supplier.id === selected.id ? 'selected' : ''}" data-action="${readOnly ? 'start-tour' : 'select-supplier'}" data-id="${supplier.id}" role="row"><span><strong>${supplier.name}</strong><small>${supplier.material} · ${supplier.id === 'supplier-huachen' ? '2026.01—09' : '2026 年度'}</small></span><span>${supplier.completeness}%</span><span>${supplier.risks} 项</span><span>${supplier.status}</span></button>`).join('')}
    </div>
  `;
}

function renderSupplierDrawer(supplier, readOnly) {
  const isScenario = supplier.id === 'supplier-huachen';
  return `
    <aside class="detail-drawer supplier-detail">
      <div class="drawer-head"><span class="status ${supplier.risks ? 'status-warning' : 'status-success'}">${supplier.status}</span><span class="prototype-pill">模拟档案</span></div>
      <h3>${supplier.name}</h3><p>${supplier.material} · ${isScenario ? '重点试点供应商' : '组合观察样本'}</p>
      <dl>
        <div><dt>材料完整度</dt><dd>${supplier.completeness}%</dd></div>
        <div><dt>待处理风险</dt><dd>${supplier.risks} 项</dd></div>
        <div><dt>报告期</dt><dd>${isScenario ? '2026.01—09' : '2026 年度'}</dd></div>
        <div><dt>接入来源</dt><dd>${isScenario ? 'PDF · Excel · API' : '门户材料'}</dd></div>
        <div><dt>最近提交</dt><dd>${isScenario ? '2026-12-04' : '2026-12-02'}</dd></div>
      </dl>
      ${isScenario ? `<div class="drawer-context"><strong>当前批次：HC-2026-09-PCF</strong><small>覆盖工厂：苏州基地 · 高镍正极材料</small><small>联系人：王晨 · 碳数据专员</small></div><button class="button button-primary" data-action="${readOnly ? 'start-tour' : 'open-validation'}">查看字段与证据</button>` : '<p class="drawer-note">该样本展示组合状态；完整材料仅在华辰新材演示批次中可操作。</p>'}
    </aside>
  `;
}

export function renderSuppliers(state = {}, { uiState = {}, readOnly = false } = {}) {
  const activeView = views.some(([id]) => id === uiState.supplierView) ? uiState.supplierView : 'overview';
  const filter = uiState.supplierFilter || '全部';
  const scenarioSupplier = {
    ...demoData.suppliers[0],
    completeness: state.metricsReleased ? 98 : state.supplement?.status === 'submitted' ? 92 : 82,
    risks: state.metricsReleased ? 0 : (state.anomalies?.filter((item) => item.status !== 'closed').length ?? 3),
    status: state.metricsReleased ? '已核验' : state.supplement?.status === 'submitted' ? state.supplement?.closureConditions?.every((item) => item.status === 'verified') ? state.supplement?.calculation?.status === 'completed' ? '待审核放行' : '待执行指标计算' : '待人工复查' : state.supplement?.status === 'requested' || state.anomalies?.length && state.anomalies.every((item) => ['included', 'confirmed', 'closed'].includes(item.status)) ? '待补件' : '待复核',
  };
  const allSuppliers = [scenarioSupplier, ...demoData.suppliers.slice(1)];
  const filteredSuppliers = filter === '全部' ? allSuppliers : allSuppliers.filter((item) => item.status === filter);
  const preferredSupplier = allSuppliers.find((item) => item.id === (uiState.selectedSupplier || 'supplier-huachen'));
  const selected = filteredSuppliers.find((item) => item.id === preferredSupplier?.id) || filteredSuppliers[0] || allSuppliers[0];
  const verified = allSuppliers.filter((item) => item.status === '已核验').length;
  const pending = allSuppliers.filter((item) => ['待复核', '待补件', '待人工复查', '待执行指标计算', '待审核放行', '整改中'].includes(item.status)).length;
  const highRisk = allSuppliers.filter((item) => item.status === '高风险').length;
  const unresolvedAnomalies = state.anomalies?.filter((item) => !['included', 'confirmed', 'closed'].includes(item.status)).length ?? 3;
  const expertsPending = allSuppliers.filter((item) => ['待复核', '高风险', '待人工复查', '待执行指标计算', '待审核放行'].includes(item.status)).length;
  const supplementPending = allSuppliers.filter((item) => ['待补件', '待人工复查', '待执行指标计算', '待审核放行'].includes(item.status)).length;
  const scenarioHasHighRisk = state.metricsReleased ? 0 : Number(state.anomalies?.some((item) => item.severity === '高风险' && item.status !== 'closed') ?? true);
  const sourceRecords = demoData.sourceRecords.map((record) => {
    if (record.supplierId !== 'supplier-huachen') return record;
    if (state.metricsReleased) return { ...record, status: '已核验并放行' };
    if (state.supplement?.status === 'submitted' && record.id !== 'api-source') return { ...record, status: 'AI 自动核验完成 · 待人工复查' };
    if (state.supplement?.status === 'requested' && record.id !== 'api-source') return { ...record, status: '等待供应商补件' };
    return record;
  });
  if (state.supplement?.status === 'submitted' || state.supplement?.status === 'verified') {
    const supplementStatus = state.metricsReleased ? '人工复查与指标计算后放行' : 'AI 自动核验完成 · 待人工复查';
    sourceRecords.push(
      { id: 'transport-supplement', type: 'XLSX', name: '运输活动补充台账.xlsx', supplierId: 'supplier-huachen', supplier: '华辰新材', material: '高镍正极材料', period: '2026.01—09', volume: '27 行', parsed: '活动数据已提取', status: supplementStatus, evidenceId: 'transport-supplement', updated: '12 月 7 日 10:15' },
      { id: 'factor-supplement', type: 'PDF', name: '电力因子备案说明.pdf', supplierId: 'supplier-huachen', supplier: '华辰新材', material: '高镍正极材料', period: '2026.01—09', volume: '6 页', parsed: '因子版本已提取', status: supplementStatus, evidenceId: 'factor-supplement', updated: '12 月 7 日 10:15' },
      { id: 'certificate-supplement', type: 'PDF', name: '绿电凭证-2026-09.pdf', supplierId: 'supplier-huachen', supplier: '华辰新材', material: '高镍正极材料', period: '2026.09', volume: '4 页', parsed: '凭证字段已提取', status: supplementStatus, evidenceId: 'certificate-supplement', updated: '12 月 7 日 10:15' },
    );
  }
  const tabs = `<nav class="supplier-view-tabs" aria-label="供应商数据视角">${views.map(([id, label]) => `<button class="filter-chip ${id === activeView ? 'active' : ''}" data-action="supplier-view" data-view="${id}" aria-current="${id === activeView ? 'page' : 'false'}">${label}</button>`).join('')}</nav>`;

  const overview = `
    <div class="supplier-kpi-grid">
      <article><span>纳入试点供应商</span><strong>${allSuppliers.length} 家</strong><small>覆盖材料与服务类型</small></article>
      <article><span>已完成核验</span><strong>${verified} 家</strong><small>关键指标可进入采购评审</small></article>
      <article><span>待处理</span><strong>${pending} 家</strong><small>待复核、补件或复验</small></article>
      <article><span>高风险待办</span><strong>${highRisk + scenarioHasHighRisk} 家</strong><small>按风险等级优先排队</small></article>
    </div>
    <div class="supplier-overview-grid">
      <article class="supplier-panel"><div class="card-title"><div><span>DATA CHANNELS</span><h3>数据来源覆盖</h3></div><button class="text-button" data-action="supplier-view" data-view="sources">查看来源明细 →</button></div><div class="source-channel-grid">${demoData.sourceChannels.map((source) => `<div class="source-channel-card"><span class="source-type-icon ${source.id}">${source.id === 'api' ? 'API' : source.id === 'excel' ? 'XLS' : source.id === 'pdf' ? 'PDF' : 'WEB'}</span><strong>${source.name}</strong><small>${source.suppliers} 家供应商接入</small><em>${source.detail}</em></div>`).join('')}</div><p class="simulation-note">来源类别存在交叉；材料接入、解析、字段核验和业务放行是不同状态。</p></article>
      <article class="supplier-panel"><div class="card-title"><div><span>VERIFICATION OVERVIEW</span><h3>核验进度分布</h3></div><button class="text-button" data-action="supplier-view" data-view="verification">查看核验队列 →</button></div><div class="verification-breakdown"><div><span class="status status-success">已核验</span><strong>${verified}</strong><small>指标计算并经人工放行</small></div><div><span class="status status-warning">待处理</span><strong>${pending}</strong><small>AI 风险处理、补件、人工复查或计算</small></div><div><span class="status status-danger">高风险</span><strong>${highRisk + scenarioHasHighRisk}</strong><small>需优先处理关键边界与因子</small></div></div><div class="status-progress"><span>华辰新材关键字段核验</span><strong>${state.metricsReleased ? '100%' : state.supplement?.status === 'submitted' ? '92%' : '82%'}</strong><i style="--value:${state.metricsReleased ? '100%' : state.supplement?.status === 'submitted' ? '92%' : '82%'}"></i></div></article>
    </div>
    <div class="supplier-list-heading"><div><span>SUPPLIER PORTFOLIO</span><h3>供应商组合</h3></div><p>选择供应商，查看材料完整度、当前状态和最近批次。</p></div>
    ${filteredSuppliers.length ? `<div class="master-detail">${renderSupplierTable(allSuppliers, selected, readOnly)}${renderSupplierDrawer(selected, readOnly)}</div>` : renderSupplierTable([], selected, readOnly)}
  `;

  const sourceView = `
    <div class="supplier-view-intro"><div><span>DATA SOURCE INVENTORY</span><h2>按来源查看材料与系统数据</h2><p>文件类材料和系统接口统一进入同一批次；每条数据保留供应商、报告期、解析状态与来源定位。</p></div><span class="prototype-pill">${sourceRecords.length} 条样例记录</span></div>
    <div class="source-channel-grid source-channel-grid-large">${demoData.sourceChannels.map((source) => `<article class="source-channel-card"><div><span class="source-type-icon ${source.id}">${source.id === 'api' ? 'API' : source.id === 'excel' ? 'XLS' : source.id === 'pdf' ? 'PDF' : 'WEB'}</span><span class="status status-success">${source.status}</span></div><strong>${source.name}</strong><small>${source.suppliers} 家供应商</small><em>${source.detail}</em></article>`).join('')}</div>
    <div class="source-table-heading"><div><span>INGESTION LEDGER</span><h3>接入批次与解析状态</h3></div><small>状态不同：已同步不等于已核验。</small></div>
    <div class="data-table source-record-table" role="table" aria-label="数据来源接入清单">
      <div class="table-row table-head source-record-row" role="row"><span>来源 / 供应商</span><span>报告期</span><span>数据量 / 解析</span><span>当前状态</span><span>更新时间</span></div>
      ${sourceRecords.map((record) => `<button class="table-row source-record-row" data-action="${readOnly ? 'start-tour' : 'inspect-source'}" data-id="${record.id}" role="row"><span><strong><i class="source-type-label ${record.type.toLowerCase()}">${record.type}</i>${record.name}</strong><small>${record.supplier} · ${record.material}</small></span><span>${record.period}</span><span><strong>${record.volume}</strong><small>${record.parsed}</small></span><span><em class="status ${/待|复核|确认|核验|补件/.test(record.status) ? 'status-warning' : 'status-success'}">${record.status}</em></span><span>${record.updated}</span></button>`).join('')}
    </div>
    <div class="source-boundary-note"><strong>来源治理边界</strong><p>PDF、Excel 和 API 数据完成接入或解析后仍保留原始状态；只有规则校验、专家复核和指标放行完成后，才进入采购参考。</p></div>
  `;

  const filters = ['全部', '待复核', '待补件', '待人工复查', '待执行指标计算', '待审核放行', '已核验', '整改中', '高风险'];
  const verificationView = `
    <div class="supplier-view-intro"><div><span>DATA VERIFICATION STATUS</span><h2>跨供应商核验全景</h2><p>用状态区分 AI 已解析、风险待处理、供应商补件、人工复查和指标计算，避免把“有数据”误读成“数据可信”。</p></div><button class="button button-primary" data-action="${readOnly ? 'start-tour' : 'open-validation'}">进入字段核验</button></div>
    <div class="verification-stage-grid"><article><span>材料已接入</span><strong>10 家</strong><small>文件与接口已登记</small></article><article><span>AI 已解析</span><strong>9 家</strong><small>字段、凭证与报告期已抽取</small></article><article><span>待人工处理</span><strong>${expertsPending} 家</strong><small>风险提示、复查或指标计算</small></article><article><span>补件 / 复查中</span><strong>${supplementPending} 家</strong><small>供应商或人工复查仍有下一步</small></article><article><span>可用于采购</span><strong>${verified} 家</strong><small>已完成指标计算与人工放行</small></article></div>
    <div class="filter-row supplier-status-filters">${filters.map((status) => `<button class="filter-chip ${filter === status ? 'active' : ''}" data-action="filter-suppliers" data-filter="${status}">${status}</button>`).join('')}</div>
    <div class="verification-queue-heading"><div><span>SUPPLIER REVIEW QUEUE</span><h3>供应商核验状态</h3></div><small>${filteredSuppliers.length} 家符合当前筛选</small></div>
    ${filteredSuppliers.length ? `<div class="master-detail">${renderSupplierTable(filteredSuppliers, selected, readOnly)}${renderSupplierDrawer(selected, readOnly)}</div>` : renderSupplierTable([], selected, readOnly)}
    <article class="review-context-strip"><span class="status status-warning">当前重点批次</span><div><strong>华辰新材 · 高镍正极材料</strong><small>${state.metricsReleased ? '补件经 AI 自动核验、人工复查与指标计算后，可信指标已放行' : state.supplement?.status === 'submitted' ? state.supplement?.closureConditions?.every((item) => item.status === 'verified') ? state.supplement?.calculation?.status === 'completed' ? '人工复查完成、指标计算已生成，等待人工审核放行' : '人工复查完成，待执行指标计算' : '供应商已提交 3 项补件，AI 自动核验完成 · 待人工复查' : state.supplement?.status === 'requested' ? '补件范围已整理，等待供应商提交材料' : state.anomalies?.length && state.anomalies.every((item) => ['included', 'confirmed', 'closed'].includes(item.status)) ? '补件范围已整理，等待生成供应商补件任务' : `AI 已解析 28 / 30 个关键字段 · ${unresolvedAnomalies} 项风险提示待处理`}</small></div><button class="button button-secondary" data-action="${readOnly ? 'start-tour' : 'open-validation'}">查看异常与证据</button></article>
  `;

  const content = activeView === 'sources' ? sourceView : activeView === 'verification' ? verificationView : overview;

  return `
    <section class="system-view suppliers-view">
      <div class="view-heading"><div><p class="eyebrow">SUPPLIER DATA</p><h1>供应商数据工作台</h1><p>从供应商组合、材料来源到 AI 核验与人工复查进度，查看完整数据治理状态。</p></div><span class="prototype-pill">模拟数据 · 10 家供应商</span></div>
      ${tabs}
      <div class="supplier-view-content">${content}</div>
    </section>
  `;
}
