export function renderAbout() {
  return `
    <section class="system-view about-view">
      <div class="view-heading"><div><p class="eyebrow">PRODUCT CASE STUDY</p><h1>作品说明</h1><p>一套从业务问题、产品流程到价值验证的 AI + ESG 产品概念验证。</p></div><button class="button button-primary" data-action="start-tour">开始完整体验</button></div>
      <div class="about-hero"><div><span>高聪 · AI 产品作品</span><h2>AI 的价值不是更快生成 ESG 报告，而是让可信数据进入决策并产生可验证结果。</h2></div><p>本作品基于供应商产品碳足迹场景，展示如何把 AI 解析能力、确定性规则、专家复核、采购评审和整改跟踪组合成一个可落地的产品闭环。</p></div>
      <div class="about-grid"><article><span>我解决的问题</span><h3>数据和业务脱节</h3><p>供应商碳数据来自多种材料，口径、因子和凭证质量不一，核算结果很难直接进入采购流程。</p></article><article><span>我的产品设计</span><h3>可信数据工作流</h3><p>把 AI、规则与人工责任分层，让每个字段有来源、每个异常有处理、每次采纳有记录。</p></article><article><span>我的价值验证</span><h3>业务行为而非模型指标</h3><p>用工时、覆盖率、采购采纳率、整改关闭率和同口径碳变化检验产品价值。</p></article></div>
      <section class="production-path"><div><span>从 Demo 到生产系统</span><h3>三阶段实施计划</h3></div><ol><li><strong>第一阶段 · 可信数据闭环</strong><span>接入供应商材料，完成 AI 提取、规则校验、专家复核与指标放行</span></li><li><strong>第二阶段 · 业务协同落地</strong><span>连接 SRM 与采购评审，建立权限、审计、引用记录和整改协同机制</span></li><li><strong>第三阶段 · 规模化运营</strong><span>扩展 ERP、MES/EMS 与碳模型，持续运营规则、因子版本、badcase 和价值指标</span></li></ol></section>
      <p class="disclaimer-panel">说明：本页面为高聪个人概念验证作品，使用虚构供应商与模拟数据，非宁德时代官方系统或正式业务数据。</p>
    </section>
  `;
}

