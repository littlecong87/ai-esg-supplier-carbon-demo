import { createInitialDemoState, createReadOnlySnapshot, transitionDemo } from './domain/demo-state.js';
import { resolveTourStep } from './domain/tour-navigation.js';
import { createSafeSessionStore } from './domain/session-store.js';
import { parseRoute, navigate } from './router.js';
import { renderLanding } from './views/landing.js';
import { renderTour } from './views/tour.js';
import { renderAppShell, renderModulePlaceholder } from './components/app-shell.js';
import { getModule } from './views/module-registry.js';
import { demoData } from './data/demo-data.js';

const root = document.querySelector('#app');
let nativeSessionStorage = null;
try {
  nativeSessionStorage = window.sessionStorage;
} catch {
  nativeSessionStorage = null;
}
const sessionStore = createSafeSessionStore(nativeSessionStorage);
let lastGuideTargetKey = null;
let guidePositionFrame = null;
let lastRenderedRouteKey = '';

function isValidStoredState(value) {
  return value
    && Number.isInteger(value.currentStep)
    && value.currentStep >= 1
    && value.currentStep <= 6
    && Array.isArray(value.completedSteps)
    && Array.isArray(value.anomalies)
    && value.supplement
    && value.supplement.aiPrecheck
    && value.supplement.calculation
    && value.procurementCitation;
}

function loadState() {
  try {
    const restored = JSON.parse(sessionStore.getItem('ai-esg-demo-state'));
    return isValidStoredState(restored) ? restored : createInitialDemoState();
  } catch {
    return createInitialDemoState();
  }
}

let state = loadState();
let hasSession = sessionStore.getItem('ai-esg-demo-session') === 'active';
function loadFieldOverrides() {
  try {
    const saved = JSON.parse(sessionStore.getItem('ai-esg-field-overrides') || '{}');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

const uiState = {
  supplierFilter: '全部',
  selectedSupplier: 'supplier-huachen',
  activeEvidence: 'transport',
  reviewCase: 'supplier-huachen',
  fieldParseStatus: 'unparsed',
  dictionaryFieldId: '',
  editingFieldId: '',
  fieldOverrides: loadFieldOverrides(),
  selectedRemediationSupplier: 'supplier-huachen',
  indicatorGovernanceOpen: false,
  activeGovernanceIndicatorId: '',
};

function markSession() {
  hasSession = true;
  sessionStore.setItem('ai-esg-demo-session', 'active');
}

function saveState() {
  sessionStore.setItem('ai-esg-demo-state', JSON.stringify(state));
}

function applyAction(action) {
  state = transitionDemo(state, action);
  saveState();
  renderCurrentRoute();
  if (uiState.remediationDrawerOpen) root.querySelector('.remediation-drawer-close')?.focus();
}

export function renderApp(target, route, currentState) {
  if (route.name === 'landing') {
    uiState.remediationDrawerOpen = false;
    uiState.indicatorGovernanceOpen = false;
    target.innerHTML = renderLanding();
    document.body.className = 'landing-page';
    return;
  }

  const isProcurementReview = (route.name === 'system' && route.module === 'procurement') || (route.name === 'tour' && route.step === 5);
  if (!isProcurementReview) {
    uiState.indicatorGovernanceOpen = false;
  }
  if (route.name !== 'system' || route.module !== 'remediation') {
    uiState.remediationDrawerOpen = false;
  }
  document.body.className = 'product-page';
  const module = route.name === 'system' ? route.module : ['suppliers', 'ai-validation', 'ai-validation', 'expert-review', 'procurement', 'remediation'][route.step - 1];
  const displayState = route.readOnlySnapshot ? createReadOnlySnapshot(route.step || 1) : currentState;
  const content = route.name === 'tour'
    ? renderTour(route.readOnlySnapshot ? route.step : currentState.currentStep, displayState, { readOnly: route.readOnlySnapshot, uiState })
    : getModule(module).render(displayState, { readOnly: route.readOnlySnapshot, uiState });
  target.innerHTML = renderAppShell({
    activeModule: module,
    content,
    readOnlySnapshot: route.readOnlySnapshot,
    snapshotStep: route.name === 'tour' ? route.step : null,
    state: currentState,
  });
  const governanceDialog = target.querySelector('#indicator-governance-dialog');
  if (uiState.indicatorGovernanceOpen && governanceDialog && !governanceDialog.open) governanceDialog.showModal();
  document.body.classList.toggle('has-remediation-drawer', Boolean(target.querySelector('.remediation-drawer-layer')));
  document.body.classList.toggle('has-indicator-governance-drawer', Boolean(governanceDialog?.open));
  updateGuidePopoverPosition({ revealTarget: true });
}

function updateGuidePopoverPosition({ revealTarget = false } = {}) {
  const popover = root.querySelector('.next-action-guide');
  const actionTarget = root.querySelector('[data-guide-focus="true"]');
  if (!popover || !actionTarget) {
    lastGuideTargetKey = null;
    return;
  }

  const targetKey = `${actionTarget.dataset.action}:${actionTarget.dataset.id || actionTarget.dataset.step || ''}`;
  if (revealTarget && targetKey !== lastGuideTargetKey) {
    actionTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    lastGuideTargetKey = targetKey;
  }

  actionTarget.setAttribute('aria-describedby', 'next-action-guide');
  if (guidePositionFrame !== null) window.cancelAnimationFrame(guidePositionFrame);
  guidePositionFrame = window.requestAnimationFrame(() => {
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight;
    const padding = 16;
    const gap = 18;
    const anchor = actionTarget.getBoundingClientRect();
    const panel = popover.getBoundingClientRect();
    const controls = root.querySelector('.tour-actions')?.getBoundingClientRect();
    const width = panel.width;
    const height = panel.height;
    const centeredTop = anchor.top + (anchor.height - height) / 2;
    const centeredLeft = anchor.left + (anchor.width - width) / 2;
    const candidates = [
      { placement: 'right', left: anchor.right + gap, top: centeredTop },
      { placement: 'left', left: anchor.left - width - gap, top: centeredTop },
      { placement: 'bottom', left: centeredLeft, top: anchor.bottom + gap },
      { placement: 'top', left: centeredLeft, top: anchor.top - height - gap },
    ];
    const overlapArea = (left, top, rect) => {
      if (!rect) return 0;
      const overlapWidth = Math.max(0, Math.min(left + width, rect.right) - Math.max(left, rect.left));
      const overlapHeight = Math.max(0, Math.min(top + height, rect.bottom) - Math.max(top, rect.top));
      return overlapWidth * overlapHeight;
    };
    const score = ({ left, top }) => {
      const overflow = Math.max(0, padding - left)
        + Math.max(0, left + width - viewportWidth + padding)
        + Math.max(0, padding - top)
        + Math.max(0, top + height - viewportHeight + padding);
      return overflow * 100
        + overlapArea(left, top, anchor) * 30
        + overlapArea(left, top, controls) * 30;
    };
    const choice = candidates.reduce((best, candidate) => score(candidate) < score(best) ? candidate : best);
    const left = Math.max(padding, Math.min(choice.left, viewportWidth - width - padding));
    const top = Math.max(padding, Math.min(choice.top, viewportHeight - height - padding));

    popover.dataset.placement = choice.placement;
    popover.style.left = `${left}px`;
    popover.style.top = `${top}px`;
    popover.dataset.positioned = 'true';
    guidePositionFrame = null;
  });
}

function scheduleGuidePopoverPosition() {
  if (guidePositionFrame !== null) window.cancelAnimationFrame(guidePositionFrame);
  guidePositionFrame = window.requestAnimationFrame(() => {
    guidePositionFrame = null;
    updateGuidePopoverPosition();
  });
}

function renderCurrentRoute() {
  const route = parseRoute(window.location.hash, { hasSession });
  const routeKey = route.name === 'tour' ? `tour/${route.step}` : route.name === 'system' ? `system/${route.module}` : route.name;
  if (route.name === 'tour' && (!hasSession || (routeKey !== lastRenderedRouteKey && state.currentStep !== route.step))) {
    state = createReadOnlySnapshot(route.step);
    markSession();
    saveState();
  }
  if (routeKey !== lastRenderedRouteKey && ((route.name === 'system' && route.module === 'ai-validation') || (route.name === 'tour' && route.step === 2))) {
    const parseStatus = new URLSearchParams(window.location.search).get('fieldStatus');
    uiState.fieldParseStatus = parseStatus === 'parsed' ? 'parsed' : 'unparsed';
    if (!uiState.preserveEvidenceOnNextValidation) {
      uiState.activeEvidence = 'transport';
      uiState.activeDataFieldId = 'unparsed-transport-mode';
      uiState.fieldCategory = 'all';
      uiState.dictionaryFieldId = '';
      uiState.editingFieldId = '';
    }
    uiState.preserveEvidenceOnNextValidation = false;
  }
  lastRenderedRouteKey = routeKey;
  if (route.name === 'tour' && hasSession && !route.readOnlySnapshot) {
    const resolved = resolveTourStep(route.step, state);
    if (resolved.redirected) {
      navigate(`tour/${resolved.step}`);
      return;
    }
    if (state.currentStep !== resolved.step) {
      state = { ...state, currentStep: resolved.step };
      saveState();
    }
  }
  renderApp(root, route, state);
}

function scrollToLocatedEvidence() {
  window.requestAnimationFrame(() => {
    root.querySelector('[data-evidence-target="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
  });
}

function markExpertEditorDirty(editor, message = '有未保存修改，请保存后再加入补件清单。') {
  if (!editor) return;
  editor.dataset.dirty = 'true';
  const status = editor.querySelector('[data-editor-status]');
  if (status) status.textContent = message;
}

document.addEventListener('input', (event) => {
  const editor = event.target.closest('[data-anomaly-editor]');
  if (editor) markExpertEditorDirty(editor);
});

document.addEventListener('submit', (event) => {
  const editor = event.target.closest('[data-field-editor]');
  if (!editor) return;
  event.preventDefault();
  const fieldId = editor.dataset.fieldId;
  const formData = new FormData(editor);
  const value = String(formData.get('value') || '').trim();
  const reason = String(formData.get('reason') || '').trim();
  if (!value || !reason) return;
  const previous = uiState.fieldOverrides[fieldId];
  uiState.fieldOverrides[fieldId] = {
    value,
    reason,
    aiOriginalValue: previous?.aiOriginalValue ?? editor.dataset.aiOriginalValue,
    priorValue: previous?.value ?? editor.dataset.aiOriginalValue,
    updatedAt: new Date().toISOString(),
    reviewer: '演示用户',
  };
  sessionStore.setItem('ai-esg-field-overrides', JSON.stringify(uiState.fieldOverrides));
  uiState.activeEvidence = editor.dataset.evidence;
  uiState.activeDataFieldId = fieldId;
  uiState.editingFieldId = '';
  renderCurrentRoute();
  scrollToLocatedEvidence();
});

document.addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;

  if (action === 'open-data-dictionary') {
    uiState.dictionaryFieldId = event.target.closest('[data-field-id]').dataset.fieldId;
    renderCurrentRoute();
    return;
  }
  if (action === 'close-data-dictionary') {
    uiState.dictionaryFieldId = '';
    renderCurrentRoute();
    return;
  }
  if (action === 'select-field-card') {
    const control = event.target.closest('[data-field-id][data-evidence]');
    uiState.activeEvidence = control.dataset.evidence;
    uiState.activeDataFieldId = control.dataset.fieldId;
    uiState.dictionaryFieldId = '';
    renderCurrentRoute();
    scrollToLocatedEvidence();
    return;
  }
  if (action === 'start-edit-field') {
    const control = event.target.closest('[data-field-id]');
    uiState.editingFieldId = control.dataset.fieldId;
    uiState.activeEvidence = control.dataset.evidence;
    uiState.activeDataFieldId = control.dataset.fieldId;
    renderCurrentRoute();
    root.querySelector('[data-field-editor] [name="value"]')?.focus();
    return;
  }
  if (action === 'cancel-edit-field') {
    uiState.editingFieldId = '';
    renderCurrentRoute();
    return;
  }
  if (action === 'select-remediation-supplier') {
    uiState.selectedRemediationSupplier = event.target.closest('[data-id]').dataset.id;
    uiState.remediationDrawerOpen = true;
    renderCurrentRoute();
    root.querySelector('.remediation-drawer-close')?.focus();
    return;
  }
  if (action === 'close-remediation-drawer') {
    const supplierId = uiState.selectedRemediationSupplier;
    uiState.remediationDrawerOpen = false;
    renderCurrentRoute();
    [...root.querySelectorAll('[data-action="select-remediation-supplier"]')]
      .find((button) => button.dataset.id === supplierId)?.focus();
    return;
  }
  if (action === 'add-anomaly-field') {
    const editor = event.target.closest('[data-anomaly-editor]');
    const row = document.createElement('div');
    row.className = 'expert-field-row';
    row.innerHTML = '<input type="text" data-extra-field-name aria-label="补充字段名称" placeholder="字段名称，例如：运输方式"><input type="text" data-extra-field-value aria-label="补充字段内容" placeholder="字段内容，例如：公路运输"><button type="button" class="text-button" data-action="remove-anomaly-field">移除</button>';
    editor?.querySelector('.expert-field-rows')?.append(row);
    markExpertEditorDirty(editor, '已新增字段，填写完成后保存。');
    row.querySelector('input')?.focus();
    return;
  }
  if (action === 'remove-anomaly-field') {
    const editor = event.target.closest('[data-anomaly-editor]');
    event.target.closest('.expert-field-row')?.remove();
    markExpertEditorDirty(editor, '字段已移除，保存后生效。');
    return;
  }
  if (action === 'save-anomaly-details') {
    const editor = event.target.closest('[data-anomaly-editor]');
    const supplementFields = [...(editor?.querySelectorAll('.expert-field-row') || [])].map((row) => ({
      name: row.querySelector('[data-extra-field-name]')?.value || '',
      value: row.querySelector('[data-extra-field-value]')?.value || '',
    }));
    applyAction({
      type: 'SAVE_ANOMALY_DETAILS',
      id: editor?.dataset.id,
      expertResolution: editor?.querySelector('[data-expert-resolution]')?.value || '',
      expertNote: editor?.querySelector('[data-expert-note]')?.value || '',
      supplementFields,
    });
    return;
  }
  if (action === 'edit-anomaly-details') {
    const card = event.target.closest('.anomaly-card, .expert-issue-card');
    const editor = card?.querySelector('.expert-edit-panel');
    if (editor) {
      editor.open = true;
      editor.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    return;
  }
  if (action === 'add-anomaly-supplement') {
    const card = event.target.closest('.anomaly-card, .expert-issue-card');
    const dirtyEditor = card?.querySelector('[data-anomaly-editor][data-dirty="true"]');
    if (dirtyEditor) {
      const details = dirtyEditor.closest('details');
      if (details) details.open = true;
      const status = dirtyEditor.querySelector('[data-editor-status]');
      if (status) status.textContent = '请先保存处理信息，再加入补件清单。';
      dirtyEditor.querySelector('[data-expert-resolution]')?.focus();
      return;
    }
  }
  if (action === 'set-anomaly-supplement') {
    const card = event.target.closest('.anomaly-card, .expert-issue-card');
    const control = event.target.closest('input[type="checkbox"][data-id]');
    const dirtyEditor = card?.querySelector('[data-anomaly-editor][data-dirty="true"]');
    if (!control) return;
    if (dirtyEditor) {
      event.preventDefault();
      const details = dirtyEditor.closest('details');
      if (details) details.open = true;
      const status = dirtyEditor.querySelector('[data-editor-status]');
      if (status) status.textContent = '请先保存处理信息，再调整补件勾选状态。';
      return;
    }
    applyAction({ type: 'SET_SUPPLEMENT_SELECTION', id: control.dataset.id, selected: control.checked });
    return;
  }
  if (action === 'resolve-without-supplement') {
    const decision = event.target.closest('.no-supplement-decision');
    const control = event.target.closest('[data-id]');
    const reason = decision?.querySelector('[data-no-supplement-reason]')?.value.trim() || '';
    if (!reason) {
      const status = decision?.querySelector('.no-supplement-status');
      if (status) status.textContent = '请填写人工处理依据后再保存。';
      decision?.querySelector('[data-no-supplement-reason]')?.focus();
      return;
    }
    applyAction({ type: 'RESOLVE_WITHOUT_SUPPLEMENT', id: control?.dataset.id, reason });
    return;
  }

  if (action === 'start-tour') {
    markSession();
    state = createInitialDemoState();
    saveState();
    navigate('tour/1');
  }
  if (action === 'resume-tour-from-snapshot') {
    const route = parseRoute(window.location.hash);
    const step = route.name === 'tour' ? route.step : 1;
    markSession();
    state = createReadOnlySnapshot(step);
    saveState();
    if (window.location.hash === `#/tour/${step}`) renderCurrentRoute();
    else navigate(`tour/${step}`);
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
  if (action === 'supplier-view') {
    uiState.supplierView = event.target.closest('[data-view]').dataset.view;
    renderCurrentRoute();
  }
  if (action === 'open-supplier-view') {
    uiState.supplierView = event.target.closest('[data-view]').dataset.view;
    uiState.supplierFilter = '全部';
    navigate('system/suppliers');
  }
  if (action === 'select-supplier') {
    uiState.selectedSupplier = event.target.closest('[data-id]').dataset.id;
    renderCurrentRoute();
  }
  if (action === 'open-validation') navigate('system/ai-validation');
  if (action === 'open-expert-review') navigate('system/expert-review');
  if (action === 'open-review-case') {
    uiState.reviewCase = event.target.closest('[data-case-id]').dataset.caseId;
    navigate('system/expert-review');
  }
  if (action === 'open-tracked-supplier') {
    uiState.selectedSupplier = event.target.closest('[data-id]').dataset.id;
    uiState.supplierView = 'overview';
    uiState.supplierFilter = '全部';
    navigate('system/suppliers');
  }
  if (action === 'open-tracked-review') {
    uiState.reviewCase = event.target.closest('[data-id]').dataset.id;
    navigate('system/expert-review');
  }
  if (action === 'open-evidence') {
    uiState.indicatorGovernanceOpen = false;
    uiState.activeEvidence = event.target.closest('[data-evidence]').dataset.evidence;
    uiState.activeDataFieldId = '';
    uiState.fieldCategory = 'all';
    uiState.preserveEvidenceOnNextValidation = true;
    navigate('system/ai-validation');
  }
  if (action === 'inspect-source') {
    const record = demoData.sourceRecords.find((item) => item.id === event.target.closest('[data-id]').dataset.id);
    if (record) uiState.activeEvidence = record.evidenceId;
    uiState.activeDataFieldId = '';
    uiState.fieldCategory = 'all';
    uiState.preserveEvidenceOnNextValidation = true;
    navigate('system/ai-validation');
  }
  if (action === 'select-evidence') {
    uiState.activeEvidence = event.target.closest('[data-evidence]').dataset.evidence;
    uiState.activeDataFieldId = '';
    uiState.fieldCategory = 'all';
    renderCurrentRoute();
  }
  if (action === 'select-data-category') {
    const categoryControl = event.target.closest('[data-category]');
    uiState.fieldCategory = categoryControl.dataset.category;
    if (categoryControl.dataset.firstField) {
      uiState.activeDataFieldId = categoryControl.dataset.firstField;
      uiState.activeEvidence = categoryControl.dataset.firstEvidence;
    }
    renderCurrentRoute();
    if (categoryControl.dataset.firstField) scrollToLocatedEvidence();
  }
  if (action === 'select-field-parse-status') {
    const control = event.target.closest('[data-parse-status]');
    uiState.fieldParseStatus = control.dataset.parseStatus;
    uiState.fieldCategory = 'all';
    uiState.activeDataFieldId = control.dataset.firstField;
    uiState.activeEvidence = control.dataset.firstEvidence;
    uiState.dictionaryFieldId = '';
    uiState.editingFieldId = '';
    renderCurrentRoute();
    scrollToLocatedEvidence();
    return;
  }
  if (action === 'select-field-source') {
    const control = event.target.closest('[data-evidence]');
    uiState.activeEvidence = control.dataset.evidence;
    uiState.activeDataFieldId = control.dataset.fieldId;
    uiState.dictionaryFieldId = '';
    renderCurrentRoute();
    scrollToLocatedEvidence();
  }
  if (action === 'select-review-case') {
    uiState.reviewCase = event.target.closest('[data-id]').dataset.id;
    renderCurrentRoute();
  }
  if (action === 'set-procurement-indicator-mode') {
    applyAction({ type: 'SET_PROCUREMENT_INDICATOR_MODE', mode: event.target.closest('[data-mode]').dataset.mode });
    return;
  }
  if (action === 'open-indicator-governance-drawer') {
    uiState.indicatorGovernanceOpen = true;
    const selectedId = state.procurementIndicatorSelection?.selectedIds?.[0];
    if (selectedId) uiState.activeGovernanceIndicatorId = selectedId;
    else if (!uiState.activeGovernanceIndicatorId) uiState.activeGovernanceIndicatorId = demoData.reviewIndicators[0]?.id || '';
    renderCurrentRoute();
    root.querySelector('#indicator-governance-dialog [data-action="close-indicator-governance-drawer"]')?.focus();
    return;
  }
  if (action === 'close-indicator-governance-drawer') {
    const dialog = root.querySelector('#indicator-governance-dialog');
    const closeButton = event.target.closest('button[data-action="close-indicator-governance-drawer"]');
    if (event.target !== dialog && !closeButton) return;
    uiState.indicatorGovernanceOpen = false;
    renderCurrentRoute();
    root.querySelector('[data-action="open-indicator-governance-drawer"]')?.focus();
    return;
  }
  if (action === 'select-governance-indicator') {
    uiState.activeGovernanceIndicatorId = event.target.closest('[data-id]').dataset.id;
    renderCurrentRoute();
    root.querySelector(`#indicator-governance-dialog [data-action="select-governance-indicator"][data-id="${uiState.activeGovernanceIndicatorId}"]`)?.focus();
    return;
  }
  if (action === 'open-procurement-indicator-picker') {
    root.querySelector('#procurement-indicator-picker')?.showModal();
    return;
  }
  if (action === 'close-procurement-indicator-picker') {
    root.querySelector('#procurement-indicator-picker')?.close();
    return;
  }
  if (action === 'apply-procurement-indicators') {
    const dialog = root.querySelector('#procurement-indicator-picker');
    const selectedIds = [...(dialog?.querySelectorAll('input[data-indicator-id]:checked') || [])]
      .map((control) => control.dataset.indicatorId);
    if (!selectedIds.length) {
      const feedback = dialog?.querySelector('[data-picker-feedback]');
      if (feedback) feedback.textContent = '请至少勾选一项评审指标。';
      return;
    }
    applyAction({ type: 'APPLY_PROCUREMENT_INDICATORS', selectedIds });
    return;
  }
  if (action === 'toggle-procurement-indicator') {
    const control = event.target.closest('input[data-id]');
    applyAction({ type: 'TOGGLE_PROCUREMENT_INDICATOR', id: control.dataset.id, selected: control.checked });
    return;
  }
  if (action === 'confirm-procurement-indicators') {
    applyAction({ type: 'CONFIRM_PROCUREMENT_INDICATORS' });
    return;
  }
  if (action === 'edit-procurement-indicators') {
    applyAction({ type: 'EDIT_PROCUREMENT_INDICATORS' });
    return;
  }
  if (action === 'complete-step') applyAction({ type: 'COMPLETE_STEP_ACTION', step: Number(event.target.closest('[data-step]').dataset.step) });
  if (action === 'add-anomaly-supplement') applyAction({ type: 'ADD_TO_SUPPLEMENT', id: event.target.closest('[data-id]').dataset.id });
  if (action === 'request-supplement') applyAction({ type: 'REQUEST_SUPPLEMENT' });
  if (action === 'complete-supplement') applyAction({ type: 'COMPLETE_SUPPLEMENT' });
  if (action === 'verify-supplement') applyAction({ type: 'VERIFY_SUPPLEMENT', id: event.target.closest('[data-id]').dataset.id });
  if (action === 'run-formal-calculation') applyAction({ type: 'RUN_FORMAL_CALCULATION' });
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
window.addEventListener('resize', scheduleGuidePopoverPosition);
window.addEventListener('scroll', scheduleGuidePopoverPosition, { passive: true });
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && uiState.indicatorGovernanceOpen) {
    event.preventDefault();
    uiState.indicatorGovernanceOpen = false;
    renderCurrentRoute();
    root.querySelector('[data-action="open-indicator-governance-drawer"]')?.focus();
    return;
  }
  if (event.key === 'Escape' && uiState.dictionaryFieldId) {
    uiState.dictionaryFieldId = '';
    renderCurrentRoute();
    return;
  }
  if (event.key === 'Escape' && uiState.remediationDrawerOpen) {
    const supplierId = uiState.selectedRemediationSupplier;
    uiState.remediationDrawerOpen = false;
    renderCurrentRoute();
    [...root.querySelectorAll('[data-action="select-remediation-supplier"]')]
      .find((button) => button.dataset.id === supplierId)?.focus();
    return;
  }
  if (event.key === 'Tab' && uiState.remediationDrawerOpen) {
    const drawer = root.querySelector('.remediation-tracking-drawer');
    const focusable = [...(drawer?.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])') || [])];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});
renderCurrentRoute();

