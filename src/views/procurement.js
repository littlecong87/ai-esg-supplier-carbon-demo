import { demoData } from '../data/demo-data.js';

export function renderProcurement(state = {}) {
  const metrics = demoData.verifiedMetrics;
  const accepted = state.procurementCitation?.accepted;
  return `
    <section class="system-view procurement-view">
      <div class="view-heading"><div><p class="eyebrow">GREEN PROCUREMENT</p><h1>绿色采购评审</h1><p>把核验后的碳指标作为采购参考，同时保留业务负责人最终决策权。</p></div><span class="status ${state.metricsReleased ? 'status-success' : 'status-warning'}">${state.metricsReleased ? '指标已放行' : '示例快照'}</span></div>
      <div class="comparison-card"><div class="supplier-summary"><span>当前评审供应商</span><h2>华辰新材</h2><p>高镍正极材料 · 2026 年度供应商评审</p></div><div class="comparison-metrics"><article><span>碳强度</span><strong>${metrics.carbonIntensity}</strong><small>${metrics.carbonUnit}</small></article><article><span>数据质量</span><strong>${metrics.completeness}%</strong><small>专家已核验</small></article><article><span>证据可信度</span><strong>${metrics.traceability}%</strong><small>可追溯</small></article><article><span>商业评分</span><strong>待评审</strong><small>由采购负责人决定</small></article></div></div>
      <div class="procurement-grid"><article class="decision-card"><span>系统建议</span><h3>进入采购评审，不自动下结论</h3><ul><li>碳强度较历史同口径基线下降 9.9%</li><li>三项高风险异常已关闭并留痕</li><li>建议结合质量、成本、交付共同评审</li></ul><div class="boundary-box"><strong>AI 与采购权重边界</strong><p>AI 不替代正式碳核算或专家审批；碳指标占比、准入门槛、商业条款与最终供应商选择仍由采购负责人决定。</p></div></article><article class="citation-card ${accepted ? 'accepted' : ''}"><span>采纳证据</span><h3>${accepted ? '采购评审已引用' : '尚未记录本次引用'}</h3><p>${accepted ? `${state.procurementCitation.reviewer} · ${state.procurementCitation.citedAt}` : '进入引导演示完成显式引用，系统才会计入采购评审采纳率。'}</p><button class="button button-primary" data-action="resume-tour">${accepted ? '查看采纳过程' : '体验如何形成采纳证据'}</button></article></div>
    </section>
  `;
}

