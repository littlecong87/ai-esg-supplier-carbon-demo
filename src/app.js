import { createInitialDemoState } from './domain/demo-state.js';
import { parseRoute, navigate } from './router.js';
import { renderLanding } from './views/landing.js';
import { renderAppShell, renderModulePlaceholder } from './components/app-shell.js';

const root = document.querySelector('#app');
let state = createInitialDemoState();
let hasSession = sessionStorage.getItem('ai-esg-demo-session') === 'active';

function markSession() {
  hasSession = true;
  sessionStorage.setItem('ai-esg-demo-session', 'active');
}

export function renderApp(target, route, currentState) {
  if (route.name === 'landing') {
    target.innerHTML = renderLanding();
    document.body.className = 'landing-page';
    return;
  }

  document.body.className = 'product-page';
  const module = route.name === 'system' ? route.module : 'dashboard';
  const content = route.name === 'tour'
    ? renderModulePlaceholder('dashboard').replace('该模块将在完整系统中展示与引导演示一致的业务状态。', `引导演示第 ${route.step} 步即将呈现。`)
    : renderModulePlaceholder(module);
  target.innerHTML = renderAppShell({
    activeModule: module,
    content,
    readOnlySnapshot: route.readOnlySnapshot,
    state: currentState,
  });
}

function renderCurrentRoute() {
  const route = parseRoute(window.location.hash, { hasSession });
  renderApp(root, route, state);
}

document.addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;

  if (action === 'start-tour') {
    markSession();
    state = createInitialDemoState();
    navigate('tour/1');
  }
  if (action === 'explore-system') {
    markSession();
    navigate('system/dashboard');
  }
  if (action === 'toggle-menu') {
    document.querySelector('.sidebar')?.classList.toggle('open');
  }
});

window.addEventListener('hashchange', renderCurrentRoute);
renderCurrentRoute();

