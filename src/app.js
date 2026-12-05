import { createInitialDemoState, createReadOnlySnapshot, transitionDemo } from './domain/demo-state.js';
import { parseRoute, navigate } from './router.js';
import { renderLanding } from './views/landing.js';
import { renderTour } from './views/tour.js';
import { renderAppShell, renderModulePlaceholder } from './components/app-shell.js';
import { getModule } from './views/module-registry.js';

const root = document.querySelector('#app');
function loadState() {
  try {
    return JSON.parse(sessionStorage.getItem('ai-esg-demo-state')) || createInitialDemoState();
  } catch {
    return createInitialDemoState();
  }
}

let state = loadState();
let hasSession = sessionStorage.getItem('ai-esg-demo-session') === 'active';
const uiState = {
  supplierFilter: '全部',
  selectedSupplier: 'supplier-huachen',
  remediationClosed: false,
};

function markSession() {
  hasSession = true;
  sessionStorage.setItem('ai-esg-demo-session', 'active');
}

function saveState() {
  sessionStorage.setItem('ai-esg-demo-state', JSON.stringify(state));
}

function applyAction(action) {
  state = transitionDemo(state, action);
  saveState();
  renderCurrentRoute();
}

export function renderApp(target, route, currentState) {
  if (route.name === 'landing') {
    target.innerHTML = renderLanding();
    document.body.className = 'landing-page';
    return;
  }

  document.body.className = 'product-page';
  const module = route.name === 'system' ? route.module : ['suppliers', 'ai-validation', 'ai-validation', 'expert-review', 'procurement', 'remediation'][route.step - 1];
  const displayState = route.readOnlySnapshot ? createReadOnlySnapshot(route.step || 1) : currentState;
  const content = route.name === 'tour'
    ? renderTour(route.readOnlySnapshot ? route.step : currentState.currentStep, displayState, { readOnly: route.readOnlySnapshot })
    : getModule(module).render(displayState, { readOnly: route.readOnlySnapshot, uiState });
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
    saveState();
    navigate('tour/1');
  }
  if (action === 'explore-system') {
    markSession();
    navigate('system/dashboard');
  }
  if (action === 'toggle-menu') {
    document.querySelector('.sidebar')?.classList.toggle('open');
  }
  if (action === 'resume-tour') {
    markSession();
    state = transitionDemo(state, { type: 'RESUME_TOUR' });
    saveState();
    navigate(`tour/${state.currentStep}`);
  }
  if (action === 'filter-suppliers') {
    uiState.supplierFilter = event.target.closest('[data-filter]').dataset.filter;
    renderCurrentRoute();
  }
  if (action === 'select-supplier') {
    uiState.selectedSupplier = event.target.closest('[data-id]').dataset.id;
    renderCurrentRoute();
  }
  if (action === 'open-validation') navigate('system/ai-validation');
  if (action === 'mark-remediation') {
    uiState.remediationClosed = true;
    renderCurrentRoute();
  }
  if (action === 'complete-step') applyAction({ type: 'COMPLETE_STEP_ACTION', step: Number(event.target.closest('[data-step]').dataset.step) });
  if (action === 'confirm-anomaly') applyAction({ type: 'CONFIRM_ANOMALY', id: event.target.closest('[data-id]').dataset.id });
  if (action === 'request-supplement') applyAction({ type: 'REQUEST_SUPPLEMENT' });
  if (action === 'complete-supplement') applyAction({ type: 'COMPLETE_SUPPLEMENT' });
  if (action === 'verify-supplement') applyAction({ type: 'VERIFY_SUPPLEMENT', id: event.target.closest('[data-id]').dataset.id });
  if (action === 'release-metrics') applyAction({ type: 'RELEASE_METRICS' });
  if (action === 'cite-in-review') applyAction({ type: 'CITE_IN_REVIEW' });
  if (action === 'tour-next') {
    state = transitionDemo(state, { type: 'NEXT_STEP' });
    saveState();
    navigate(`tour/${state.currentStep}`);
  }
  if (action === 'tour-previous') {
    state = transitionDemo(state, { type: 'PREVIOUS_STEP' });
    saveState();
    navigate(`tour/${state.currentStep}`);
  }
  if (action === 'tour-exit') {
    state = transitionDemo(state, { type: 'EXIT_TOUR' });
    saveState();
    navigate('system/dashboard');
  }
  if (action === 'tour-restart') {
    markSession();
    state = createInitialDemoState();
    saveState();
    navigate('tour/1');
  }
});

window.addEventListener('hashchange', renderCurrentRoute);
renderCurrentRoute();

