const evidencePages = {
  identity: {
    page: 2,
    kicker: '1.1 报告主体',
    title: '供应商与生产工厂',
    body: '核算主体为华辰新材（苏州）有限公司，生产工厂位于苏州高新区。',
    highlight: '主体名称、工厂地址与统一社会信用代码已完成主数据匹配。',
  },
  unit: {
    page: 6,
    kicker: '2.1 产品与功能单位',
    title: '高镍正极材料功能单位',
    body: '本报告以交付至客户的一吨高镍正极材料为功能单位。',
    highlight: '功能单位：1 吨符合交付标准的高镍正极材料。',
  },
  transport: {
    page: 18,
    kicker: '4.2 生命周期边界',
    title: '产品系统边界与活动数据',
    body: '本报告覆盖原料生产、厂内能源消耗及制造环节。报告期为 2026 年 1 月至 9 月。',
    highlight: '上游运输数据由供应商后续补充，本次核算暂未纳入运输阶段。',
  },
  factor: {
    page: 24,
    kicker: '5.3 排放因子',
    title: '外购电力排放因子',
    body: '外购电力排放量依据区域电网因子与月度用电量计算。',
    highlight: '当前报告引用“区域电网 2022”版本，需确认是否仍在批准有效期内。',
  },
};

export function renderEvidencePanel({ activeEvidence = 'transport', readOnly = false } = {}) {
  const active = evidencePages[activeEvidence] || evidencePages.transport;
  const fields = [
    ['identity', '供应商主体', '华辰新材（苏州）有限公司', '报告第 2 页', false],
    ['unit', '产品与功能单位', '高镍正极材料 / 每吨产品', '报告第 6 页', false],
    ['transport', '核算边界', '运输环节', '报告第 18 页', true],
    ['factor', '外购电力因子', '区域电网 2022', '报告第 24 页', true],
  ];
  return `
    <div class="evidence-layout">
      <section class="document-preview" aria-label="供应商材料证据预览">
        <div class="document-toolbar"><strong>产品碳足迹报告.pdf</strong><span>第 ${active.page} / 42 页</span></div>
        <div class="document-page">
          <p class="doc-kicker">${active.kicker}</p>
          <h3>${active.title}</h3>
          <p>${active.body}</p>
          <p class="evidence-highlight">${active.highlight}</p>
          <div class="doc-table"><span>外购电力</span><strong>12,480 MWh</strong><span>因子版本</span><strong>区域电网 2022</strong></div>
        </div>
      </section>
      <section class="field-panel">
        <div class="panel-heading"><div><span class="status status-success">AI 已解析</span><h3>结构化字段与证据</h3></div><span>字段 28 / 30</span></div>
        ${fields.map(([id, label, value, source, risk]) => `
          <button class="parsed-field ${risk ? 'field-risk' : ''} ${id === activeEvidence ? 'active' : ''}" data-action="select-evidence" data-evidence="${id}">
            <span><small>${label}</small><strong>${value}</strong></span><em>${source}</em>
          </button>
        `).join('')}
      </section>
    </div>
  `;
}

