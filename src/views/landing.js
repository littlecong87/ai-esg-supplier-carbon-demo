import { demoData } from '../data/demo-data.js';

const valueCards = [
  { label: '核验效率', value: '人工工时降低 50%+', type: '建议试点目标', note: '以同类材料人工基线对比' },
  { label: '数据可信', value: '关键字段完整率 95%+', type: '建议试点目标', note: '结果可追溯到原始证据' },
  { label: '业务采纳', value: '进入采购评审', type: '待业务确认', note: '记录真实引用，不自动决策' },
  { label: '整改闭环', value: '责任到人、按期复验', type: '演示模拟流程', note: '同口径追踪整改前后变化' },
];

export function renderLanding() {
  return `
    <header class="landing-nav">
      <a class="brand" href="#/" aria-label="返回作品首页">
        <span class="brand-mark">GC</span>
        <span><strong>高聪 · AI 产品作品</strong><small>AI + ESG Product Demo</small></span>
      </a>
      <div class="nav-actions">
        <span class="prototype-pill">概念验证 · 模拟数据</span>
        <button class="button button-quiet" data-action="explore-system">自由探索系统</button>
      </div>
    </header>

    <section class="hero shell">
      <div class="hero-copy">
        <p class="eyebrow">AI × ESG × SUPPLIER CARBON DATA</p>
        <h1>让供应商碳数据，真正进入采购决策与整改闭环</h1>
        <p class="hero-lead">供应商材料分散、核算口径不一，碳结果往往停留在报告里。本方案用 AI 提取与定位证据，用规则发现异常，由专家复核后形成可信指标，再嵌入采购评审和供应商整改。</p>
        <div class="hero-actions">
          <button class="button button-primary" data-action="start-tour">开始 3 分钟体验</button>
          <button class="button button-secondary" data-action="explore-system">查看完整产品</button>
        </div>
        <p class="trust-note"><strong>人机边界：</strong>AI 不替代正式碳核算、专家判断或采购结论。</p>
      </div>
      <div class="hero-visual" aria-label="从数据材料到业务价值的产品链路">
        <div class="visual-header">
          <span>华辰新材 · 高镍正极材料</span>
          <span class="status status-warning">3 项待复核</span>
        </div>
        <div class="data-stack">
          ${demoData.scenario.files.map((file) => `
            <div class="file-row"><span class="file-type">${file.type || file.name.split('.').pop()}</span><span>${file.name}</span><strong>${file.status === 'synced' ? '已同步' : '已解析'}</strong></div>
          `).join('')}
        </div>
        <div class="signal-card">
          <span>AI + 规则校验</span>
          <strong>运输缺失 · 因子过期 · 凭证错期</strong>
        </div>
        <div class="decision-row">
          <div><small>专家复核</small><strong>高风险 100% 人审</strong></div>
          <div><small>业务结果</small><strong>进入采购评审</strong></div>
        </div>
      </div>
    </section>

    <section class="value-section shell" aria-labelledby="value-title">
      <div class="section-intro">
        <div><p class="eyebrow">BUSINESS VALUE</p><h2 id="value-title">价值不在“多生成一份报告”</h2></div>
        <p>价值来自可信数据是否被业务使用：核验节省多少工时、采购是否采纳、整改是否按期关闭，以及同口径碳绩效是否改善。</p>
      </div>
      <div class="value-grid">
        ${valueCards.map((card) => `
          <article class="value-card">
            <span>${card.label}</span>
            <strong>${card.value}</strong>
            <small>${card.type}</small>
            <p>${card.note}</p>
          </article>
        `).join('')}
      </div>
    </section>

    <section class="journey-section">
      <div class="shell">
        <div class="section-intro compact">
          <div><p class="eyebrow">SELF-GUIDED JOURNEY</p><h2>一条能独立看懂的业务故事线</h2></div>
          <button class="button button-primary" data-action="start-tour">进入引导演示</button>
        </div>
        <ol class="journey-line">
          <li><span>材料接入</span><strong>三类供应商材料</strong></li>
          <li><span>AI 核验</span><strong>字段提取与证据定位</strong></li>
          <li><span>规则校验</span><strong>发现三项数据风险</strong></li>
          <li><span>专家复核</span><strong>补件、复验、指标放行</strong></li>
          <li><span>采购评审</span><strong>显式引用可信结果</strong></li>
          <li><span>价值追踪</span><strong>效率、采纳与整改闭环</strong></li>
        </ol>
      </div>
    </section>

    <footer class="landing-footer shell">
      <div><strong>${demoData.project.title}</strong><p>${demoData.project.context}</p></div>
      <p>本页面为高聪个人产品概念验证作品，使用虚构供应商与模拟数据，非宁德时代官方系统。</p>
    </footer>
  `;
}

