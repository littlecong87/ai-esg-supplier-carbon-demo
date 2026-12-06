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
  'factor-api': {
    kind: 'API', file: '排放因子主数据接口', location: '接口批次 EF-2026-1205-0310 · 因子版本目录',
    title: '排放因子版本登记记录', body: '从碳因子主数据服务同步区域、电力类型、版本号、生效时间和维护记录。',
    highlight: '接口目录显示当前批准版本为 2025 版；需专家确认其适用区域及报告期后再用于重算。',
    cells: [['因子类别', '区域电网平均因子'], ['当前版本', '2025 版'], ['生效范围', '华东区域 · 需确认']],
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
    cells: [['同步记录', '1,240 条'], ['物料批次', 'HC-NCM-2026-09'], ['记录类别', '主体 / 产品 / 产量 / 能源']],
  },
};

const fields = [
  { id: 'identity', category: 'supplier', label: '供应商主体信息', value: '华辰新材（苏州）有限公司', confidence: '99.2%', result: '匹配通过', risk: false, sources: [{ kind: 'API', label: 'SRM 供应商主档', evidenceId: 'api' }, { kind: 'PDF', label: '碳足迹报告 · 第 2 页', evidenceId: 'identity' }] },
  { id: 'credit-code', category: 'supplier', label: '统一社会信用代码', value: '91320500…4821', confidence: '99.0%', result: '主数据匹配', risk: false, sources: [{ kind: 'API', label: 'SRM 供应商主档', evidenceId: 'api' }, { kind: 'PDF', label: '碳足迹报告 · 第 2 页', evidenceId: 'identity' }] },
  { id: 'factory', category: 'supplier', label: '生产工厂与归属关系', value: '苏州高新区 · HC-SZ-01', confidence: '97.6%', result: '工厂映射待抽查', risk: false, sources: [{ kind: 'API', label: 'ERP 工厂主数据', evidenceId: 'api' }, { kind: 'PDF', label: '报告主体 · 第 2 页', evidenceId: 'identity' }] },
  { id: 'product-code', category: 'product', label: '产品系列与材料编码', value: 'NCM 高镍系列 · HM-NCM-01', confidence: '98.4%', result: '主数据匹配', risk: false, sources: [{ kind: 'API', label: 'SRM 产品主档', evidenceId: 'api' }, { kind: 'PDF', label: '碳足迹报告 · 第 6 页', evidenceId: 'unit' }] },
  { id: 'unit', category: 'product', label: '产品与功能单位', value: '高镍正极材料 / 每吨产品', confidence: '98.6%', result: '规则通过', risk: false, sources: [{ kind: 'PDF', label: '碳足迹报告 · 第 6 页', evidenceId: 'unit' }, { kind: 'API', label: 'SRM 产品主档', evidenceId: 'api' }] },
  { id: 'energy', category: 'energy', label: '月度电力与能源活动', value: '购电 12,480 MWh', confidence: '96.4%', result: '规则通过', risk: false, sources: [{ kind: 'XLSX', label: '能源台账 · 2—187 行', evidenceId: 'energy' }, { kind: 'API', label: 'ERP 能源汇总', evidenceId: 'api' }] },
  { id: 'natural-gas', category: 'energy', label: '天然气消耗', value: '86,200 m³', confidence: '95.8%', result: '计量单位已识别', risk: false, sources: [{ kind: 'XLSX', label: '能源台账 · 燃气列', evidenceId: 'energy' }, { kind: 'API', label: 'ERP 能源汇总', evidenceId: 'api' }] },
  { id: 'production', category: 'production', label: '工厂产量与生产批次', value: '48,300 吨 / 9 个批次', confidence: '97.8%', result: '映射已同步', risk: false, sources: [{ kind: 'API', label: 'MES 生产批次快照', evidenceId: 'api' }, { kind: 'PDF', label: '碳足迹报告 · 第 6 页', evidenceId: 'unit' }] },
  { id: 'transport', category: 'carbon', label: '核算边界 / 上游运输', value: '运输活动数据缺失', confidence: '94.1%', result: '高风险待确认', risk: true, sources: [{ kind: 'PDF', label: '碳足迹报告 · 第 18 页', evidenceId: 'transport' }] },
  { id: 'factor', category: 'carbon', label: '外购电力排放因子', value: '区域电网 2022 版', confidence: '92.7%', result: '版本待确认', risk: true, sources: [{ kind: 'PDF', label: '碳足迹报告 · 第 24 页', evidenceId: 'factor' }, { kind: 'API', label: '因子主数据版本', evidenceId: 'factor-api' }] },
  { id: 'certificate', category: 'energy', label: '绿电凭证与覆盖期间', value: '凭证覆盖 1—8 月', confidence: '95.3%', result: '期间待确认', risk: true, sources: [{ kind: 'PDF', label: '绿电凭证 · 第 5 页', evidenceId: 'certificate' }, { kind: 'XLSX', label: '月度用电 · 9 月', evidenceId: 'energy' }] },
];

const fieldStandards = {
  identity: { code: 'SUP-ENTITY-001', definition: '记录提供碳数据的供应商法人主体名称，并与采购、合同和报告中的主体保持一致。', type: '文本（主体名称）', unit: '—', period: '按供应商主体维护；报告批次引用时固化版本', required: '必填', rule: '主体名称需与 SRM 供应商主档匹配；存在简称或子公司关系时，保留关系说明并由专家确认。', example: '华辰新材（苏州）有限公司' },
  'credit-code': { code: 'SUP-ENTITY-002', definition: '用于唯一识别供应商法人主体的统一社会信用代码。', type: '文本（18 位代码）', unit: '—', period: '按主体维护；主体变更时留存历史值', required: '必填', rule: '校验 18 位编码格式，并与 SRM 主档及报告主体进行一致性匹配。', example: '91320500********4821' },
  factory: { code: 'SUP-SITE-001', definition: '标识实际生产工厂及其所属供应商主体，用于限定能源、产量和排放数据的组织边界。', type: '工厂编码 + 地址', unit: '—', period: '按报告期及工厂记录', required: '必填', rule: '工厂须归属已确认的供应商主体；跨厂数据不得合并后重复计入。', example: 'HC-SZ-01 · 苏州高新区' },
  'product-code': { code: 'PROD-MASTER-001', definition: '采购物料与碳足迹报告产品之间的标准化映射关系。', type: '物料编码 + 产品系列', unit: '—', period: '按产品版本和报告批次维护', required: '必填', rule: '采购物料编码应映射到明确产品系列；变更需留存生效日期和映射版本。', example: 'HM-NCM-01 · NCM 高镍系列' },
  unit: { code: 'PCF-FUNCTION-UNIT-001', definition: '碳足迹核算所对应的产品数量基准，保证排放量与产量使用同一功能单位。', type: '数值 + 单位', unit: '吨合格产品', period: '每份产品碳足迹报告', required: '必填', rule: '功能单位应与报告核算结果、产量数据和采购物料口径一致。', example: '1 吨高镍正极材料' },
  energy: { code: 'ACT-ENERGY-ELEC-001', definition: '报告期内工厂用于生产活动的外购电力总量，可按月份、工厂或产线拆分。', type: '数值（小数）', unit: 'MWh', period: '月度，归集至报告期', required: '必填', rule: '数值须为非负；单位统一换算为 MWh；需与能源台账及 ERP 汇总核对。', example: '12,480 MWh · 2026 年 1—9 月' },
  'natural-gas': { code: 'ACT-ENERGY-GAS-001', definition: '报告期内工厂用于生产活动的天然气消耗量。', type: '数值（小数）', unit: 'm³', period: '月度，归集至报告期', required: '按工厂能源结构适用时必填', rule: '需记录计量单位、月份和工厂；不同热值单位须依据规则换算并保留换算依据。', example: '86,200 m³ · 2026 年 1—9 月' },
  production: { code: 'ACT-PRODUCTION-001', definition: '报告期内与碳排放核算边界对应的合格产品产量，并保留生产批次关联。', type: '数值 + 批次数组', unit: '吨 / 批次', period: '按生产批次归集，按月汇总', required: '必填', rule: '产量须与功能单位、工厂、产品和报告期一致；批次合计应与 MES 汇总量匹配。', example: '48,300 吨 / 9 个批次' },
  transport: { code: 'PCF-ACT-TRANSPORT-001', definition: '生命周期边界内上游运输活动数据，用于核算原材料从来源地至工厂的运输排放。', type: '运输方式 + 距离 + 运输量', unit: '方式、km、t 或 t·km', period: '按运输批次或月度覆盖报告期', required: '边界包含上游运输时必填', rule: '运输活动须覆盖已定义边界；记录运输方式、里程、载重或运输量，并可追溯至台账或凭证。', example: '公路运输 · 312 km · 按材料批次归集' },
  factor: { code: 'PCF-FACTOR-ELEC-001', definition: '将外购电力活动量转换为温室气体排放量所用的区域电网排放因子。', type: '数值 + 区域 + 版本 + 生效日期', unit: 'kgCO₂e / kWh', period: '按报告期适用的有效版本', required: '存在外购电力时必填', rule: '因子来源、区域、批准状态和有效期须覆盖报告期；替换版本后重算所有受影响字段。', example: '区域电网因子 · 报告引用 2022 版 · 待确认' },
  certificate: { code: 'REC-COVERAGE-001', definition: '绿电凭证可匹配并用于抵扣的用电月份、数量及凭证主体关系。', type: '月份区间 + 电量 + 凭证编号', unit: '月、MWh', period: '按报告期逐月匹配', required: '申请绿电抵扣时必填', rule: '凭证期间须覆盖抵扣月份；凭证主体、用电主体、凭证数量与月度用电记录须一致。', example: '凭证覆盖 2026 年 1—8 月；报告期至 9 月' },
};

const fieldCategories = [
  { id: 'all', label: '全部数据', description: '按供应商、产品、能源、生产和碳核算对象查看字段；同一业务对象可关联多种来源。' },
  { id: 'supplier', label: '供应商数据', description: '供应商名称、统一社会信用代码、主体与工厂关系等；可来自 SRM 主数据 API，也可从报告中交叉核对。' },
  { id: 'product', label: '产品数据', description: '产品类别、型号和功能单位等；可从产品主数据 API 读取，并与碳足迹报告中的产品定义核对。' },
  { id: 'energy', label: '电力与能源', description: '购电、燃料活动量及绿电凭证；能源台账常来自 Excel，凭证来自 PDF，期间也可与系统用电记录核对。' },
  { id: 'production', label: '生产与批次', description: '工厂产量、生产批次和报告期关联；通常来自 MES / ERP API，并与报告口径匹配。' },
  { id: 'carbon', label: '碳核算与边界', description: '生命周期边界、运输活动和排放因子版本；核算材料来自 PDF，缺项或版本风险需专家确认。' },
];

const evidenceToField = { api: 'production', 'factor-api': 'factor' };

function renderDataDictionary(field) {
  if (!field) return '';
  const standard = fieldStandards[field.id];
  if (!standard) return '';
  return `
    <div class="data-dictionary-layer">
      <button class="data-dictionary-backdrop" data-action="close-data-dictionary" aria-label="关闭数据标准字典"></button>
      <section class="data-dictionary-dialog" role="dialog" aria-modal="true" aria-labelledby="data-dictionary-title">
        <header class="data-dictionary-header"><div><span>DATA STANDARD DICTIONARY · V1.3</span><h2 id="data-dictionary-title">数据标准字典</h2><p>${field.label} · 标准编码 ${standard.code}</p></div><button type="button" class="data-dictionary-close" data-action="close-data-dictionary" aria-label="关闭">×</button></header>
        <div class="data-dictionary-content">
          <p class="data-dictionary-definition">${standard.definition}</p>
          <dl class="data-dictionary-meta"><div><dt>数据类型</dt><dd>${standard.type}</dd></div><div><dt>计量单位</dt><dd>${standard.unit}</dd></div><div><dt>采集频率 / 期间</dt><dd>${standard.period}</dd></div><div><dt>必填要求</dt><dd>${standard.required}</dd></div></dl>
          <section class="data-dictionary-rule"><h3>校验规则</h3><p>${standard.rule}</p></section>
          <section class="data-dictionary-example"><h3>示例值</h3><p>${standard.example}</p></section>
          <section class="data-dictionary-sources"><h3>字段来源与追溯</h3><p>当前字段可由不同来源提供或交叉核对。点击来源可查看原始页码、工作表或系统接口快照。</p><div>${field.sources.map((source) => `<button type="button" class="field-source-link" data-action="select-field-source" data-field-id="${field.id}" data-evidence="${source.evidenceId}"><i class="source-type-label ${source.kind.toLowerCase()}">${source.kind}</i>${source.label}</button>`).join('')}</div></section>
        </div>
        <footer class="data-dictionary-footer"><span>模拟标准版本 · V1.3 · 更新于 2026-12-05</span><button type="button" class="button button-secondary" data-action="close-data-dictionary">关闭</button></footer>
      </section>
    </div>
  `;
}

export function renderEvidencePanel({ activeEvidence = 'transport', activeFieldId = '', activeCategory = 'all', dictionaryFieldId = '', readOnly = false } = {}) {
  const active = evidenceSources[activeEvidence] || evidenceSources.transport;
  const selectedField = activeFieldId || evidenceToField[activeEvidence] || activeEvidence.replace('-supplement', '');
  const isSupplement = activeEvidence.endsWith('-supplement');
  const category = fieldCategories.find((item) => item.id === activeCategory) || fieldCategories[0];
  const displayedFields = fields.filter((field) => activeCategory === 'all' || field.category === activeCategory).map((field) => {
    if (!isSupplement || field.id !== selectedField) return field;
    const updates = {
      transport: { value: '运输数据已补充 · 312 km / 批次', confidence: '待复验', result: '供应商已补件', risk: false, sources: [{ kind: 'XLSX', label: '运输活动补充台账', evidenceId: 'transport-supplement' }] },
      factor: { value: '区域电网批准版本 · 2025 版', confidence: '待复验', result: '供应商已补件', risk: false, sources: [{ kind: 'PDF', label: '电力因子备案说明', evidenceId: 'factor-supplement' }] },
      certificate: { value: '已补交 2026 年 9 月凭证', confidence: '待复验', result: '供应商已补件', risk: false, sources: [{ kind: 'PDF', label: '9 月绿电凭证', evidenceId: 'certificate-supplement' }] },
    };
    return { ...field, ...updates[selectedField] };
  });
  const categoryTabs = fieldCategories.map((item) => {
    const count = item.id === 'all' ? fields.length : fields.filter((field) => field.category === item.id).length;
    const firstField = item.id === 'all' ? null : fields.find((field) => field.category === item.id);
    return `<button class="filter-chip ${item.id === category.id ? 'active' : ''}" data-action="select-data-category" data-category="${item.id}" data-first-field="${firstField?.id || ''}" data-first-evidence="${firstField?.sources[0].evidenceId || ''}" aria-current="${item.id === category.id ? 'true' : 'false'}">${item.label}<small>${count}</small></button>`;
  }).join('');
  const dictionaryField = fields.find((field) => field.id === dictionaryFieldId);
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
        <p class="field-panel-intro">先按业务对象查看数据，再对每个字段核对来源格式、具体位置与规则结果。不同字段可来自 PDF、Excel 或 API，并保留交叉验证关系。</p>
        <nav class="data-category-tabs" aria-label="字段业务分类">${categoryTabs}</nav>
        <p class="data-category-description">${category.description}</p>
        <div class="parsed-field-list">${displayedFields.map((field) => `
          <article class="parsed-field ${field.risk ? 'field-risk' : ''} ${field.id === selectedField ? 'active' : ''}" aria-current="${field.id === selectedField ? 'true' : 'false'}">
            <span class="parsed-field-main"><small>${field.label}</small><strong>${field.value}</strong><em>${fieldCategories.find((item) => item.id === field.category)?.label}</em><span class="field-source-links">${field.sources.map((source) => `<button class="field-source-link" data-action="select-field-source" data-field-id="${field.id}" data-evidence="${source.evidenceId}"><i class="source-type-label ${source.kind.toLowerCase()}">${source.kind}</i>${source.label}</button>`).join('')}</span></span>
            <span class="parsed-field-result"><b>${field.confidence}</b><small>${field.result}</small><button class="text-button" data-action="open-data-dictionary" data-field-id="${field.id}">查看数据依据 →</button></span>
          </article>
        `).join('')}</div>
        <div class="field-boundary-note"><strong>核验边界</strong><small>AI 负责提取与定位；规则标记口径风险；异常成立与否由专家确认。</small></div>
      </section>
    </div>
    ${renderDataDictionary(dictionaryField)}
  `;
}
