import { demoData } from '../data/demo-data.js';

export function renderIndicatorGovernance({ readOnly = false, released = false } = {}) {
  return `
    <section class="indicator-governance-panel">
      <div class="subsection-heading"><div><span>INDICATOR GOVERNANCE</span><h2>评审指标口径与版本台账</h2></div><span class="prototype-pill">治理元数据 · 演示示例</span></div>
      <p class="indicator-governance-intro">每项进入评审的指标都记录定义、维护人、版本、生效依据和数据来源。点击来源可回到对应材料或系统记录；试点接入后可映射至正式身份与版本管理服务。</p>
      <div class="indicator-governance-grid">
        ${demoData.reviewIndicators.map((indicator) => `
          <article class="indicator-governance-card">
            <div class="indicator-governance-head"><div><small>${indicator.code} · ${indicator.version}</small><h3>${indicator.name}</h3><p>${indicator.definition}</p></div><div class="indicator-governance-status"><span class="status status-success">指标口径已放行</span><span class="status ${released ? 'status-success' : 'status-warning'}">${released ? '供应商数值已放行' : '供应商数值待核验'}</span></div></div>
            <div class="indicator-metadata-grid">
              <div><span>创建人</span><strong>${indicator.creator}</strong></div>
              <div><span>创建时间</span><strong>${indicator.createdAt}</strong></div>
              <div><span>更新时间</span><strong>${indicator.updatedAt}</strong></div>
              <div><span>版本</span><strong>${indicator.version}</strong></div>
            </div>
            <div class="indicator-data-sources"><strong>数据来源与依据</strong><p>${indicator.dataBasis}</p><div class="indicator-source-links">${indicator.sources.map((source) => readOnly
              ? `<span class="indicator-source-chip">${source.label}</span>`
              : `<button class="indicator-source-chip" data-action="open-evidence" data-evidence="${source.evidenceId}">${source.label} ↗</button>`).join('')}</div></div>
          </article>
        `).join('')}
      </div>
    </section>
  `;
}
