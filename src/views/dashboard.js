import { demoData } from '../data/demo-data.js';

export function renderDashboard(state = {}) {
  const pending = state.anomalies?.filter((item) => item.status !== 'closed').length ?? 3;
  const scenarioTodo = pending > 0
    ? `<li><span class="severity high">待复核</span><div><strong>华辰新材：${pending} 项数据异常待处理</strong><small>今天 17:00 前</small></div></li>`
    : '<li><span class="status status-success">已完成</span><div><strong>华辰新材：异常复验与指标放行完成</strong><small>业务流程已留痕</small></div></li>';
  return `
    <section class="system-view dashboard-view">
      <div class="view-heading"><div><p class="eyebrow">BUSINESS OVERVIEW</p><h1>经营驾驶舱</h1><p>从可信数据覆盖到采购采纳，追踪 AI + ESG 的完整价值链。</p></div><button class="button button-primary" data-action="resume-tour">继续引导演示</button></div>
      <div class="kpi-grid">${demoData.portfolioMetrics.map((metric) => `<article><span>${metric.label}</span><strong>${metric.value}</strong><small>${metric.type}</small></article>`).join('')}</div>
      <div class="dashboard-grid">
        <article class="chart-card"><div class="card-title"><div><span>价值链转化</span><h3>从材料到业务采纳</h3></div><span class="status status-success">试点进行中</span></div><div class="funnel-list"><div><span>已接入供应商材料</span><strong>10 家</strong><i style="--value:100%"></i></div><div><span>完成 AI 解析</span><strong>9 家</strong><i style="--value:90%"></i></div><div><span>通过专家核验</span><strong>7 家</strong><i style="--value:72%"></i></div><div><span>采购评审已引用</span><strong>5 家</strong><i style="--value:54%"></i></div></div></article>
        <article class="todo-card"><div class="card-title"><div><span>当前待办</span><h3>需要人处理的事项</h3></div><strong>${pending + 4}</strong></div><ul>${scenarioTodo}<li><span class="severity medium">补件</span><div><strong>安恒能源：凭证期间不一致</strong><small>2 天后到期</small></div></li><li><span class="status status-success">整改</span><div><strong>环宇资源：等待同口径复测</strong><small>本周五</small></div></li></ul></article>
      </div>
      <article class="value-chain-card"><div class="card-title"><div><span>产品价值链</span><h3>每一层都有可验证结果</h3></div></div><div class="value-chain"><div><span>数据问题</span><strong>材料分散、口径不一</strong></div><div><span>产品动作</span><strong>AI 提取、规则校验、专家复核</strong></div><div><span>业务指标</span><strong>覆盖率、采纳率、关闭率</strong></div><div><span>价值证据</span><strong>节省工时、进入评审、整改完成</strong></div></div></article>
    </section>
  `;
}

