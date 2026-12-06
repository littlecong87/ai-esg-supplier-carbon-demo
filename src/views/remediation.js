import { demoData } from '../data/demo-data.js';

export function renderRemediation(state = {}) {
  const localClosed = Boolean(state.metricsReleased);
  return `
    <section class="system-view remediation-view">
      <div class="view-heading"><div><p class="eyebrow">REMEDIATION & VALUE</p><h1>整改与价值追踪</h1><p>用责任、期限、复验和同口径结果证明问题真正关闭。</p></div><button class="button button-primary" data-action="resume-tour">查看完整闭环</button></div>
      <div class="remediation-grid"><article class="timeline-card"><div class="card-title"><div><span>整改任务</span><h3>华辰新材 · 数据可信整改</h3></div><span class="status ${localClosed ? 'status-success' : 'status-warning'}">${localClosed ? '已关闭' : '进行中'}</span></div><ol class="task-timeline"><li class="${state.supplement?.status !== 'not-requested' ? 'done' : 'current'}"><span>问题确认</span><strong>3 项异常进入专家复核</strong><small>12 月 5 日</small></li><li class="${['submitted', 'verified'].includes(state.supplement?.status) ? 'done' : ''}"><span>供应商补件</span><strong>运输、因子与凭证完成补充</strong><small>${['submitted', 'verified'].includes(state.supplement?.status) ? '12 月 7 日' : '等待完成'}</small></li><li class="${localClosed ? 'done' : 'current'}"><span>专家复验</span><strong>三项关闭条件逐项确认</strong><small>${localClosed ? '12 月 8 日' : '等待完成'}</small></li><li class="${localClosed ? 'done' : ''}"><span>指标放行</span><strong>可信指标进入采购评审</strong><small>${localClosed ? '12 月 8 日' : '等待完成'}</small></li></ol>${!localClosed ? '<button class="button button-secondary" data-action="resume-tour">继续引导完成复验</button>' : ''}</article><article class="impact-card"><span>同口径碳绩效</span><h3>${demoData.verifiedMetrics.historicalBaseline} → ${demoData.verifiedMetrics.carbonIntensity}</h3><p>${demoData.verifiedMetrics.carbonUnit}</p><strong>-9.9%</strong><small>${demoData.verifiedMetrics.baselineLabel}</small><div class="boundary-box"><strong>口径说明</strong><p>补件修正用于提升数据可信度；这里的趋势采用独立历史同口径基线，不把口径变化包装成减排。</p></div></article></div>
    </section>
  `;
}

