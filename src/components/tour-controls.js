import { canAdvance } from '../domain/demo-state.js';

const stepNames = ['材料接入', 'AI 解析', '风险处理', '人工复查', '采购评审', '价值追踪'];

export function renderTourProgress(step) {
  return `
    <nav class="tour-progress" aria-label="演示进度">
      ${stepNames.map((name, index) => {
        const number = index + 1;
        const status = number === step ? 'current' : number < step ? 'done' : '';
        return `<div class="tour-progress-item ${status}"><span>${number}</span><small>${name}</small></div>`;
      }).join('')}
    </nav>
  `;
}

export function renderTourControls(step, state, { readOnly = false, guide = null } = {}) {
  const advance = canAdvance({ ...state, currentStep: step });
  const nextFocused = guide?.target === 'tour-next' ? ' data-guide-focus="true"' : '';
  const exploreFocused = guide?.target === 'explore-system' ? ' data-guide-focus="true"' : '';
  return `
    <div class="tour-actions">
      <div>
        <button class="button button-quiet" data-action="tour-exit">退出演示</button>
        <button class="button button-quiet" data-action="tour-restart">重新开始</button>
      </div>
      <div>
        ${step > 1 ? '<button class="button button-secondary" data-action="tour-previous">上一步</button>' : ''}
        ${readOnly ? '<button class="button button-primary" data-action="tour-restart">从头亲自体验</button>' : step < 6 ? `<button class="button button-primary" data-action="tour-next"${nextFocused} ${advance ? '' : 'disabled'}>下一步</button>` : `<a class="button button-primary" href="#/system/dashboard"${exploreFocused}>继续自由探索</a>`}
      </div>
    </div>
  `;
}

