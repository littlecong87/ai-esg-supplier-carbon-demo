export function renderEvidencePanel({ active = '运输环节', readOnly = false } = {}) {
  return `
    <div class="evidence-layout">
      <section class="document-preview" aria-label="供应商材料证据预览">
        <div class="document-toolbar"><strong>产品碳足迹报告.pdf</strong><span>第 18 / 42 页</span></div>
        <div class="document-page">
          <p class="doc-kicker">4.2 生命周期边界</p>
          <h3>产品系统边界与活动数据</h3>
          <p>本报告覆盖原料生产、厂内能源消耗及制造环节。报告期为 2026 年 1 月至 9 月。</p>
          <p class="evidence-highlight">上游运输数据由供应商后续补充，本次核算暂未纳入运输阶段。</p>
          <div class="doc-table"><span>外购电力</span><strong>12,480 MWh</strong><span>因子版本</span><strong>区域电网 2022</strong></div>
        </div>
      </section>
      <section class="field-panel">
        <div class="panel-heading"><div><span class="status status-success">AI 已解析</span><h3>结构化字段与证据</h3></div><span>字段 28 / 30</span></div>
        ${[
          ['供应商主体', '华辰新材（苏州）有限公司', '报告第 2 页'],
          ['产品与功能单位', '高镍正极材料 / 每吨产品', '报告第 6 页'],
          ['核算边界', active, '报告第 18 页'],
          ['外购电力因子', '区域电网 2022', '报告第 24 页'],
        ].map(([label, value, source], index) => `
          <button class="parsed-field ${index > 1 ? 'field-risk' : ''}" ${readOnly ? 'disabled' : ''}>
            <span><small>${label}</small><strong>${value}</strong></span><em>${source}</em>
          </button>
        `).join('')}
      </section>
    </div>
  `;
}

