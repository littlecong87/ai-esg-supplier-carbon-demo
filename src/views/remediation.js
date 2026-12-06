import { demoData } from '../data/demo-data.js';
import { escapeHtml, renderSupplementFields } from '../components/expert-anomaly-editor.js';
import { getSupplierRemediationTracking, renderSupplierTrackingDetail, renderSupplierTrackingOverview } from '../components/supplier-remediation-tracking.js';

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
  const issuesConfirmed = issues.length > 0 && issues.every((item) => ['confirmed', 'closed'].includes(item.status));
  const allClosuresVerified = conditions.length > 0 && conditions.every((item) => item.status === 'verified');
  const expertRecheckDone = status === 'verified' || allClosuresVerified;
  const auditTitles = {
    confirmed: '确认问题成立',
    'expert-details-updated': '更新专家意见与补充字段',
    'supplement-requested': '发起供应商补件',
    'supplement-submitted': '供应商提交补充材料',
    'supplement-verified': '专家复验通过关闭条件',
    'metrics-released': '可信指标放行',
    'procurement-cited': '采购评审引用结果',
  };
  const action = readOnly
    ? '<button class="button button-secondary" disabled>只读快照</button>'
    : status === 'requested'
      ? '<button class="button button-primary" data-action="complete-supplement">模拟供应商提交补充材料</button>'
      : status === 'submitted'
        ? '<a class="button button-primary" href="#/system/expert-review">进入专家复验</a>'
        : released
          ? '<a class="button button-primary" href="#/system/procurement">查看采购采纳记录</a>'
          : '<a class="button button-primary" href="#/system/expert-review">先确认问题并生成整改任务</a>';
  const timeline = [
    { title: '问题确认', detail: '异常经专家逐项核实并记录处理结论', date: issuesConfirmed ? '2026-12-06 · 已完成' : '待完成', done: issuesConfirmed, current: !issuesConfirmed },
    { title: '供应商补件', detail: '补充运输活动、因子版本与绿电凭证依据', date: requested ? state.supplement.deadline || '2026-12-12 截止' : '问题确认后生成', done: submitted, current: requested && !submitted },
    { title: '专家复验', detail: '核对补充依据是否满足每一项关闭条件', date: expertRecheckDone ? '2026-12-08 · 已完成' : submitted ? '待专家逐项复验' : '供应商提交后启动', done: expertRecheckDone, current: submitted && !expertRecheckDone },
    { title: '指标放行与业务引用', detail: '将可信数据送入采购评审并留存采纳记录', date: released ? state.procurementCitation?.accepted ? state.procurementCitation.citedAt : '已放行 · 待采购引用' : '专家复验通过后', done: Boolean(state.procurementCitation?.accepted), current: expertRecheckDone && !released || released && !state.procurementCitation?.accepted },
  ];
  const verifiedCount = conditions.filter((item) => item.status === 'verified').length;
  const audit = history.length
    ? history.slice(-5).reverse().map((item) => `<li><span>${item.reviewedAt || '2026-12-06 15:20'}</span><div><strong>${item.reviewer}：${auditTitles[item.action] || '更新复核决定'}</strong><small>${item.anomalyId} · 处理结论已留痕</small></div></li>`).join('')
    : '<li><span>等待记录</span><div><strong>整改任务尚未启动</strong><small>问题确认后自动关联专家、供应商责任人与补件截止时间。</small></div></li>';
  const trackingRows = getSupplierRemediationTracking({ ...state, anomalies: issues });
  const selectedSupplier = trackingRows.find((item) => item.id === (uiState.selectedRemediationSupplier || 'supplier-huachen')) || trackingRows[0];
  const scenarioDetail = `
    <div class="remediation-overview-grid"><article><span>整改批次</span><strong>HC-2026-09-PCF</strong><small>华辰新材 · 高镍正极材料</small></article><article><span>当前责任方</span><strong>${status === 'not-requested' ? '待专家确认后分配' : state.supplement.owner || '华辰新材 · 王晨'}</strong><small>碳管理团队：李敏</small></article><article><span>关闭条件</span><strong>${verifiedCount} / ${conditions.length} 项通过</strong><small>每项均需原始依据和专家复验</small></article><article><span>采购应用</span><strong>${state.procurementCitation?.accepted ? '已采纳引用' : released ? '待采购引用' : '尚未放行'}</strong><small>不把补件修正直接算作减排</small></article></div>
    <div class="remediation-grid">
      <article class="timeline-card remediation-timeline-card"><div class="card-title"><div><span>REMEDIATION TASK</span><h3>问题整改与复验过程</h3></div><span class="prototype-pill">模拟任务记录</span></div><div class="remediation-task-meta"><div><span>整改责任人</span><strong>${status === 'not-requested' ? '待确认异常后指派' : state.supplement.owner || '华辰新材 · 王晨'}</strong></div><div><span>整改截止</span><strong>${requested ? state.supplement.deadline || '2026-12-12' : '待生成任务'}</strong></div><div><span>提交方式</span><strong>供应商门户 / 文件上传 / API</strong></div></div><ol class="task-timeline remediation-timeline">${timeline.map((item) => `<li class="${item.done ? 'done' : item.current ? 'current' : ''}"><span>${item.title}</span><strong>${item.detail}</strong><small>${item.date}</small></li>`).join('')}</ol>${action}</article>
      <article class="impact-card remediation-impact-card"><span>同口径碳绩效与业务价值</span><h3>${released ? `${demoData.verifiedMetrics.historicalBaseline} → ${demoData.verifiedMetrics.carbonIntensity}` : '等待可信数据放行'}</h3><p>${demoData.verifiedMetrics.carbonUnit}</p><strong>${released ? '−9.9%' : '—'}</strong><small>${demoData.verifiedMetrics.baselineLabel}</small><div class="value-evidence-list"><div><span>核验工时</span><strong>${released ? '−54%' : '基线待采集'}</strong></div><div><span>采购采纳</span><strong>${state.procurementCitation?.accepted ? '已留痕' : '待业务引用'}</strong></div><div><span>整改关闭</span><strong>${released ? '100%' : `${verifiedCount} / ${conditions.length}`}</strong></div></div><div class="boundary-box"><strong>口径说明</strong><p>补件用于修正数据质量；绩效对比须采用相同产品、边界、功能单位和因子版本，避免把口径变化包装成减排。</p></div></article>
    </div>
    <div class="remediation-detail-grid"><article class="closure-worklist"><div class="card-title"><div><span>CLOSURE CONDITIONS</span><h3>整改关闭条件</h3></div><span>${verifiedCount} / ${conditions.length} 已通过</span></div>${conditions.map((item) => `<div class="closure-item ${item.status}"><div><span>${item.status === 'verified' ? '专家复验通过' : submitted ? '供应商已提交 · 待复验' : requested ? '等待供应商补件' : '待确认后生成'}</span><strong>${escapeHtml(item.title)}</strong>${renderSupplementFields(item.supplementFields || [])}</div><span class="status ${item.status === 'verified' ? 'status-success' : item.status === 'submitted' ? 'status-warning' : requested ? 'status-warning' : 'status-neutral'}">${item.status === 'verified' ? '已关闭' : item.status === 'submitted' ? '待复验' : requested ? '待补件' : '未启动'}</span></div>`).join('')}</article><article class="remediation-audit"><div class="card-title"><div><span>AUDIT TRAIL</span><h3>处理记录</h3></div><span>${history.length} 条</span></div><ol class="event-list">${audit}</ol><a class="text-button" href="#/system/expert-review">查看专家复核记录 →</a></article></div>
  `;
  return `
    <section class="system-view remediation-view">
      <div class="view-heading"><div><p class="eyebrow">REMEDIATION & VALUE</p><h1>整改与价值追踪</h1><p>先看供应商整改全局，再按供应商追踪责任人、期限、证据、复验和业务应用。</p></div><span class="status ${trackingRows.filter((item) => item.category === 'released').length ? 'status-success' : 'status-warning'}">${trackingRows.filter((item) => item.category === 'released').length} / ${trackingRows.length} 家指标已放行</span></div>
      ${renderSupplierTrackingOverview(trackingRows, selectedSupplier.id, readOnly)}
      ${selectedSupplier.id === 'supplier-huachen' ? scenarioDetail : renderSupplierTrackingDetail(selectedSupplier, { readOnly })}
    </section>
  `;
}
