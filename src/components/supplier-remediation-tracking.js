import { demoData } from '../data/demo-data.js';
import { escapeHtml } from './expert-anomaly-editor.js';

const portfolioTracking = {
  'supplier-lvxin': { category: 'released', status: '指标已放行', stage: '采购应用', closed: 3, total: 3, owner: '碳管理专家 · 周越', deadline: '已完成 · 12 月 4 日', updated: '2026-12-05 16:20', issue: '关键字段、碳边界与报告期间均已核验。', next: '纳入下一轮采购评审，持续跟踪同口径碳绩效。', sources: 'PDF 碳足迹报告 · Excel 能源台账 · SRM API' },
  'supplier-anheng': { category: 'supplier', status: '等待供应商补件', stage: '供应商补件', closed: 0, total: 1, owner: '安恒能源 · 陈佳', deadline: '2026-12-10 17:00', updated: '2026-12-05 13:45', issue: '绿电凭证覆盖至 8 月，报告期还包含 9 月用电。', next: '补交 9 月绿电凭证，并关联月度用电抵扣记录。', sources: '绿电凭证 PDF · 月度用电 Excel' },
  'supplier-yuantuo': { category: 'risk', status: '高风险待处理', stage: '风险复查', closed: 0, total: 4, owner: '碳管理专家 · 陈立', deadline: '今天 16:00', updated: '2026-12-06 09:30', issue: '矿区边界、能源活动与上游运输数据均待核验。', next: '先复查矿区至加工厂边界，整理需补交的产量、能源和运输台账。', sources: '供应商碳足迹报告 PDF · 门户材料' },
  'supplier-xinhe': { category: 'released', status: '指标已放行', stage: '采购应用', closed: 2, total: 2, owner: '碳管理专家 · 王珊', deadline: '已完成 · 12 月 3 日', updated: '2026-12-04 17:10', issue: '产品编码映射和报告期间已复核通过。', next: '随季度评审更新材料版本和排放因子。', sources: '产品碳足迹 PDF · SRM API' },
  'supplier-jingyuan': { category: 'review', status: '待人工复查', stage: '风险复查', closed: 0, total: 2, owner: '碳管理专家 · 周越', deadline: '明天 12:00', updated: '2026-12-05 15:25', issue: '采购物料编码、报告期和功能单位存在口径差异。', next: '先核对产品主档与报告功能单位，再判断是否需要补件。', sources: '产品碳足迹 PDF · SRM 产品主档 API' },
  'supplier-huanyu': { category: 'rectifying', status: '整改处理中', stage: '供应商补件', closed: 1, total: 2, owner: '环宇资源 · 刘佳', deadline: '2026-12-11 17:00', updated: '2026-12-06 10:40', issue: '已补充批次产量，能源活动数据仍缺少一项凭证。', next: '补齐能源凭证并与批次产量汇总表交叉核对。', sources: '供应商门户 · Excel 能源台账 · MES API' },
  'supplier-zhengyuan': { category: 'released', status: '指标已放行', stage: '采购应用', closed: 3, total: 3, owner: '碳管理专家 · 李宁', deadline: '已完成 · 12 月 2 日', updated: '2026-12-03 11:20', issue: '结构件材料清单、能耗和批次数据已完成核验。', next: '纳入采购评审；季度更新材料清单和能耗数据。', sources: '产品材料清单 · ERP / MES API' },
  'supplier-qinghe': { category: 'supplier', status: '等待供应商补件', stage: '供应商补件', closed: 0, total: 1, owner: '清禾物流 · 赵敏', deadline: '2026-12-09 17:00', updated: '2026-12-05 11:15', issue: '运输方式、里程和承运批次缺少完整记录。', next: '补交运输活动台账，逐批提供方式、距离和货运量。', sources: '供应商门户 · 运输活动 Excel' },
  'supplier-haituo': { category: 'released', status: '指标已放行', stage: '采购应用', closed: 3, total: 3, owner: '碳管理专家 · 陈立', deadline: '已完成 · 12 月 1 日', updated: '2026-12-02 16:50', issue: '再生材料来源、再生比例和批次依据已复核。', next: '持续跟踪再生料比例与第三方凭证有效期。', sources: '再生材料证明 PDF · ERP 批次 API' },
};

function scenarioTracking(state) {
  const anomalies = state.anomalies?.length ? state.anomalies : demoData.anomalies;
  const conditions = state.supplement?.closureConditions || [];
  const included = anomalies.filter((item) => ['included', 'confirmed', 'closed'].includes(item.status)).length;
  const unresolved = anomalies.length - included;
  const closed = conditions.filter((item) => item.status === 'verified').length;
  const status = state.supplement?.status || 'not-requested';
  if (state.metricsReleased) {
    return { category: 'released', status: state.procurementCitation?.accepted ? '已采纳 · 持续跟踪' : '指标已放行', stage: '采购应用', progress: `${conditions.length || anomalies.length} / ${conditions.length || anomalies.length} 项关闭条件`, closed: conditions.length || anomalies.length, total: conditions.length || anomalies.length, owner: '采购评审组 · 李敏', deadline: state.procurementCitation?.accepted ? state.procurementCitation.citedAt : '待采购评审引用', updated: state.reviewHistory?.at(-1)?.reviewedAt || '2026-12-08 16:00', issue: '补件已完成 AI 自动核验、人工复查和正式核算，可信指标可以用于业务评审。', next: state.procurementCitation?.accepted ? '按季度更新指标，并使用相同边界和因子版本复盘。' : '采购评审引用已核验指标，并留存采纳理由。', sources: '产品碳足迹 PDF · Excel 能源台账 · MES / ERP API' };
  }
  if (status === 'submitted' || status === 'verified') {
    const calculationDone = state.supplement?.calculation?.status === 'completed';
    const statusLabel = closed === (conditions.length || anomalies.length)
      ? calculationDone ? '正式核算完成 · 待审核放行' : '人工复查完成 · 待正式核算'
      : 'AI 自动核验完成 · 待人工复查';
    return { category: 'review', status: statusLabel, stage: calculationDone ? '正式核算与放行' : closed === (conditions.length || anomalies.length) ? '正式核算' : '人工复查', progress: `${closed} / ${conditions.length || anomalies.length} 项通过`, closed, total: conditions.length || anomalies.length, owner: '碳管理团队 · 李敏', deadline: '2026-12-08 17:00', updated: state.reviewHistory?.at(-1)?.reviewedAt || '2026-12-07 10:15', issue: 'AI 已完成材料完整性、字段关联和期间检查；人工复查仍需核对边界、版本适用性与凭证关系。', next: closed < (conditions.length || anomalies.length) ? '对照原始证据逐项完成“人工复查通过”；全部通过后执行正式核算。' : calculationDone ? '审核正式核算结果，检查公式、边界、因子版本和来源后放行。' : '运行正式核算，生成可追溯的指标结果后再审核放行。', sources: '运输补充 Excel · 因子说明 PDF · 绿电凭证 PDF · MES / ERP API' };
  }
  if (status === 'requested') {
    return { category: 'supplier', status: '等待供应商补件', stage: '供应商补件', progress: `0 / ${conditions.length || anomalies.length} 项关闭`, closed: 0, total: conditions.length || anomalies.length, owner: state.supplement.owner || '华辰新材 · 王晨', deadline: state.supplement.deadline || '2026-12-12', updated: state.reviewHistory?.at(-1)?.reviewedAt || '2026-12-06 15:32', issue: 'AI 风险提示已整理为逐项补件关闭条件，任务已发给供应商。', next: '按关闭条件补充运输活动、有效因子版本和 9 月绿电凭证。', sources: '供应商门户 · PDF 报告 · Excel 台账 · API 系统记录' };
  }
  return { category: unresolved ? 'review' : 'supplier', status: unresolved ? `${unresolved} 项 AI 风险提示待处理` : '补件范围已整理 · 待生成任务', stage: unresolved ? '风险复查与补件整理' : '生成供应商补件任务', progress: `${included} / ${anomalies.length} 项已加入补件清单`, closed: included, total: anomalies.length, owner: '碳管理专家 · 李敏', deadline: '2026-12-06 17:00', updated: state.reviewHistory?.at(-1)?.reviewedAt || '2026-12-06 15:20', issue: anomalies.map((item) => item.title).join('、'), next: unresolved ? '查看 AI 风险提示和来源依据，编辑处理意见后加入补件清单。' : '检查补件要求、责任人和截止时间后生成供应商任务。', sources: '产品碳足迹 PDF · Excel 能源台账 · MES / ERP API' };
}

export function getSupplierRemediationTracking(state = {}) {
  return demoData.suppliers.map((supplier) => {
    const details = supplier.id === 'supplier-huachen' ? scenarioTracking(state) : portfolioTracking[supplier.id];
    return {
      ...supplier,
      ...details,
      progress: details.progress || `${details.closed} / ${details.total} 项关闭条件`,
    };
  });
}

export function renderSupplierTrackingOverview(rows, selectedId, readOnly = false) {
  const released = rows.filter((row) => row.category === 'released').length;
  const supplierAction = rows.filter((row) => ['supplier', 'rectifying'].includes(row.category)).length;
  const expertPending = rows.filter((row) => ['review', 'risk'].includes(row.category)).length;
  const kpis = [
    ['纳入追踪供应商', `${rows.length} 家`, '供应商、材料与当前批次关联'],
    ['指标已放行', `${released} 家`, '已通过复核，可用于采购评审'],
    ['补件 / 整改中', `${supplierAction} 家`, '跟踪责任人、截止时间和关闭条件'],
    ['待人工处理', `${expertPending} 家`, '含风险复查与人工审核事项'],
  ];
  return `
    <section class="supplier-tracking-overview">
      <div class="supplier-tracking-kpis">${kpis.map(([label, value, note]) => `<article><span>${label}</span><strong>${value}</strong><small>${note}</small></article>`).join('')}</div>
      <section class="supplier-tracking-panel">
        <div class="supplier-tracking-heading"><div><span>SUPPLIER REMEDIATION PORTFOLIO</span><h2>供应商整改追踪</h2><p>查看每家供应商的风险与补件阶段、关闭进度、当前责任人、整改期限和下一步动作。</p></div><span class="prototype-pill">组合模拟数据 · 华辰新材随演示更新</span></div>
        <div class="supplier-tracking-table-wrap"><div class="supplier-tracking-table" role="table" aria-label="各供应商整改追踪情况">
          <div class="supplier-tracking-row tracking-table-head" role="row"><span>供应商 / 材料</span><span>当前状态 / 阶段</span><span>处理进度</span><span>责任人与期限</span><span>最近更新</span><span>操作</span></div>
          ${rows.map((row) => `<div class="supplier-tracking-row ${row.id === selectedId ? 'selected' : ''}" role="row"><span class="tracking-supplier"><strong>${escapeHtml(row.name)}</strong><small>${escapeHtml(row.material)} · ${row.id === 'supplier-huachen' ? '2026.01—09' : '2026 年度'}</small></span><span><b class="tracking-status tracking-status-${row.category}">${escapeHtml(row.status)}</b><small>${escapeHtml(row.stage)}</small></span><span class="tracking-progress"><strong>${escapeHtml(row.progress)}</strong><span><i style="width:${Math.max(0, Math.min(100, Math.round((row.closed / Math.max(1, row.total)) * 100)))}%"></i></span></span><span><strong>${escapeHtml(row.owner)}</strong><small>截止：${escapeHtml(row.deadline)}</small></span><span class="tracking-updated">${escapeHtml(row.updated)}</span><span><button class="text-button" data-action="select-remediation-supplier" data-id="${row.id}" aria-pressed="${row.id === selectedId}" ${readOnly ? 'disabled' : ''}>查看追踪 →</button></span></div>`).join('')}
        </div></div>
        <p class="supplier-tracking-footnote">除华辰新材演示批次外，其余供应商进度为组合模拟样例；正式应用中由供应商门户、专家复核记录和整改任务状态实时汇总。</p>
      </section>
    </section>
  `;
}

export function renderSupplierTrackingDetail(row, { readOnly = false } = {}) {
  if (!row || row.id === 'supplier-huachen') return '';
  const reviewCases = new Set(['supplier-jingyuan', 'supplier-anheng', 'supplier-yuantuo']);
  const stages = ['AI 风险提示', '补件整理', '供应商补件', 'AI 核验 / 人工复查', '正式核算 / 采购应用'];
  const currentStage = row.category === 'released' ? stages.length
    : row.stage.includes('正式核算') ? 4
      : row.stage.includes('人工复查') || row.stage.includes('专家复核') ? 3
        : row.category === 'rectifying' ? 2
          : row.stage.includes('供应商补件') ? 2 : 1;
  return `
    <section class="tracked-supplier-detail">
      <div class="tracked-supplier-head"><div><span>SUPPLIER DETAIL · ${escapeHtml(row.id.toUpperCase())}</span><h2>${escapeHtml(row.name)} · ${escapeHtml(row.material)}</h2><p>报告期：2026 年度 · 最近更新：${escapeHtml(row.updated)}</p></div><b class="tracking-status tracking-status-${row.category}">${escapeHtml(row.status)}</b></div>
      <div class="tracked-supplier-facts"><article><span>异常与问题</span><strong>${escapeHtml(row.issue)}</strong></article><article><span>当前责任人</span><strong>${escapeHtml(row.owner)}</strong></article><article><span>目标处理时间</span><strong>${escapeHtml(row.deadline)}</strong></article><article><span>处理进度</span><strong>${escapeHtml(row.progress)}</strong></article></div>
      <ol class="supplier-remediation-stages">${stages.map((label, index) => `<li class="${index < currentStage ? 'done' : index === currentStage && currentStage < stages.length ? 'current' : ''}"><span>${index + 1}</span><small>${label}</small></li>`).join('')}</ol>
      <div class="tracked-supplier-next"><span>下一步处理建议</span><p>${escapeHtml(row.next)}</p><small>数据来源：${escapeHtml(row.sources)} · 责任人、截止时间和处理状态均保留在追踪记录中。</small></div>
      <div class="tracked-supplier-actions">${readOnly ? '<span class="prototype-pill">只读演示快照</span>' : `<button class="button button-secondary" data-action="open-tracked-supplier" data-id="${row.id}">查看供应商数据</button>${reviewCases.has(row.id) ? `<button class="button button-primary" data-action="open-tracked-review" data-id="${row.id}">打开专家复核任务</button>` : ''}`}</div>
    </section>
  `;
}
