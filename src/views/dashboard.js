import { demoData } from '../data/demo-data.js';

export function renderDashboard(state = {}) {
  const anomalies = state.anomalies || demoData.anomalies.map((item) => ({ ...item, status: 'unresolved' }));
  const openAnomalies = anomalies.filter((item) => item.status === 'unresolved').length;
  const rechecksRemaining = (state.supplement?.closureConditions || []).filter((item) => item.status !== 'verified').length;
  const allConfirmed = anomalies.length > 0 && anomalies.every((item) => ['confirmed', 'closed'].includes(item.status));
  const scenarioStatus = state.metricsReleased ? '已核验'
    : state.supplement?.status === 'submitted' ? '待专家复验'
      : state.supplement?.status === 'requested' || allConfirmed ? '待补件' : '待复核';
  const suppliers = [{ ...demoData.suppliers[0], status: scenarioStatus }, ...demoData.suppliers.slice(1)];
  const verifiedCount = suppliers.filter((item) => item.status === '已核验').length;
  const waitingCount = suppliers.filter((item) => ['待复核', '待专家复验', '待补件', '高风险', '整改中'].includes(item.status)).length;
  const highRiskCount = suppliers.filter((item) => item.status === '高风险').length + Number(!state.metricsReleased && anomalies.some((item) => item.severity === '高风险' && item.status !== 'closed'));
  const citationCount = 4 + Number(Boolean(state.procurementCitation?.accepted));
  const citationRate = citationCount * 10;
  const portfolioMetrics = demoData.portfolioMetrics.map((metric) => metric.label === '采购评审采纳率'
    ? { ...metric, value: `${citationRate}%`, type: '演示模拟值 · 4 家存量引用 + 当前批次状态' }
    : metric);
  const scenarioTodo = state.metricsReleased
    ? ''
    : state.supplement?.status === 'submitted'
      ? `<li><span class="severity high">待复验</span><div><strong>华辰新材：${rechecksRemaining} 项补件待专家复验</strong><small>按关闭条件逐项确认</small></div></li>`
      : state.supplement?.status === 'requested'
        ? '<li><span class="severity medium">待补件</span><div><strong>华辰新材：3 项补件任务等待供应商提交</strong><small>截止 12 月 12 日</small></div></li>'
        : openAnomalies > 0
          ? `<li><span class="severity high">待确认</span><div><strong>华辰新材：${openAnomalies} 项数据异常待专家确认</strong><small>今天 17:00 前</small></div></li>`
          : '<li><span class="severity medium">待补件</span><div><strong>华辰新材：问题已确认，等待发起补件任务</strong><small>确认后进入供应商整改</small></div></li>';
  const eventTitles = {
    confirmed: '专家确认问题',
    'supplement-requested': '已发起供应商补件',
    'supplement-submitted': '供应商已提交补充材料',
    'supplement-verified': '专家复验通过一项关闭条件',
    'metrics-released': '可信指标已放行',
    'procurement-cited': '采购评审已引用核验结果',
  };
  const events = state.reviewHistory?.length
    ? state.reviewHistory.slice(-3).reverse().map((item) => `<li><span class="event-dot"></span><div><strong>${eventTitles[item.action] || '复核记录已更新'}</strong><small>${item.reviewer} · ${item.anomalyId} · ${item.reviewedAt || '演示记录'}</small></div></li>`).join('')
    : '<li><span class="event-dot"></span><div><strong>华辰新材材料完成 AI 解析</strong><small>28 / 30 个关键字段已提取，3 项进入人工确认</small></div></li><li><span class="event-dot muted"></span><div><strong>SRM / ERP / MES 接口完成模拟同步</strong><small>1,240 条记录 · 12 月 5 日 09:10</small></div></li>';
  return `
    <section class="system-view dashboard-view">
      <div class="view-heading"><div><p class="eyebrow">BUSINESS OVERVIEW</p><h1>经营驾驶舱</h1><p>统一查看供应商覆盖、数据来源、核验进度和采购应用情况。</p></div><button class="button button-primary" data-action="resume-tour">继续引导演示</button></div>
      <div class="kpi-grid">${portfolioMetrics.map((metric) => `<article><span>${metric.label}</span><strong>${metric.value}</strong><small>${metric.type}</small></article>`).join('')}</div>
      <div class="dashboard-grid">
        <article class="chart-card"><div class="card-title"><div><span>价值链转化</span><h3>从材料接入到采购采纳</h3></div><span class="status status-success">试点模拟</span></div><div class="funnel-list"><div><span>供应商已建档</span><strong>10 / 10 家</strong><i style="--value:100%"></i></div><div><span>完成材料接入与解析</span><strong>9 / 10 家</strong><i style="--value:90%"></i></div><div><span>通过专家核验</span><strong>${verifiedCount} / 10 家</strong><i style="--value:${verifiedCount * 10}%"></i></div><div><span>采购评审已引用</span><strong>${citationCount} / 10 家</strong><i style="--value:${citationRate}%"></i></div></div><a class="inline-link" href="#/system/suppliers">查看供应商全景 →</a></article>
        <article class="todo-card"><div class="card-title"><div><span>工作队列</span><h3>待处理业务事项</h3></div><strong>${state.metricsReleased ? 2 : 3}</strong></div><ul>${scenarioTodo}<li><span class="severity medium">补件</span><div><strong>安恒能源：绿电凭证期间需补充</strong><small>责任方：供应商 · 2 天后到期</small></div></li><li><span class="status status-warning">复测</span><div><strong>环宇资源：等待同口径数据复测</strong><small>责任方：供应商与碳管理团队</small></div></li></ul><button class="button button-secondary" data-action="open-supplier-view" data-view="verification">打开核验队列</button></article>
      </div>
      <div class="dashboard-detail-grid">
        <article class="dashboard-panel"><div class="card-title"><div><span>DATA LANDSCAPE</span><h3>接入来源与覆盖情况</h3></div><button class="text-button" data-action="open-supplier-view" data-view="sources">查看全部来源 →</button></div><div class="source-channel-list">${demoData.sourceChannels.map((source) => `<div class="source-channel-row"><span class="source-type-icon ${source.id}">${source.id === 'api' ? 'API' : source.id === 'excel' ? 'XLS' : source.id === 'pdf' ? 'PDF' : 'WEB'}</span><div><strong>${source.name}</strong><small>${source.detail}</small></div><b>${source.suppliers} 家</b></div>`).join('')}</div><small class="simulation-note">覆盖量为演示模拟值，各来源覆盖存在交叉，不作简单加总。</small></article>
        <article class="dashboard-panel"><div class="card-title"><div><span>核验状态</span><h3>供应商数据质量分布</h3></div><button class="text-button" data-action="open-supplier-view" data-view="verification">进入核验全景 →</button></div><div class="status-overview"><div><span class="status status-success">已核验</span><strong>${verifiedCount} 家</strong><small>指标可进入业务评审</small></div><div><span class="status status-warning">待处理</span><strong>${waitingCount} 家</strong><small>含待复核、待补件与复验</small></div><div><span class="status status-danger">高风险</span><strong>${highRiskCount} 家</strong><small>需优先安排专家复核</small></div></div><div class="status-progress"><span>本轮关键字段专家核验完成度</span><strong>${state.metricsReleased ? '100%' : '72%'}</strong><i style="--value:${state.metricsReleased ? '100%' : '72%'}"></i></div></article>
      </div>
      <div class="dashboard-grid dashboard-bottom-grid"><article class="dashboard-panel"><div class="card-title"><div><span>最近动态</span><h3>数据与复核留痕</h3></div><span class="prototype-pill">模拟记录</span></div><ul class="event-list">${events}</ul></article><article class="value-chain-card"><div class="card-title"><div><span>PRODUCT VALUE CHAIN</span><h3>从数据问题到业务价值</h3></div></div><div class="value-chain"><div><span>数据问题</span><strong>材料分散、口径不一</strong></div><div><span>产品动作</span><strong>AI 提取、规则校验、专家复核</strong></div><div><span>业务指标</span><strong>覆盖率、采纳率、关闭率</strong></div><div><span>价值证据</span><strong>节省工时、进入评审、整改完成</strong></div></div></article></div>
    </section>
  `;
}
