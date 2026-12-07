function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

const evidenceSources = {
  identity: {
    kind: 'PDF', file: '产品碳足迹报告.pdf', location: '第 2 / 42 页 · 1.1 报告主体',
    title: '供应商与生产工厂', body: '核算主体为华辰新材（苏州）有限公司，生产工厂位于苏州高新区。',
    highlight: '主体名称、工厂地址与统一社会信用代码已与供应商主数据匹配。',
    cells: [['供应商法定名称', '华辰新材（苏州）有限公司', ['identity']], ['统一社会信用代码', '91320500…4821', ['credit-code']], ['生产工厂', '苏州高新区', ['factory']], ['匹配结果', '名称与主数据一致']],
  },
  unit: {
    kind: 'PDF', file: '产品碳足迹报告.pdf', location: '第 6 / 42 页 · 2.1 产品与功能单位',
    title: '产品与功能单位', body: '本报告以交付至客户的一吨高镍正极材料为功能单位。',
    highlight: '功能单位：1 吨符合交付标准的高镍正极材料。',
    cells: [['产品型号', 'NCM 高镍系列', ['product-code']], ['功能单位', '1 吨合格产品', ['unit']], ['报告边界', '摇篮到工厂大门']],
  },
  energy: {
    kind: 'XLSX', file: '月度能源数据.xlsx', location: '工作表：月度能耗 · 第 2—187 行',
    title: '月度能源活动数据', body: '从月度能源台账提取生产用电、天然气与产量，并按工厂和月份进行匹配。',
    highlight: '1—9 月记录已接入，单位已统一为 MWh，并按月份与产量数据完成匹配。',
    cells: [['累计购电', '12,480 MWh', ['energy']], ['天然气', '86,200 m³', ['natural-gas']], ['对应产量', '48,300 吨', ['production']]],
  },
  transport: {
    kind: 'PDF', file: '产品碳足迹报告.pdf', location: '第 18 / 42 页 · 4.2 生命周期边界',
    title: '产品系统边界与上游运输', body: '本报告覆盖原料生产、厂内能源消耗及制造环节，报告期为 2026 年 1 月至 9 月。',
    highlight: '报告未提供上游运输活动数据；边界规则要求核对运输方式、里程与载重。',
    cells: [['原料生产', '已覆盖'], ['厂内能源', '已覆盖'], ['上游运输', '数据待补充', ['transport']], ['运输方式', '报告未提供', ['unparsed-transport-mode']], ['运输里程与载重', '报告未提供', ['unparsed-transport-activity']]],
  },
  factor: {
    kind: 'PDF', file: '产品碳足迹报告.pdf', location: '第 24 / 42 页 · 5.3 排放因子',
    title: '外购电力排放因子', body: '外购电力排放量依据区域电网因子与月度用电量计算。',
    highlight: '当前引用“区域电网 2022”版本；需复查其适用区域、生效期与本次报告期间是否匹配。',
    cells: [['因子名称', '区域电网平均因子'], ['因子版本', '2022 版', ['factor']], ['审批状态', '需复查当前有效版本']],
  },
  'factor-api': {
    kind: 'API', file: '排放因子主数据接口', location: '接口批次 EF-2026-1205-0310 · 因子版本目录',
    title: '排放因子版本登记记录', body: '从碳因子主数据服务同步区域、电力类型、版本号、生效时间和维护记录。',
    highlight: '接口目录显示当前批准版本为 2025 版；复查适用区域及报告期后，再用于重算。',
    cells: [['因子类别', '区域电网平均因子'], ['当前版本', '2025 版', ['factor']], ['生效范围', '华东区域 · 待人工复查', ['factor']]],
  },
  certificate: {
    kind: 'PDF', file: '绿电凭证.pdf', location: '第 5 / 8 页 · 凭证覆盖期间',
    title: '绿电凭证与报告期匹配', body: '凭证覆盖 2026 年 1 月至 8 月，报告期还包含 9 月用电。',
    highlight: '凭证期间与申报抵扣用电不完全匹配，需补交 9 月凭证或调整抵扣量。',
    cells: [['凭证覆盖', '2026.01—08', ['certificate']], ['报告期间', '2026.01—09', ['certificate']], ['期间匹配', '待补充 9 月依据', ['certificate']]],
  },
  'transport-supplement': {
    kind: 'XLSX', file: '运输活动补充台账.xlsx', location: '补件包 HC-2026-09-01 · 工作表：运输明细',
    title: '上游运输活动数据补充', body: '供应商按工厂、月份和材料批次补交运输方式、里程与运输量明细。',
    highlight: '覆盖 2026 年 1—9 月；运输数据已按批次拆分，并关联原产品碳足迹报告边界。',
    cells: [['运输方式', '公路 / 铁路分项', ['transport']], ['活动数据', '312 km · 按批次归集', ['transport']], ['报告期覆盖', '2026.01—09', ['transport']]],
  },
  'factor-supplement': {
    kind: 'PDF', file: '电力因子备案说明.pdf', location: '补件包 HC-2026-09-02 · 第 3 / 6 页',
    title: '电力排放因子版本说明', body: '供应商补交因子来源、适用区域、版本日期和本次报告的替换计算记录。',
    highlight: '专家复核适用区域与批准版本，并核对受影响字段是否按新版本重新计算。',
    cells: [['因子版本', '批准版本 · 2025', ['factor']], ['适用区域', '华东区域电网', ['factor']], ['重算状态', '供应商已提交计算表']],
  },
  'certificate-supplement': {
    kind: 'PDF', file: '绿电凭证-2026-09.pdf', location: '补件包 HC-2026-09-03 · 第 1 / 4 页',
    title: '补充 9 月绿电凭证', body: '供应商补交 2026 年 9 月绿电凭证，并附凭证编号和月度用电抵扣对应关系。',
    highlight: '新增凭证月份与报告期一致；核对凭证主体、数量及抵扣边界后确认关闭。',
    cells: [['凭证月份', '2026 年 9 月', ['certificate']], ['凭证编号', 'REC-HC-2026-09-018', ['certificate']], ['用电匹配', '待人工复查', ['certificate']]],
  },
  api: {
    kind: 'API', file: 'SRM / ERP / MES 数据接口', location: '同步批次 API-2026-1205-0910 · 1,240 条记录',
    title: '业务系统活动数据快照', body: '从 SRM、ERP 与 MES 模拟同步供应商、工厂、物料、批次、产量与能源活动数据。',
    highlight: '接口同步成功；系统记录提供业务活动依据，不自动替代碳核算证据或专家判断。',
    cells: [['供应商法定名称', '华辰新材（苏州）有限公司', ['identity']], ['统一社会信用代码', '91320500…4821', ['credit-code']], ['工厂与归属关系', 'HC-SZ-01 · 苏州高新区', ['factory']], ['产品编码', 'HM-NCM-01 · NCM 高镍系列', ['product-code']], ['工厂产量与批次', '48,300 吨 · 9 个批次', ['production']], ['同步记录', '1,240 条']],
  },
};

const fields = [
  { id: 'identity', category: 'supplier', label: '供应商法定名称', value: '华辰新材（苏州）有限公司', confidence: '99.2%', result: '匹配通过', risk: false, sources: [{ kind: 'API', label: 'SRM 供应商主档', evidenceId: 'api' }, { kind: 'PDF', label: '碳足迹报告 · 第 2 页', evidenceId: 'identity' }] },
  { id: 'credit-code', category: 'supplier', label: '统一社会信用代码', value: '91320500…4821', confidence: '99.0%', result: '主数据匹配', risk: false, sources: [{ kind: 'API', label: 'SRM 供应商主档', evidenceId: 'api' }, { kind: 'PDF', label: '碳足迹报告 · 第 2 页', evidenceId: 'identity' }] },
  { id: 'factory', category: 'supplier', label: '生产工厂与归属关系', value: '苏州高新区 · HC-SZ-01', confidence: '97.6%', result: '工厂映射待抽查', risk: false, sources: [{ kind: 'API', label: 'ERP 工厂主数据', evidenceId: 'api' }, { kind: 'PDF', label: '报告主体 · 第 2 页', evidenceId: 'identity' }] },
  { id: 'product-code', category: 'product', label: '产品系列与材料编码', value: 'NCM 高镍系列 · HM-NCM-01', confidence: '98.4%', result: '主数据匹配', risk: false, sources: [{ kind: 'API', label: 'SRM 产品主档', evidenceId: 'api' }, { kind: 'PDF', label: '碳足迹报告 · 第 6 页', evidenceId: 'unit' }] },
  { id: 'unit', category: 'product', label: '产品与功能单位', value: '高镍正极材料 / 每吨产品', confidence: '98.6%', result: '规则通过', risk: false, sources: [{ kind: 'PDF', label: '碳足迹报告 · 第 6 页', evidenceId: 'unit' }, { kind: 'API', label: 'SRM 产品主档', evidenceId: 'api' }] },
  { id: 'energy', category: 'energy', label: '月度电力与能源活动', value: '购电 12,480 MWh', confidence: '96.4%', result: '规则通过', risk: false, sources: [{ kind: 'XLSX', label: '能源台账 · 2—187 行', evidenceId: 'energy' }, { kind: 'API', label: 'ERP 能源汇总', evidenceId: 'api' }] },
  { id: 'natural-gas', category: 'energy', label: '天然气消耗', value: '86,200 m³', confidence: '95.8%', result: '计量单位已识别', risk: false, sources: [{ kind: 'XLSX', label: '能源台账 · 燃气列', evidenceId: 'energy' }, { kind: 'API', label: 'ERP 能源汇总', evidenceId: 'api' }] },
  { id: 'production', category: 'production', label: '工厂产量与生产批次', value: '48,300 吨 / 9 个批次', confidence: '97.8%', result: '映射已同步', risk: false, sources: [{ kind: 'API', label: 'MES 生产批次快照', evidenceId: 'api' }, { kind: 'PDF', label: '碳足迹报告 · 第 6 页', evidenceId: 'unit' }] },
  { id: 'transport', category: 'carbon', label: '核算边界 / 上游运输', value: '运输活动数据缺失', confidence: '94.1%', result: '高风险 · 待补充数据', risk: true, sources: [{ kind: 'PDF', label: '碳足迹报告 · 第 18 页', evidenceId: 'transport' }] },
  { id: 'factor', category: 'carbon', label: '外购电力排放因子', value: '区域电网 2022 版', confidence: '92.7%', result: '版本适用性待复查', risk: true, sources: [{ kind: 'PDF', label: '碳足迹报告 · 第 24 页', evidenceId: 'factor' }, { kind: 'API', label: '因子主数据版本', evidenceId: 'factor-api' }] },
  { id: 'certificate', category: 'energy', label: '绿电凭证与覆盖期间', value: '凭证覆盖 1—8 月', confidence: '95.3%', result: '需补充 9 月凭证', risk: true, sources: [{ kind: 'PDF', label: '绿电凭证 · 第 5 页', evidenceId: 'certificate' }, { kind: 'XLSX', label: '月度用电 · 9 月', evidenceId: 'energy' }] },
];

const unparsedFields = [
  { id: 'unparsed-transport-mode', category: 'carbon', label: '上游运输方式', value: '未识别', confidence: '—', result: '来源材料未提供', risk: true, parseStatus: 'unparsed', reason: '报告第 18 页说明上游运输活动数据未提供，无法识别运输方式。', suggestion: '请补充公路、铁路、水运或航空等运输方式，并关联材料批次。', sources: [{ kind: 'PDF', label: '碳足迹报告 · 第 18 页（缺失说明）', evidenceId: 'transport' }] },
  { id: 'unparsed-transport-activity', category: 'carbon', label: '运输里程与载重', value: '未识别', confidence: '—', result: '来源材料未提供', risk: true, parseStatus: 'unparsed', reason: '当前报告未提供运输里程、载重或运输量明细，AI 无法提取活动数据。', suggestion: '请按运输批次补充里程与载重 / 运输量；如边界不包含上游运输，由专家记录边界判断依据。', sources: [{ kind: 'PDF', label: '碳足迹报告 · 第 18 页（缺失说明）', evidenceId: 'transport' }] },
];

const fieldStandards = {
  identity: {
    code: 'SUP-LEGAL-NAME-001',
    definition: '登记管理部门核准的法人或其他组织中文全称。供应商主数据以登记主体为对象；集团、子公司、分支机构需按实际登记关系分别建档。',
    type: '字符型', format: 'an..200（字段长度参考数据元规范）', unit: '不适用', period: '主体登记信息发生变更时更新；每个报告批次保留当次名称快照', required: '境内法人或其他组织供应商必填',
    rule: '不得为空；保存登记全称，不以简称替代。以统一社会信用代码区分同名或近似名称主体；简称、曾用名及集团关系作为关联信息保存，不因名称相似自动合并。',
    example: '华辰新材（苏州）有限公司',
    authority: '登记机关登记 / 公示信息为权威来源；SRM 是采购业务主数据，报告名称用于交叉核验。演示数据尚未直连政府登记接口。',
    basis: [
      { label: 'GB/T 36104-2018 数据元 0003：机构名称', url: 'https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=AFD46533E8D7E716DBFC2A05D86CE8C5' },
      { label: 'DB4403/T 176.1-2021 数据元定义与格式参考', url: 'https://amr.sz.gov.cn/attachment/0/806/806274/9772236.pdf#page=9' },
    ],
  },
  'credit-code': {
    code: 'SUP-USCI-001',
    definition: '登记管理部门赋予法人和其他组织的全国唯一、终身不变的身份标识码。它用于识别供应商法律主体，不应用供应商名称或内部供应商号替代。',
    type: '字符型', format: '18 位字符（an18）', unit: '不适用', period: '主体设立时采集；登记信息变更时重新核验；历史值与生效期间留档', required: '境内法人或其他组织必填；境外主体应记录注册地登记识别码及其类型',
    rule: '按统一社会信用代码编码规则校验字符结构及校验位，并与登记机关 / 公示信息核对。SRM、合同与碳报告主体应关联到同一代码；不对境外登记号套用中国代码格式。',
    example: '91320500********4821',
    authority: '境内主体以登记赋码部门数据为权威来源；SRM 和供应商提交材料是业务同步或待核验来源。',
    basis: [
      { label: 'GB 32100-2015：统一社会信用代码编码规则（现行）', url: 'https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=24691C25985C1073D3A7C85629378AC0' },
      { label: 'GB/T 36104-2018 数据元 0001：统一社会信用代码', url: 'https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=AFD46533E8D7E716DBFC2A05D86CE8C5' },
      { label: '组织机构统一社会信用代码管理办法（2026-02-01 起施行）', url: 'https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/fgs/art/2025/art_70644edcbd6349a09dbe2e32e725705d.html' },
    ],
  },
  factory: {
    code: 'SUP-SITE-001',
    definition: '企业内部的生产经营地点及其与供应商法律主体的归属关系。工厂 / 生产经营地址是供应商主体的下级经营地点，不等同于企业注册地址。',
    type: '复合型：供应商主体代码 + 工厂内部编码 + 生产经营地址', format: '主体代码按统一代码规则；内部工厂编码由企业主数据定义；地址为字符型', unit: '不适用', period: '工厂设立、迁址或归属调整时更新；每个核算批次固化地点与主体关系', required: '按工厂归集能源、产量或排放数据时必填',
    rule: '每个工厂绑定一个供应商法律主体和稳定内部编码；注册地址、生产经营地址分别保存。跨工厂活动数据不得因供应商主体相同而合并；分支机构有独立登记代码时另建主体关系。',
    example: '华辰新材（苏州）有限公司 · HC-SZ-01 · 苏州高新区生产基地',
    authority: '经营地址以企业登记 / 备案信息为依据，实际工厂编码和生产地点以 ERP / MES 等受控地点主数据为准；能源和产量记录需回连该工厂。',
    basis: [
      { label: '市场主体登记管理条例实施细则 · 登记事项按主体类型适用', url: 'https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/fgs/art/2023/art_37bd9ff741584f9289394193fe2c3c3a.html' },
      { label: 'DB4403/T 176.1-2021：注册地址与生产经营地址数据元参考', url: 'https://amr.sz.gov.cn/attachment/0/806/806274/9772236.pdf#page=17' },
    ],
    note: '该工厂归属关系是平台 / 企业主数据扩展字段；国家主体登记规范提供法律主体及地址依据，不规定统一的企业内部工厂编码。',
  },
  'product-code': { code: 'PROD-MASTER-001', definition: '采购物料与碳足迹报告产品之间的标准化映射关系。', type: '物料编码 + 产品系列', unit: '—', period: '按产品版本和报告批次维护', required: '必填', rule: '采购物料编码应映射到明确产品系列；变更需留存生效日期和映射版本。', example: 'HM-NCM-01 · NCM 高镍系列' },
  unit: { code: 'PCF-FUNCTION-UNIT-001', definition: '碳足迹核算所对应的产品数量基准，保证排放量与产量使用同一功能单位。', type: '数值 + 单位', unit: '吨合格产品', period: '每份产品碳足迹报告', required: '必填', rule: '功能单位应与报告核算结果、产量数据和采购物料口径一致。', example: '1 吨高镍正极材料' },
  energy: { code: 'ACT-ENERGY-ELEC-001', definition: '报告期内工厂用于生产活动的外购电力总量，可按月份、工厂或产线拆分。', type: '数值（小数）', unit: 'MWh', period: '月度，归集至报告期', required: '必填', rule: '数值须为非负；单位统一换算为 MWh；需与能源台账及 ERP 汇总核对。', example: '12,480 MWh · 2026 年 1—9 月' },
  'natural-gas': { code: 'ACT-ENERGY-GAS-001', definition: '报告期内工厂用于生产活动的天然气消耗量。', type: '数值（小数）', unit: 'm³', period: '月度，归集至报告期', required: '按工厂能源结构适用时必填', rule: '需记录计量单位、月份和工厂；不同热值单位须依据规则换算并保留换算依据。', example: '86,200 m³ · 2026 年 1—9 月' },
  production: { code: 'ACT-PRODUCTION-001', definition: '报告期内与碳排放核算边界对应的合格产品产量，并保留生产批次关联。', type: '数值 + 批次数组', unit: '吨 / 批次', period: '按生产批次归集，按月汇总', required: '必填', rule: '产量须与功能单位、工厂、产品和报告期一致；批次合计应与 MES 汇总量匹配。', example: '48,300 吨 / 9 个批次' },
  transport: { code: 'PCF-ACT-TRANSPORT-001', definition: '生命周期边界内上游运输活动数据，用于核算原材料从来源地至工厂的运输排放。', type: '运输方式 + 距离 + 运输量', unit: '方式、km、t 或 t·km', period: '按运输批次或月度覆盖报告期', required: '边界包含上游运输时必填', rule: '运输活动须覆盖已定义边界；记录运输方式、里程、载重或运输量，并可追溯至台账或凭证。', example: '公路运输 · 312 km · 按材料批次归集' },
  'unparsed-transport-mode': { code: 'PCF-TRANSPORT-MODE-001', definition: '原料从供应商生产地点到采购方工厂运输时采用的运输方式。', type: '枚举 / 多值（按运输段记录）', unit: '公路、铁路、水运、航空等', period: '按运输批次或报告期归集', required: '产品系统边界包含上游运输时必填', rule: '每条运输记录应关联材料批次、起讫地点和运输方式；多式联运应拆分运输段。', example: '批次 HC-NCM-2026-09 · 公路运输' },
  'unparsed-transport-activity': { code: 'PCF-TRANSPORT-ACTIVITY-001', definition: '核算边界内运输距离及货物质量，用于形成吨公里等运输活动量。', type: '数值（距离）+ 数值（载重 / 运输量）', unit: 'km、t 或 t·km', period: '按运输批次覆盖报告期', required: '产品系统边界包含上游运输时必填', rule: '距离、载重或运输量须有单位和起讫地点，能追溯到运输台账、物流单据或系统记录。', example: '312 km · 18.5 t · 按批次归集' },
  factor: { code: 'PCF-FACTOR-ELEC-001', definition: '将外购电力活动量转换为温室气体排放量所用的区域电网排放因子。', type: '数值 + 区域 + 版本 + 生效日期', unit: 'kgCO₂e / kWh', period: '按报告期适用的有效版本', required: '存在外购电力时必填', rule: '因子来源、区域、批准状态和有效期须覆盖报告期；替换版本后重算所有受影响字段。', example: '区域电网因子 · 报告引用 2022 版 · 待人工复查' },
  certificate: { code: 'REC-COVERAGE-001', definition: '绿电凭证可匹配并用于抵扣的用电月份、数量及凭证主体关系。', type: '月份区间 + 电量 + 凭证编号', unit: '月、MWh', period: '按报告期逐月匹配', required: '申请绿电抵扣时必填', rule: '凭证期间须覆盖抵扣月份；凭证主体、用电主体、凭证数量与月度用电记录须一致。', example: '凭证覆盖 2026 年 1—8 月；报告期至 9 月' },
};

const fieldCategories = [
  { id: 'all', label: '全部数据', description: '按供应商、产品、能源、生产和碳核算对象查看字段；同一业务对象可关联多种来源。' },
  { id: 'supplier', label: '供应商数据', description: '供应商名称、统一社会信用代码、主体与工厂关系等；可来自 SRM 主数据 API，也可从报告中交叉核对。' },
  { id: 'product', label: '产品数据', description: '产品类别、型号和功能单位等；可从产品主数据 API 读取，并与碳足迹报告中的产品定义核对。' },
  { id: 'energy', label: '电力与能源', description: '购电、燃料活动量及绿电凭证；能源台账常来自 Excel，凭证来自 PDF，期间也可与系统用电记录核对。' },
  { id: 'production', label: '生产与批次', description: '工厂产量、生产批次和报告期关联；通常来自 MES / ERP API，并与报告口径匹配。' },
  { id: 'carbon', label: '碳核算与边界', description: '生命周期边界、运输活动和排放因子版本；缺项先整理补件建议，适用性由人工复查。' },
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
        <header class="data-dictionary-header"><div><span>DATA STANDARD DICTIONARY · V1.4</span><h2 id="data-dictionary-title">数据标准字典</h2><p>${field.label} · 平台字段编码 ${standard.code}</p></div><button type="button" class="data-dictionary-close" data-action="close-data-dictionary" aria-label="关闭">×</button></header>
        <div class="data-dictionary-content">
          <p class="data-dictionary-definition">${standard.definition}</p>
          <dl class="data-dictionary-meta"><div><dt>数据类型</dt><dd>${standard.type}</dd></div>${standard.format ? `<div><dt>数据格式</dt><dd>${standard.format}</dd></div>` : ''}<div><dt>计量单位</dt><dd>${standard.unit}</dd></div><div><dt>采集频率 / 期间</dt><dd>${standard.period}</dd></div><div><dt>必填要求</dt><dd>${standard.required}</dd></div></dl>
          ${standard.authority ? `<section class="data-dictionary-authority"><h3>权威源与业务来源</h3><p>${standard.authority}</p></section>` : ''}
          <section class="data-dictionary-rule"><h3>校验规则</h3><p>${standard.rule}</p></section>
          <section class="data-dictionary-example"><h3>示例值</h3><p>${standard.example}</p></section>
          ${standard.basis ? `<section class="data-dictionary-basis"><h3>标准依据</h3>${standard.basis.map((item) => `<a href="${item.url}" target="_blank" rel="noopener noreferrer">${item.label}<span>↗</span></a>`).join('')}${standard.note ? `<p>${standard.note}</p>` : ''}</section>` : ''}
          <section class="data-dictionary-sources"><h3>字段来源与追溯</h3><p>当前字段可由不同来源提供或交叉核对。点击来源可查看原始页码、工作表或系统接口快照。</p><div>${field.sources.map((source) => `<button type="button" class="field-source-link" data-action="select-field-source" data-field-id="${field.id}" data-evidence="${source.evidenceId}"><i class="source-type-label ${source.kind.toLowerCase()}">${source.kind}</i>${source.label}</button>`).join('')}</div></section>
        </div>
        <footer class="data-dictionary-footer"><span>平台字典版本 · V1.4 · 更新于 2026-12-06；平台编码不替代引用的国家 / 地方标准编码。</span><button type="button" class="button button-secondary" data-action="close-data-dictionary">关闭</button></footer>
      </section>
    </div>
  `;
}

export function renderEvidencePanel({ activeEvidence = 'transport', activeFieldId = '', activeCategory = 'all', dictionaryFieldId = '', readOnly = false, fieldOverrides = {}, editingFieldId = '', fieldParseStatus = 'unparsed' } = {}) {
  const active = evidenceSources[activeEvidence] || evidenceSources.transport;
  const selectedField = activeFieldId || evidenceToField[activeEvidence] || activeEvidence.replace('-supplement', '');
  const isSupplement = activeEvidence.endsWith('-supplement');
  const sourceFields = fieldParseStatus === 'unparsed' ? unparsedFields : fields;
  const category = fieldCategories.find((item) => item.id === activeCategory) || fieldCategories[0];
  const displayedFields = sourceFields.filter((field) => activeCategory === 'all' || field.category === activeCategory).map((field) => {
    if (!isSupplement || field.id !== selectedField) return field;
    const updates = {
      transport: { value: '运输数据已补充 · 312 km / 批次', confidence: '待复验', result: '供应商已补件', risk: false, sources: [{ kind: 'XLSX', label: '运输活动补充台账', evidenceId: 'transport-supplement' }] },
      factor: { value: '区域电网批准版本 · 2025 版', confidence: '待复验', result: '供应商已补件', risk: false, sources: [{ kind: 'PDF', label: '电力因子备案说明', evidenceId: 'factor-supplement' }] },
      certificate: { value: '已补交 2026 年 9 月凭证', confidence: '待复验', result: '供应商已补件', risk: false, sources: [{ kind: 'PDF', label: '9 月绿电凭证', evidenceId: 'certificate-supplement' }] },
    };
    return { ...field, ...updates[selectedField] };
  }).map((field) => fieldOverrides[field.id] ? { ...field, value: fieldOverrides[field.id].value, manualOverride: fieldOverrides[field.id] } : field);
  const categoriesForStatus = fieldCategories.filter((item) => item.id === 'all' || sourceFields.some((field) => field.category === item.id));
  const categoryTabs = categoriesForStatus.map((item) => {
    const count = item.id === 'all' ? sourceFields.length : sourceFields.filter((field) => field.category === item.id).length;
    const firstField = item.id === 'all' ? null : sourceFields.find((field) => field.category === item.id);
    return `<button class="filter-chip ${item.id === category.id ? 'active' : ''}" data-action="select-data-category" data-category="${item.id}" data-first-field="${firstField?.id || ''}" data-first-evidence="${firstField?.sources[0].evidenceId || ''}" aria-current="${item.id === category.id ? 'true' : 'false'}">${item.label}<small>${count}</small></button>`;
  }).join('');
  const dictionaryField = [...fields, ...unparsedFields].find((field) => field.id === dictionaryFieldId);
  const categoryDescription = fieldParseStatus === 'unparsed' && category.id === 'all'
    ? '以下字段未能从当前来源材料中提取；查看缺失依据后，可补充来源或由专家录入并说明。'
    : category.description;
  return `
    <div class="evidence-layout">
      <section class="document-preview" aria-label="供应商材料证据预览">
        <div class="document-toolbar"><strong><i class="source-type-label ${active.kind.toLowerCase()}">${active.kind}</i>${active.file}</strong><span>${active.location}</span></div>
        <div class="document-page">
          <p class="doc-kicker">${active.kind === 'API' ? 'SYSTEM RECORD SNAPSHOT' : active.kind === 'XLSX' ? 'WORKBOOK EXTRACT' : 'SUPPLIER CARBON DATA · SOURCE EVIDENCE'}</p>
          <h3>${active.title}</h3>
          <p>${active.body}</p>
          <p class="evidence-highlight">${active.highlight}</p>
          <div class="doc-table">${active.cells.map(([label, value, fieldIds = []]) => {
            const located = fieldIds.includes(selectedField);
            return `<div class="doc-table-row ${located ? 'evidence-target-active' : ''}" ${located ? 'data-evidence-target="true" tabindex="-1"' : ''}><span>${label}</span><strong>${value}</strong>${located ? `<small>已定位字段 · ${[...fields, ...unparsedFields].find((field) => field.id === selectedField)?.label || ''}</small>` : ''}</div>`;
          }).join('')}</div>
          <div class="source-provenance"><span>供应商：华辰新材</span><span>批次：${isSupplement ? 'HC-2026-09 补件包' : 'HC-2026-09-PCF'}</span><span>状态：${isSupplement ? '供应商新提交材料 · 待人工复查' : '原始依据保留，可回溯'}</span></div>
        </div>
      </section>
      <section class="field-panel">
        <div class="panel-heading"><div class="field-panel-heading"><h3>结构化字段与来源定位</h3></div><span>关键字段 ${fieldParseStatus === 'parsed' ? '28 / 30' : '2 / 30'}</span></div>
        <p class="field-panel-intro">${fieldParseStatus === 'parsed' ? '点击字段卡片可定位左侧来源位置；识别率低于 95% 的字段会标记并建议人工复核。可手动修正字段值，系统保留原识别值、修正说明与来源记录。' : '当前未识别的 2 项均为上游运输活动字段：报告说明未提供相关明细，因此 AI 无法提取。未识别不代表数值为 0，也不代表系统核验通过。'}</p>
        <nav class="field-parse-status-tabs" aria-label="AI 解析状态" role="tablist">
          <button id="parse-tab-parsed" type="button" class="field-parse-tab ${fieldParseStatus === 'parsed' ? 'active parsed' : ''}" role="tab" aria-selected="${fieldParseStatus === 'parsed'}" aria-controls="parsed-field-results" data-action="select-field-parse-status" data-parse-status="parsed" data-first-field="${fields[0].id}" data-first-evidence="${fields[0].sources[0].evidenceId}"><span>AI 已解析</span><small>28 个字段</small></button>
          <button id="parse-tab-unparsed" type="button" class="field-parse-tab ${fieldParseStatus === 'unparsed' ? 'active unparsed' : ''}" role="tab" aria-selected="${fieldParseStatus === 'unparsed'}" aria-controls="parsed-field-results" data-action="select-field-parse-status" data-parse-status="unparsed" data-first-field="${unparsedFields[0].id}" data-first-evidence="${unparsedFields[0].sources[0].evidenceId}"><span>AI 未识别</span><small>2 个字段</small></button>
        </nav>
        ${fieldParseStatus === 'unparsed' ? '<div class="unparsed-field-summary"><strong>未识别原因</strong><span>报告第 18 页缺少运输方式、里程与载重 / 运输量；请补交运输台账，或由专家确认产品系统边界是否包含上游运输。</span></div>' : ''}
        <nav class="data-category-tabs" aria-label="字段业务分类">${categoryTabs}</nav>
        <p class="data-category-description">${categoryDescription}</p>
        <div class="parsed-field-list" id="parsed-field-results" role="tabpanel" aria-labelledby="parse-tab-${fieldParseStatus}">${displayedFields.map((field) => {
          const lowConfidence = Number.parseFloat(field.confidence) < 95;
          const isEditing = editingFieldId === field.id;
          const confidenceClass = lowConfidence ? ' low-confidence' : '';
          const manualOverride = field.manualOverride;
          const aiOriginalValue = manualOverride?.aiOriginalValue ?? field.value;
          const resolvedResult = manualOverride ? field.parseStatus === 'unparsed' ? '人工已补录 · 待复核' : '人工已修正' : field.result;
          return `
          <article class="parsed-field ${field.risk ? 'field-risk' : ''}${confidenceClass} ${field.id === selectedField ? 'active' : ''}${isEditing ? ' editing' : ''}" aria-current="${field.id === selectedField ? 'true' : 'false'}">
            <button type="button" class="parsed-field-locator" data-action="select-field-card" data-field-id="${field.id}" data-evidence="${field.sources[0].evidenceId}" aria-label="定位${field.label}在${field.sources[0].label}中的来源位置" title="点击定位左侧来源字段"></button>
            <span class="parsed-field-main"><small>${field.label}</small><strong>${escapeHtml(field.value)}</strong><em>${fieldCategories.find((item) => item.id === field.category)?.label}</em><span class="field-source-links">${field.sources.map((source) => `<button class="field-source-link" data-action="select-field-source" data-field-id="${field.id}" data-evidence="${source.evidenceId}"><i class="source-type-label ${source.kind.toLowerCase()}">${source.kind}</i>${source.label}</button>`).join('')}</span></span>
            <span class="parsed-field-result">${field.parseStatus === 'unparsed' ? '<em class="field-unparsed-tag">AI 未识别</em>' : `<b class="field-recognition-rate ${lowConfidence ? 'low' : ''}"><small>AI 识别率</small>${field.confidence}</b>${lowConfidence ? '<em class="field-low-confidence">低识别率 · 建议复核</em>' : ''}`}<small>${resolvedResult}</small><button class="text-button" data-action="open-data-dictionary" data-field-id="${field.id}">查看数据依据 →</button><button class="text-button field-edit-trigger" data-action="start-edit-field" data-field-id="${field.id}" data-evidence="${field.sources[0].evidenceId}">${field.parseStatus === 'unparsed' ? '人工补录' : manualOverride ? '再次修改' : '手动修正'}</button></span>
            ${field.parseStatus === 'unparsed' ? `<div class="field-unparsed-detail"><strong>未识别原因</strong><span>${field.reason}</span><strong>处理建议</strong><span>${field.suggestion}</span></div>` : ''}
            ${manualOverride ? `<div class="field-manual-revision"><strong>${field.parseStatus === 'unparsed' ? '人工补录留痕' : '人工修正留痕'}</strong><span>${field.parseStatus === 'unparsed' ? 'AI 解析状态：未提取' : `AI 原识别值：${escapeHtml(manualOverride.aiOriginalValue ?? manualOverride.priorValue)}`}</span><span>修正说明：${escapeHtml(manualOverride.reason)}</span><small>修改人：演示用户 · ${escapeHtml(new Date(manualOverride.updatedAt).toLocaleString('zh-CN'))}</small></div>` : ''}
            ${isEditing ? `<form class="parsed-field-edit-form" data-field-editor data-field-id="${field.id}" data-evidence="${field.sources[0].evidenceId}" data-ai-original-value="${escapeHtml(aiOriginalValue)}"><label class="expert-edit-label">${field.parseStatus === 'unparsed' ? '补录字段值' : '修正字段值'}<input name="value" value="${escapeHtml(field.value)}" autocomplete="off" required></label><label class="expert-edit-label">${field.parseStatus === 'unparsed' ? '补充依据 / 录入说明' : '修正说明'}<textarea name="reason" rows="2" placeholder="${field.parseStatus === 'unparsed' ? '填写数据来源、报告期和批次依据' : '说明与原始依据的差异，以及本次修正原因'}" required></textarea></label><div class="field-edit-footer"><small>原始文件与 AI 识别状态会保留，本次只修改结构化字段。</small><div><button type="button" class="button button-quiet" data-action="cancel-edit-field">取消</button><button type="submit" class="button button-primary">${field.parseStatus === 'unparsed' ? '保存补录' : '保存修正'}</button></div></div></form>` : ''}
          </article>
        `;
        }).join('')}</div>
        <div class="field-boundary-note"><strong>处理边界</strong><small>AI 负责提取与定位；规则标记风险并给出处理建议；人工判断是否补件、是否满足关闭条件，以及边界与因子是否适用。</small></div>
      </section>
    </div>
    ${renderDataDictionary(dictionaryField)}
  `;
}
