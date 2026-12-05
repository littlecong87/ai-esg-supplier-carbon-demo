const labels = {
  dashboard: '经营驾驶舱',
  suppliers: '供应商数据',
  'ai-validation': 'AI 核验中心',
  'expert-review': '专家复核台',
  procurement: '绿色采购评审',
  remediation: '整改与价值追踪',
  about: '作品说明',
};

export function renderAppShell({ activeModule, content, readOnlySnapshot = false }) {
  return `
    <div class="product-layout">
      <aside class="sidebar">
        <a class="product-brand" href="#/">
          <span class="brand-mark">GC</span>
          <span><strong>Carbon Trust AI</strong><small>高聪 · 产品概念验证</small></span>
        </a>
        <nav class="side-nav" aria-label="产品模块">
          ${Object.entries(labels).map(([id, label]) => `
            <a href="#/system/${id}" class="${activeModule === id ? 'active' : ''}"><span>${label}</span></a>
          `).join('')}
        </nav>
        <div class="sidebar-foot">
          <span class="prototype-pill dark">模拟数据</span>
          <button class="button button-side" data-action="start-tour">重新体验演示</button>
        </div>
      </aside>
      <div class="product-main">
        <header class="product-topbar">
          <button class="mobile-menu" data-action="toggle-menu" aria-label="打开产品导航">菜单</button>
          <div><strong>${labels[activeModule] || '产品系统'}</strong><small>AI 驱动供应商碳数据可信治理</small></div>
          <a class="button button-quiet" href="#/">返回作品介绍</a>
        </header>
        ${readOnlySnapshot ? `
          <div class="snapshot-banner"><strong>示例快照</strong><span>这是可独立阅读的演示状态。若要亲自完成流程，请从头开始体验。</span><button data-action="start-tour">从头开始体验</button></div>
        ` : ''}
        <div class="product-content">${content}</div>
      </div>
    </div>
  `;
}

export function renderModulePlaceholder(module) {
  return `
    <section class="module-placeholder">
      <p class="eyebrow">PRODUCT MODULE</p>
      <h1>${labels[module] || '产品模块'}</h1>
      <p>该模块将在完整系统中展示与引导演示一致的业务状态。</p>
      <button class="button button-primary" data-action="start-tour">先体验 3 分钟业务闭环</button>
    </section>
  `;
}

