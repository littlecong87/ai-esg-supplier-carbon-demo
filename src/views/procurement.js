import { demoData } from '../data/demo-data.js';
import { renderIndicatorGovernance } from '../components/indicator-governance.js';
import { renderProcurementIndicators } from '../components/procurement-indicators.js';

export function renderProcurement(state = {}, { readOnly = false, uiState = {} } = {}) {
  const metrics = demoData.verifiedMetrics;
  const accepted = state.procurementCitation?.accepted;
  const released = Boolean(state.metricsReleased);
  const progress = state.supplement?.status === 'submitted' ? '92%' : '82%';
  const currentAnomalies = state.anomalies?.length ? state.anomalies : demoData.anomalies.map((item) => ({ ...item, status: 'unresolved' }));
  const selectedSupplementCount = currentAnomalies.filter((item) => ['included', 'confirmed', 'closed'].includes(item.status)).length;
  const selectedIndicatorCount = state.procurementIndicatorSelection?.selectedIds?.length ?? 3;
  const indicatorSelectionConfirmed = state.procurementIndicatorSelection?.mode !== 'library' || Boolean(state.procurementIndicatorSelection?.confirmed);
  const citedIndicatorNames = demoData.reviewIndicators.filter((item) => state.procurementCitation?.indicatorIds?.includes(item.id)).map((item) => item.name).join('、');
  const citedIndicatorMode = state.procurementCitation?.indicatorMode === 'library' ? '放行指标库' : '默认指标';
  const reviewCaseBySupplier = {
    'supplier-anheng': 'supplier-anheng',
    'supplier-jingyuan': 'supplier-jingyuan',
    'supplier-yuantuo': 'supplier-yuantuo',
  };
  const renderRowAction = (item) => {
    if (readOnly) return '<button class="button button-secondary" disabled>只读</button>';
    if (item.id === 'supplier-huachen') {
      if (released) return '<button class="button button-secondary" data-action="open-review-case" data-case-id="supplier-huachen">查看核验记录</button>';
      if (state.supplement?.status === 'submitted') return '<button class="button button-primary" data-action="open-review-case" data-case-id="supplier-huachen">查看 AI 核验与人工复查</button>';
      if (state.supplement?.status === 'requested') return '<button class="button button-primary" data-action="complete-supplement">模拟供应商提交补件</button>';
      if (selectedSupplementCount) return `<button class="button button-primary" data-action="request-supplement">生成供应商补件任务（${selectedSupplementCount} 项）</button>`;
      return '<button class="button button-primary" data-action="open-review-case" data-case-id="supplier-huachen">整理补件范围</button>';
    }
    if (item.trusted) return '<button class="button button-secondary" data-action="open-supplier-view" data-view="sources">查看来源</button>';
    const caseId = reviewCaseBySupplier[item.id];
    const label = item.carbonStatus === '待补件' ? '查看补件要求' : item.carbonStatus === '高风险待处理' ? '处理高风险' : '进入复核';
    return `<button class="button button-secondary" data-action="open-review-case" data-case-id="${caseId || 'supplier-huachen'}">${label}</button>`;
  };
  const benchmarks = demoData.procurementBenchmarks.map((item) => item.id !== 'supplier-huachen'
    ? item
    : released
      ? { ...item, dataQuality: `${metrics.completeness}%`, carbonStatus: '可信指标已放行', trusted: true }
      : { ...item, dataQuality: progress, carbonStatus: '待人工审核放行', trusted: false });
  const table = benchmarks.map((item) => {
    const carbon = item.trusted ? `${item.carbonIntensity} tCO₂e / 吨` : '待核验';
    const rowStatus = item.trusted ? 'status-success' : item.carbonStatus === '高风险待处理' ? 'status-danger' : 'status-warning';
    return `<div class="procurement-row" role="row"><span><strong>${item.name}</strong><small>${item.material}</small></span><span><strong>${carbon}</strong><small>${item.trusted ? '可信指标' : '不进入碳绩效排序'}</small></span><span><strong>${item.dataQuality}</strong><small>数据完整度</small></span><span><strong>${item.quality}</strong><small>质量评价</small></span><span><strong>${item.delivery}</strong><small>交付达成</small></span><span><em class="status ${rowStatus}">${item.carbonStatus}</em></span><span class="procurement-row-action">${renderRowAction(item)}</span></div>`;
  }).join('');
  return `
    <section class="system-view procurement-view">
      <div class="view-heading"><div><p class="eyebrow">GREEN PROCUREMENT</p><h1>绿色采购评审</h1><p>把经过指标计算、人工审核的碳数据与质量、交付和商业条件并列呈现，支持业务负责人综合决策。</p></div><span class="status ${released ? 'status-success' : 'status-warning'}">${released ? '华辰新材指标已放行' : '华辰新材待执行指标计算审核'}</span></div>
      <div class="procurement-context-card"><div><span>当前评审对象</span><h2>华辰新材 · 高镍正极材料</h2><p>评审周期：2026 年度供应商评审 · 对应碳数据批次 HC-2026-09-PCF</p></div><div class="context-meta"><span>主数据来源 <strong>SRM</strong></span><span>碳数据状态 <strong>${released ? '指标计算审核已放行' : '待执行指标计算与人工审核'}</strong></span><span>评审记录 <strong>${accepted ? '已留痕' : '待引用'}</strong></span></div></div>
      <div class="comparison-card procurement-scorecard"><div class="supplier-summary"><span>核验后可使用的碳指标</span><h2>${released ? `${metrics.carbonIntensity} tCO₂e` : '—'}</h2><p>${released ? `${metrics.carbonUnit} · ${metrics.baselineLabel}` : '完成补件、AI 自动核验、人工复查、指标计算与审核放行后显示'}</p><span class="status ${released ? 'status-success' : 'status-warning'}">${released ? '来源与边界可追溯' : '可信数据尚未形成'}</span></div><div class="comparison-metrics"><article><span>同口径趋势</span><strong>${released ? '−9.9%' : '—'}</strong><small>与历史基线对比</small></article></div></div>
      ${renderProcurementIndicators(state, { readOnly, governanceEntry: renderIndicatorGovernance({ readOnly, released, uiState, selectedIds: state.procurementIndicatorSelection?.selectedIds || [] }) })}
      <section class="procurement-comparison-panel"><div class="subsection-heading"><div><span>SUPPLIER COMPARISON</span><h2>供应商综合评审视图</h2></div><span class="prototype-pill">组合数据为模拟样例</span></div><div class="procurement-table" role="table" aria-label="供应商采购评审对比"><div class="procurement-row procurement-head" role="row"><span>供应商 / 材料</span><span>碳绩效</span><span>数据质量</span><span>产品质量</span><span>交付达成</span><span>核验状态</span><span>操作</span></div>${table}</div><p class="simulation-note">只有已核验的碳指标可参与碳绩效比较；“待核验”不等于碳表现差。华辰新材支持完整的处理、补件和复验操作；其他供应商提供状态对应的复核入口。</p></section>
      ${accepted ? `<p class="procurement-citation-audit">本次引用：${citedIndicatorMode} · ${citedIndicatorNames || '默认指标集'}</p>` : ''}
      <div class="procurement-grid">
        <article class="decision-card procurement-decision"><div class="card-title"><div><span>DECISION SUPPORT</span><h3>综合评审建议与业务边界</h3></div><span class="status status-warning">权重待业务确认</span></div><div class="decision-factor-list"><div><span>碳数据可信度</span><strong>先确认数据可用性，再纳入评分</strong><small>口径、证据、复核结论决定可比性</small></div><div><span>质量与交付</span><strong>与既有供应商评价体系并列查看</strong><small>质量、交期与稳定供应由业务负责人判断</small></div><div><span>成本与商业条款</span><strong>沿用采购系统既有数据</strong><small>本 Demo 未模拟真实价格与合同数据</small></div></div><div class="boundary-box"><strong>决策权边界</strong><p>AI 不替代正式碳指标计算或人工审核，也不自动作出采购结论。碳指标权重、准入门槛、商业条款和最终供应商选择均由采购负责人决定。</p></div></article>
        <article class="citation-card procurement-citation ${accepted ? 'accepted' : ''}"><div class="card-title"><div><span>ADOPTION EVIDENCE</span><h3>采购采纳留痕</h3></div><span class="status ${accepted ? 'status-success' : 'status-warning'}">${accepted ? '已记录' : '待引用'}</span></div><h2>${accepted ? '本次评审已引用可信指标' : '记录评审是否采用碳数据'}</h2><p>${accepted ? `${state.procurementCitation.reviewer} · ${state.procurementCitation.citedAt}` : released ? '显式记录引用人和时间，形成可统计的采购采纳证据。' : '指标经人工审核放行后才能引用；放行前不向采购输出碳绩效结论。'}</p><div class="citation-detail-grid"><div><small>引用指标</small><strong>${released ? `${selectedIndicatorCount} 项评审指标` : '暂不可用'}</strong></div><div><small>业务评审人</small><strong>${accepted ? state.procurementCitation.reviewer : '待记录'}</strong></div></div><button class="button button-primary" data-action="cite-in-review" ${readOnly || !released || accepted || selectedIndicatorCount === 0 || !indicatorSelectionConfirmed ? 'disabled' : ''}>${readOnly ? '只读快照' : accepted ? '采纳记录已完成' : selectedIndicatorCount === 0 ? '请先选择评审指标' : !indicatorSelectionConfirmed ? '请先确认评审指标' : released ? '引用本次核验结果' : '等待人工审核放行'}</button><a class="text-button" href="#/system/remediation">查看整改与价值追踪 →</a></article>
      </div>
    </section>
  `;
}
