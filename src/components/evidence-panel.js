const evidenceSources = {
  identity: {
    kind: 'PDF', file: '产品碳足迹报告.pdf', location: '第 2 / 42 页 · 1.1 报告主体',
    title: '供应商与生产工厂', body: '核算主体为华辰新材（苏州）有限公司，生产工厂位于苏州高新区。',
    highlight: '主体名称、工厂地址与统一社会信用代码已与供应商主数据匹配。',
    cells: [['统一社会信用代码', '91320500…4821'], ['生产工厂', '苏州高新区'], ['匹配结果', '名称与主数据一致']],
  },
  unit: {
    kind: 'PDF', file: '产品碳足迹报告.pdf', location: '第 6 / 42 页 · 2.1 产品与功能单位',
    title: '产品与功能单位', body: '本报告以交付至客户的一吨高镍正极材料为功能单位。',
    highlight: '功能单位：1 吨符合交付标准的高镍正极材料。',
    cells: [['产品型号', 'NCM 高镍系列'], ['功能单位', '1 吨合格产品'], ['报告边界', '摇篮到工厂大门']],
  },
  energy: {
    kind: 'XLSX', file: '月度能源数据.xlsx', location: '工作表：月度能耗 · 第 2—187 行',
    title: '月度能源活动数据', body: '从月度能源台账提取生产用电、天然气与产量，并按工厂和月份进行匹配。',
    highlight: '1—9 月记录已接入，单位已统一为 MWh，并按月份与产量数据完成匹配。',
    cells: [['累计购电', '12,480 MWh'], ['天然气', '86,200 m³'], ['对应产量', '48,300 吨']],
  },
  transport: {
    kind: 'PDF', file: '产品碳足迹报告.pdf', location: '第 18 / 42 页 · 4.2 生命周期边界',
    title: '产品系统边界与上游运输', body: '本报告覆盖原料生产、厂内能源消耗及制造环节，报告期为 2026 年 1 月至 9 月。',
    highlight: '报告未提供上游运输活动数据；边界规则要求核对运输方式、里程与载重。',
    cells: [['原料生产', '已覆盖'], ['厂内能源', '已覆盖'], ['上游运输', '数据待补充']],
  },
  factor: {
    kind: 'PDF', file: '产品碳足迹报告.pdf', location: '第 24 / 42 页 · 5.3 排放因子',
    title: '外购电力排放因子', body: '外购电力排放量依据区域电网因子与月度用电量计算。',
    highlight: '当前引用“区域电网 2022”版本，适用性与批准有效期需由专家确认。',
    cells: [['因子名称', '区域电网平均因子'], ['因子版本', '2022 版'], ['审批状态', '需确认当前有效版本']],
  },
  certificate: {
    kind: 'PDF', file: '绿电凭证.pdf', location: '第 5 / 8 页 · 凭证覆盖期间',
    title: '绿电凭证与报告期匹配', body: '凭证覆盖 2026 年 1 月至 8 月，报告期还包含 9 月用电。',
    highlight: '凭证期间与申报抵扣用电不完全匹配，需补交 9 月凭证或调整抵扣量。',
    cells: [['凭证覆盖', '2026.01—08'], ['报告期间', '2026.01—09'], ['期间匹配', '待补充 9 月依据']],
  },
  'transport-supplement': {
    kind: 'XLSX', file: '运输活动补充台账.xlsx', location: '补件包 HC-2026-09-01 · 工作表：运输明细',
    title: '上游运输活动数据补充', body: '供应商按工厂、月份和材料批次补交运输方式、里程与运输量明细。',
    highlight: '覆盖 2026 年 1—9 月；运输数据已按批次拆分，并关联原产品碳足迹报告边界。',
    cells: [['运输方式', '公路 / 铁路分项'], ['活动数据', '312 km · 按批次归集'], ['报告期覆盖', '2026.01—09']],
  },
  'factor-supplement': {
    kind: 'PDF', file: '电力因子备案说明.pdf', location: '补件包 HC-2026-09-02 · 第 3 / 6 页',
    title: '电力排放因子版本说明', body: '供应商补交因子来源、适用区域、版本日期和本次报告的替换计算记录。',
    highlight: '专家复核适用区域与批准版本，并核对受影响字段是否按新版本重新计算。',
    cells: [['因子版本', '批准版本 · 2025'], ['适用区域', '华东区域电网'], ['重算状态', '供应商已提交计算表']],
  },
  'certificate-supplement': {
    kind: 'PDF', file: '绿电凭证-2026-09.pdf', location: '补件包 HC-2026-09-03 · 第 1 / 4 页',
    title: '补充 9 月绿电凭证', body: '供应商补交 2026 年 9 月绿电凭证，并附凭证编号和月度用电抵扣对应关系。',
    highlight: '新增凭证月份与报告期一致；核对凭证主体、数量及抵扣边界后确认关闭。',
    cells: [['凭证月份', '2026 年 9 月'], ['凭证编号', 'REC-HC-2026-09-018'], ['用电匹配', '待专家最终确认']],
  },
  api: {
    kind: 'API', file: 'SRM / ERP / MES 数据接口', location: '同步批次 API-2026-1205-0910 · 1,240 条记录',
    title: '业务系统活动数据快照', body: '从 SRM、ERP 与 MES 模拟同步供应商、工厂、物料、批次、产量与能源活动数据。',
    highlight: '接口同步成功；系统记录提供业务活动依据，不自动替代碳核算证据或专家判断。',
    cells: [['同步记录', '1,240 条'], ['物料批次', 'HC-NCM-2026-09'], ['字段映射', '供应商 / 工厂 / 产量']],
  },
};

const fields = [
  ['identity', '供应商主体', '华辰新材（苏州）有限公司', '报告第 2 页', '99.2%', '匹配通过', false],
  ['unit', '产品与功能单位', '高镍正极材料 / 每吨产品', '报告第 6 页', '98.6%', '规则通过', false],
  ['energy', '月度能源活动数据', '购电 12,480 MWh', 'Excel 月度能耗表', '96.4%', '规则通过', false],
  ['api', '工厂产量与批次', '48,300 吨 / 9 个批次', 'MES API 快照', '97.8%', '映射已同步', false],
  ['transport', '核算边界 / 上游运输', '运输活动数据缺失', '报告第 18 页', '94.1%', '高风险待确认', true],
  ['factor', '外购电力因子', '区域电网 2022 版', '报告第 24 页', '92.7%', '版本待确认', true],
  ['certificate', '绿电凭证期间', '凭证覆盖 1—8 月', '凭证第 5 页', '95.3%', '期间待确认', true],
];

export function renderEvidencePanel({ activeEvidence = 'transport', readOnly = false } = {}) {
  const active = evidenceSources[activeEvidence] || evidenceSources.transport;
  const selectedField = activeEvidence.replace('-supplement', '');
  const isSupplement = activeEvidence.endsWith('-supplement');
  const displayedFields = isSupplement ? fields.map((field) => {
    if (field[0] !== selectedField) return field;
    const updates = {
      transport: ['transport', '核算边界 / 上游运输', '运输数据已补充 · 312 km / 批次', '运输活动补充台账.xlsx', '待复验', '供应商已补件', false],
      factor: ['factor', '外购电力因子', '区域电网批准版本 · 2025 版', '电力因子备案说明.pdf', '待复验', '供应商已补件', false],
      certificate: ['certificate', '绿电凭证期间', '已补交 2026 年 9 月凭证', '绿电凭证-2026-09.pdf', '待复验', '供应商已补件', false],
    };
    return updates[selectedField] || field;
  }) : fields;
  return `
    <div class="evidence-layout">
      <section class="document-preview" aria-label="供应商材料证据预览">
        <div class="document-toolbar"><strong><i class="source-type-label ${active.kind.toLowerCase()}">${active.kind}</i>${active.file}</strong><span>${active.location}</span></div>
        <div class="document-page">
          <p class="doc-kicker">${active.kind === 'API' ? 'SYSTEM RECORD SNAPSHOT' : active.kind === 'XLSX' ? 'WORKBOOK EXTRACT' : 'SUPPLIER CARBON DATA · SOURCE EVIDENCE'}</p>
          <h3>${active.title}</h3>
          <p>${active.body}</p>
          <p class="evidence-highlight">${active.highlight}</p>
          <div class="doc-table">${active.cells.map(([label, value]) => `<span>${label}</span><strong>${value}</strong>`).join('')}</div>
          <div class="source-provenance"><span>供应商：华辰新材</span><span>批次：${isSupplement ? 'HC-2026-09 补件包' : 'HC-2026-09-PCF'}</span><span>状态：${isSupplement ? '供应商新提交材料 · 等待专家判断' : '原始依据保留，可回溯'}</span></div>
        </div>
      </section>
      <section class="field-panel">
        <div class="panel-heading"><div><span class="status status-success">AI 已解析</span><h3>结构化字段与来源定位</h3></div><span>关键字段 28 / 30</span></div>
        <p class="field-panel-intro">选择字段查看原始文件、系统记录、定位位置和规则判断。AI 提取结果仍需按风险等级由专家确认。</p>
        <div class="parsed-field-list">${displayedFields.map(([id, label, value, source, confidence, result, risk]) => `
          <button class="parsed-field ${risk ? 'field-risk' : ''} ${id === selectedField ? 'active' : ''}" data-action="select-evidence" data-evidence="${id}" aria-current="${id === selectedField ? 'true' : 'false'}">
            <span class="parsed-field-main"><small>${label}</small><strong>${value}</strong><em>${source}</em></span>
            <span class="parsed-field-result"><b>${confidence}</b><small>${result}</small></span>
          </button>
        `).join('')}</div>
        <div class="field-boundary-note"><strong>核验边界</strong><small>AI 负责提取与定位；规则标记口径风险；异常成立与否由专家确认。</small></div>
      </section>
    </div>
  `;
}
