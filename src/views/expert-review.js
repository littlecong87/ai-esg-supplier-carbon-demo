import { demoData } from '../data/demo-data.js';

export function renderExpertReview(state = {}) {
  const conditions = state.supplement?.closureConditions?.length ? state.supplement.closureConditions : demoData.anomalies.map((item) => ({ id: item.id, title: item.resolution, status: 'pending' }));
  return `
    <section class="system-view review-view">
      <div class="view-heading"><div><p class="eyebrow">HUMAN IN THE LOOP</p><h1>专家复核台</h1><p>AI 提示问题，专家确认口径、补件要求和指标放行。</p></div><span class="status status-warning">队列中 7 项</span></div>
      <div class="review-queue"><aside><span>复核队列</span><button class="queue-item active"><strong>华辰新材</strong><small>3 项异常 · 高风险</small></button><button class="queue-item"><strong>净源材料</strong><small>2 项异常 · 中风险</small></button><button class="queue-item"><strong>安恒能源</strong><small>1 项补件 · 待复验</small></button></aside><div class="review-case"><div class="card-title"><div><span>当前复核</span><h3>华辰新材 · 高镍正极材料</h3></div><span class="status status-warning">${state.metricsReleased ? '已放行' : '待复核'}</span></div><div class="closure-list">${conditions.map((item) => `<article class="closure-item ${item.status}"><div><span>${item.status === 'verified' ? '复验通过' : '关闭条件'}</span><strong>${item.title}</strong></div><span class="status ${item.status === 'verified' ? 'status-success' : 'status-warning'}">${item.status === 'verified' ? '已确认' : '待处理'}</span></article>`).join('')}</div><div class="boundary-box"><strong>专家责任</strong><p>确认核算边界、因子适用性和证据有效性；AI 不具备正式核算或审批权限。</p></div><button class="button button-primary" data-action="resume-tour">继续处理这组异常</button></div></div>
    </section>
  `;
}

