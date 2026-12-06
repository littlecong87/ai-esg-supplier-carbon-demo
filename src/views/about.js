export function renderAbout() {
  return `
    <section class="system-view about-view">
      <div class="view-heading"><div><p class="eyebrow">PRODUCT CASE STUDY</p><h1>作品说明</h1><p>从多源数据治理与人工核验，到采购应用、整改追踪和业务价值验证。</p></div><button class="button button-primary" data-action="start-tour">开始完整体验</button></div>
      <div class="about-hero"><div><span>方案核心论点</span><h2>AI 将分散的供应商 ESG 数据转化为可信指标，支撑准入、绩效评估、采购决策与整改。</h2></div><p>以供应商产品碳足迹为首个落地场景：接入门户、PDF / Excel、能源账单、绿电凭证及经授权的 SRM / ERP / MES / EMS 数据。AI 负责归集、字段提取与来源定位；经规则校验和专家确认后，形成供应商碳强度与数据质量指标，再嵌入供应商准入、绩效、采购评审和整改流程。</p></div>
      <div class="about-grid"><article><span>数据来源</span><h3>多源 ESG 材料统一接入</h3><p>按供应商、工厂、材料和报告期归集门户材料、PDF / 扫描件、Excel 台账、能源账单、绿电凭证及经授权的业务系统数据。</p></article><article><span>可信形成</span><h3>AI 提取，规则与专家共同核验</h3><p>字段可回到原始证据；按统一口径核对边界、活动数据、排放因子和凭证，异常由专家确认。未核验数据不进入正式核算和业务评审。</p></article><article><span>价值验证</span><h3>从业务采纳到整改闭环</h3><p>用提取准确率、核验工时、采购采纳、整改按期关闭及同口径碳绩效变化验证效果，不把数据口径修正当作减排。</p></article></div>
      <section class="production-path"><div><span>试点实施路径</span><h3>三阶段验证</h3></div><ol><li><strong>第一阶段 · 试点准备与基线确认</strong><span>明确样本、数据授权、指标口径和人工核验基线</span></li><li><strong>第二阶段 · 数据接入与可信核验</strong><span>接入多源数据，完成 AI 解析、规则校验与专家复核</span></li><li><strong>第三阶段 · 业务验证与扩围评估</strong><span>并行验证采购、整改和绩效应用，再评估扩展范围</span></li></ol></section>
      <p class="disclaimer-panel">说明：本页面为高聪个人概念验证作品，使用虚构供应商与模拟数据，非宁德时代官方系统或正式业务数据。</p>
    </section>
  `;
}

