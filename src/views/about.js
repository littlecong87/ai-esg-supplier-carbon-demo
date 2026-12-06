export function renderAbout() {
  return `
    <section class="system-view about-view">
      <div class="view-heading"><div><p class="eyebrow">PRODUCT CASE STUDY</p><h1>作品说明</h1><p>基于 V6 业务方案，聚焦一个核心论点与一条落地链路。</p></div><button class="button button-primary" data-action="start-tour">开始完整体验</button></div>
      <div class="about-hero"><div><span>方案核心论点</span><h2>AI 的业务价值，是让经核验的供应商碳数据进入采购决策与整改闭环。</h2></div><p>以供应商产品碳足迹为首个落地场景：汇集 PDF、Excel 和 SRM / ERP / MES / EMS 等系统 API 数据，由 AI 归集提取并定位问题，经规则校验和专家确认后形成可信指标，再用于供应商绩效、采购评审和整改。</p></div>
      <div class="about-grid"><article><span>数据来源</span><h3>多源材料统一接入</h3><p>供应商门户、PDF 报告、扫描件、Excel 台账、能源账单、凭证及内部业务系统数据。</p></article><article><span>可信形成</span><h3>AI 提取，规则与专家把关</h3><p>字段可回到原始证据；口径、边界、因子和凭证经校验与复核后，才形成可用指标。</p></article><article><span>业务价值</span><h3>数据进入采购和整改</h3><p>用效率、业务采纳、整改关闭和同口径碳变化验证效果，不把口径修正当作减排。</p></article></div>
      <section class="production-path"><div><span>试点实施路径</span><h3>三阶段验证</h3></div><ol><li><strong>第一阶段 · 试点准备与基线确认</strong><span>明确样本、数据授权、指标口径和人工核验基线</span></li><li><strong>第二阶段 · 数据接入与可信核验</strong><span>接入多源数据，完成 AI 解析、规则校验与专家复核</span></li><li><strong>第三阶段 · 业务验证与扩围评估</strong><span>并行验证采购、整改和绩效应用，再评估扩展范围</span></li></ol></section>
      <p class="disclaimer-panel">说明：本页面为高聪个人概念验证作品，使用虚构供应商与模拟数据，非宁德时代官方系统或正式业务数据。</p>
    </section>
  `;
}

