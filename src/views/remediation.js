import { demoData } from '../data/demo-data.js';
import { escapeHtml, renderSupplementFields } from '../components/expert-anomaly-editor.js';
import { getSupplierRemediationTracking, renderSupplierTrackingDetail, renderSupplierTrackingOverview } from '../components/supplier-remediation-tracking.js';

function renderTrackingDrawer(row, content) {
  if (!row || !content) return '';
  const period = row.id === 'supplier-huachen' ? '2026 年 1—9 月' : '2026 年度';
  return `
    <div class="remediation-drawer-layer">
      <button type="button" class="remediation-drawer-backdrop" data-action="close-remediation-drawer" aria-label="关闭供应商追踪详情"></button>
      <aside class="remediation-tracking-drawer" id="remediation-tracking-drawer" role="dialog" aria-modal="true" aria-labelledby="remediation-tracking-title" tabindex="-1">
        <header class="remediation-drawer-header">
          <div><span>SUPPLIER TRACKING DETAIL</span><h2 id="remediation-tracking-title">${escapeHtml(row.name)} · ${escapeHtml(row.material)}</h2><p>报告期：${period} · 最近更新：${escapeHtml(row.updated)}</p></div>
          <div class="remediation-drawer-header-actions"><b class="tracking-status tracking-status-${row.category}">${escapeHtml(row.status)}</b><button type="button" class="remediation-drawer-close" data-action="close-remediation-drawer" aria-label="关闭追踪详情">×</button></div>
        </header>
        <div class="remediation-drawer-content">${content}</div>
      </aside>
    </div>
  `;
}

export function renderRemediation(state = {}, { readOnly = false, uiState = {} } = {}) {
  const status = state.supplement?.status || 'not-requested';
  const requested = status !== 'not-requested';
  const submitted = ['submitted', 'verified'].includes(status);
  const released = Boolean(state.metricsReleased);
  const conditions = state.supplement?.closureConditions?.length
    ? state.supplement.closureConditions
    : demoData.anomalies.map((item) => ({ id: item.id, title: item.resolution, status: 'pending' }));
  const history = state.reviewHistory || [];
  const issues = state.anomalies || demoData.anomalies.map((item) => ({ ...item, status: 'unresolved' }));
  const supplementScopeReady = issues.length > 0 && issues.every((item) => ['included', 'confirmed', 'closed'].includes(item.status));
  const allClosuresVerified = conditions.length > 0 && conditions.every((item) => item.status === 'verified');
  const expertRecheckDone = status === 'verified' || allClosuresVerified;
  const auditTitles = {
    'added-to-supplement': '加入供应商补件清单',
    'removed-from-supplement': '从供应商补件清单移除',
    'expert-details-updated': '更新专家意见与补充字段',
    'supplement-requested': '发起供应商补件',
    'supplement-submitted': '供应商提交补充材料',
    'ai-precheck-completed': 'AI 自动核验完成',
    'supplement-verified': '人工复查通过关闭条件',
    'formal-calculation-run': '完成指标计算',
    'metrics-released': '可信指标放行',
    'procurement-cited': '采购评审引用结果',
  };
  const action = readOnly
    ? '<button class="button button-secondary" disabled>只读快照</button>'
    : status === 'requested'
      ? '<button class="button button-primary" data-action="complete-supplement">模拟供应商提交补充材料</button>'
      : status === 'submitted'
        ? '<a class="button button-primary" href="#/system/expert-review">查看 AI 核验并人工复查</a>'
        : released
          ? '<a class="button button-primary" href="#/system/procurement">查看采购采纳记录</a>'
          : '<a class="button button-primary" href="#/system/expert-review">整理补件范围与处理意见</a>';
  const timeline = [
    { title: 'AI 风险提示与补件整理', detail: '查看依据、编辑处理意见并选择需要供应商补充的事项', date: supplementScopeReady ? '2026-12-06 · 已完成' : '待处理', done: supplementScopeReady || requested, current: !supplementScopeReady && !requested },
    { title: '供应商补件', detail: '按逐项关闭条件补充运输、排放因子与绿电凭证', date: requested ? state.supplement.deadline || '2026-12-12 截止' : '补件任务生成后', done: submitted, current: requested && !submitted },
    { title: 'AI 自动核验与人工复查', detail: 'AI 检查材料完整性与字段关联；人工复查边界、版本和适用性', date: expertRecheckDone ? '2026-12-08 · 已完成' : submitted ? 'AI 预核验完成 · 待人工复查' : '供应商提交后启动', done: expertRecheckDone, current: submitted && !expertRecheckDone },
    { title: '指标计算与结果审核', detail: '记录公式、功能单位、计算边界、因子版本和数据来源', date: state.supplement?.calculation?.status === 'completed' ? state.supplement.calculation.results?.calculatedAt : '人工复查通过后', done: state.supplement?.calculation?.status === 'completed', current: expertRecheckDone && state.supplement?.calculation?.status !== 'completed' },
    { title: '指标放行与采购引用', detail: '人工审核通过后进入采购评审并记录采纳情况', date: released ? state.procurementCitation?.accepted ? state.procurementCitation.citedAt : '已放行 · 待采购引用' : '指标计算审核放行后', done: Boolean(state.procurementCitation?.accepted), current: released && !state.procurementCitation?.accepted },
  ];
  const verifiedCount = conditions.filter((item) => item.status === 'verified').length;
  const audit = history.length
    ? history.slice(-5).reverse().map((item) => `<li><span>${item.reviewedAt || '2026-12-06 15:20'}</span><div><strong>${item.reviewer}：${auditTitles[item.action] || '更新复核决定'}</strong><small>${item.anomalyId} · 处理结论已留痕</small></div></li>`).join('')
    : '<li><span>等待记录</span><div><strong>整改任务尚未启动</strong><small>补件任务生成后关联处理人、供应商责任人与补件截止时间。</small></div></li>';
  const trackingRows = getSupplierRemediationTracking({ ...state, anomalies: issues });
  const selectedSupplier = trackingRows.find((item) => item.id === (uiState.selectedRemediationSupplier || 'supplier-huachen')) || trackingRows[0];
  const scenarioDetail = `
    <div class="remediation-overview-grid"><article><span>整改批次</span><strong>HC-2026-09-PCF</strong><small>华辰新材 · 高镍正极材料</small></article><article><span>当前责任方</span><strong>${status === 'not-requested' ? '补件任务生成后分配' : state.supplement.owner || '华辰新材 · 王晨'}</strong><small>碳管理团队：李敏</small></article><article><span>关闭条件</span><strong>${verifiedCount} / ${conditions.length} 项通过</strong><small>AI 预核验后仍需人工复查</small></article><article><span>采购应用</span><strong>${state.procurementCitation?.accepted ? '已采纳引用' : released ? '待采购引用' : '尚未放行'}</strong><small>不把补件修正直接算作减排</small></article></div>
    <div class="remediation-grid">
      <article class="timeline-card remediation-timeline-card"><div class="card-title"><div><span>REMEDIATION TASK</span><h3>AI 核验、人工复查与价值追踪</h3></div><span class="prototype-pill">模拟任务记录</span></div><div class="remediation-task-meta"><div><span>整改责任人</span><strong>${status === 'not-requested' ? '补件任务生成后分配' : state.supplement.owner || '华辰新材 · 王晨'}</strong></div><div><span>整改截止</span><strong>${requested ? state.supplement.deadline || '2026-12-12' : '待生成任务'}</strong></div><div><span>提交方式</span><strong>供应商门户 / 文件上传 / API</strong></div></div><ol class="task-timeline remediation-timeline">${timeline.map((item) => `<li class="${item.done ? 'done' : item.current ? 'current' : ''}"><span>${item.title}</span><strong>${item.detail}</strong><small>${item.date}</small></li>`).join('')}</ol>${action}</article>
      <article class="impact-card remediation-impact-card"><span>同口径碳绩效与业务价值</span><span class="prototype-pill">数值为演示模拟</span><h3>${released ? `${demoData.verifiedMetrics.historicalBaseline} → ${demoData.verifiedMetrics.carbonIntensity}` : '等待可信数据放行'}</h3><p>${demoData.verifiedMetrics.carbonUnit}</p><strong>${released ? '−9.9%' : '—'}</strong><small>${demoData.verifiedMetrics.baselineLabel}</small><div class="value-evidence-list"><div><span>核验工时</span><strong>${released ? '−54%' : '基线待采集'}</strong></div><div><span>采购采纳</span><strong>${state.procurementCitation?.accepted ? '已留痕' : '待业务引用'}</strong></div><div><span>整改关闭</span><strong>${released ? '100%' : `${verifiedCount} / ${conditions.length}`}</strong></div></div><div class="boundary-box"><strong>口径说明</strong><p>补件用于修正数据质量；绩效对比须采用相同产品、边界、功能单位和因子版本，避免把口径变化包装成减排。</p></div></article>
    </div>
    <div class="remediation-detail-grid"><article class="closure-worklist"><div class="card-title"><div><span>CLOSURE CONDITIONS</span><h3>整改关闭条件</h3></div><span>${verifiedCount} / ${conditions.length} 已通过</span></div>${conditions.map((item) => `<div class="closure-item ${item.status}"><div><span>${item.status === 'verified' ? '人工复查通过' : submitted ? 'AI 自动核验完成 · 待人工复查' : requested ? '等待供应商补件' : '补件范围整理后生成'}</span><strong>${escapeHtml(item.title)}</strong>${renderSupplementFields(item.supplementFields || [])}</div><span class="status ${item.status === 'verified' ? 'status-success' : item.status === 'submitted' ? 'status-warning' : requested ? 'status-warning' : 'status-neutral'}">${item.status === 'verified' ? '已关闭' : item.status === 'submitted' ? '待人工复查' : requested ? '待补件' : '未启动'}</span></div>`).join('')}</article><article class="remediation-audit"><div class="card-title"><div><span>AUDIT TRAIL</span><h3>处理记录</h3></div><span>${history.length} 条</span></div><ol class="event-list">${audit}</ol><a class="text-button" href="#/system/expert-review">查看专家复核记录 →</a></article></div>
  `;
  const drawerOpen = Boolean(uiState.remediationDrawerOpen) && !readOnly;
  const trackingDetail = selectedSupplier.id === 'supplier-huachen'
    ? scenarioDetail
    : renderSupplierTrackingDetail(selectedSupplier, { readOnly });
  return `
    <section class="system-view remediation-view">
      <div class="view-heading"><div><p class="eyebrow">REMEDIATION & VALUE</p><h1>整改与价值追踪</h1><p>先看供应商整改全局，再按供应商追踪责任人、期限、证据、复验和业务应用。</p></div><span class="status ${trackingRows.filter((item) => item.category === 'released').length ? 'status-success' : 'status-warning'}">${trackingRows.filter((item) => item.category === 'released').length} / ${trackingRows.length} 家指标已放行</span></div>
      ${renderSupplierTrackingOverview(trackingRows, selectedSupplier.id, readOnly, drawerOpen)}
      ${drawerOpen ? renderTrackingDrawer(selectedSupplier, trackingDetail) : ''}
    </section>
  `;
}
