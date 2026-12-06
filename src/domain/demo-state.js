import { demoData } from '../data/demo-data.js';

const cloneAnomalies = () => demoData.anomalies.map((item) => ({ ...item, status: 'unresolved' }));
const event = (action, anomalyId, reviewer, reviewedAt) => ({ action, anomalyId, reviewer, reviewedAt });

export function createInitialDemoState() {
  return {
    currentStep: 1,
    inTour: true,
    completedSteps: [],
    reviewHistory: [],
    anomalies: cloneAnomalies(),
    supplement: {
      status: 'not-requested',
      owner: null,
      deadline: null,
      closureConditions: [],
    },
    metricsReleased: false,
    procurementCitation: {
      accepted: false,
      reviewer: null,
      citedAt: null,
    },
  };
}

function withCompletedStep(state, step) {
  const completedSteps = state.completedSteps.includes(step)
    ? state.completedSteps
    : [...state.completedSteps, step];
  return { ...state, completedSteps };
}

export function canAdvance(state) {
  switch (state.currentStep) {
    case 1:
    case 2:
      return state.completedSteps.includes(state.currentStep);
    case 3:
      return state.supplement.status !== 'not-requested';
    case 4:
      return state.metricsReleased;
    case 5:
      return state.procurementCitation.accepted;
    default:
      return false;
  }
}

export function transitionDemo(state, action) {
  switch (action.type) {
    case 'COMPLETE_STEP_ACTION':
      return withCompletedStep(state, action.step);
    case 'NEXT_STEP':
      return canAdvance(state) && state.currentStep < 6
        ? { ...state, currentStep: state.currentStep + 1 }
        : state;
    case 'PREVIOUS_STEP':
      return state.currentStep > 1 ? { ...state, currentStep: state.currentStep - 1 } : state;
    case 'CONFIRM_ANOMALY': {
      const anomalies = state.anomalies.map((item) => (
        item.id === action.id ? { ...item, status: 'confirmed' } : item
      ));
      const alreadyRecorded = state.reviewHistory.some((item) => item.anomalyId === action.id);
      const reviewHistory = alreadyRecorded ? state.reviewHistory : [
        ...state.reviewHistory,
        {
          anomalyId: action.id,
          action: 'confirmed',
          reviewer: '碳管理专家 · 李敏',
        },
      ];
      return { ...state, anomalies, reviewHistory };
    }
    case 'SAVE_ANOMALY_DETAILS': {
      const anomalies = state.anomalies.map((item) => (
        item.id === action.id
          ? {
              ...item,
              expertResolution: String(action.expertResolution || '').trim() || item.resolution,
              expertNote: String(action.expertNote || '').trim(),
              supplementFields: (action.supplementFields || [])
                .map((field) => ({ name: String(field.name || '').trim(), value: String(field.value || '').trim() }))
                .filter((field) => field.name && field.value),
            }
          : item
      ));
      const reviewHistory = [
        ...state.reviewHistory,
        event('expert-details-updated', action.id, '碳管理专家 · 李敏', '2026-12-06 15:28'),
      ];
      return { ...state, anomalies, reviewHistory };
    }
    case 'REQUEST_SUPPLEMENT': {
      if (!state.anomalies.every((item) => item.status === 'confirmed')) return state;
      return {
        ...withCompletedStep(state, 3),
        supplement: {
          status: 'requested',
          owner: '华辰新材 · 王晨',
          deadline: '2026-12-12',
          closureConditions: state.anomalies.map((item) => ({
            id: item.id,
            title: item.expertResolution || item.resolution,
            expertNote: item.expertNote || '',
            supplementFields: item.supplementFields || [],
            status: 'pending',
          })),
        },
        reviewHistory: [...state.reviewHistory, event('supplement-requested', '3 项整改关闭条件', '碳管理专家 · 李敏', '2026-12-06 15:32')],
      };
    }
    case 'COMPLETE_SUPPLEMENT':
      if (state.supplement.status !== 'requested') return state;
      return {
        ...state,
        supplement: {
          ...state.supplement,
          status: 'submitted',
          closureConditions: state.supplement.closureConditions.map((item) => ({
            ...item,
            status: 'submitted',
          })),
        },
        reviewHistory: [...state.reviewHistory, event('supplement-submitted', '补充材料包', '供应商联系人 · 王晨', '2026-12-07 10:15')],
      };
    case 'VERIFY_SUPPLEMENT': {
      if (state.supplement.status !== 'submitted') return state;
      const closureConditions = state.supplement.closureConditions.map((item) => (
        item.id === action.id ? { ...item, status: 'verified' } : item
      ));
      return {
        ...state,
        supplement: { ...state.supplement, closureConditions },
        reviewHistory: [...state.reviewHistory, event('supplement-verified', action.id, '碳管理专家 · 李敏', '2026-12-08 14:10')],
      };
    }
    case 'RELEASE_METRICS': {
      const verified = state.supplement.closureConditions.length === 3
        && state.supplement.closureConditions.every((item) => item.status === 'verified');
      if (!verified) return state;
      return {
        ...withCompletedStep(state, 4),
        anomalies: state.anomalies.map((item) => ({ ...item, status: 'closed' })),
        supplement: { ...state.supplement, status: 'verified' },
        metricsReleased: true,
        reviewHistory: [...state.reviewHistory, event('metrics-released', '可信指标集', '碳管理专家 · 李敏', '2026-12-08 16:00')],
      };
    }
    case 'CITE_IN_REVIEW':
      if (!state.metricsReleased || state.procurementCitation.accepted) return state;
      return {
        ...withCompletedStep(state, 5),
        procurementCitation: {
          accepted: true,
          reviewer: '采购评审组',
          citedAt: '2026-12-08 16:20',
        },
        reviewHistory: [...state.reviewHistory, event('procurement-cited', '采购评审引用', '采购评审组', '2026-12-08 16:20')],
      };
    case 'EXIT_TOUR':
      return { ...state, inTour: false };
    case 'RESUME_TOUR':
      return { ...state, inTour: true };
    case 'RESET_DEMO':
      return createInitialDemoState();
    default:
      return state;
  }
}

export function createReadOnlySnapshot(step) {
  let state = createInitialDemoState();
  if (step <= 1) return { ...state, currentStep: step };

  state = transitionDemo(state, { type: 'COMPLETE_STEP_ACTION', step: 1 });
  state = transitionDemo(state, { type: 'NEXT_STEP' });
  if (step <= 2) return state;

  state = transitionDemo(state, { type: 'COMPLETE_STEP_ACTION', step: 2 });
  state = transitionDemo(state, { type: 'NEXT_STEP' });
  if (step <= 3) return state;

  for (const anomaly of state.anomalies) {
    state = transitionDemo(state, { type: 'CONFIRM_ANOMALY', id: anomaly.id });
  }
  state = transitionDemo(state, { type: 'REQUEST_SUPPLEMENT' });
  state = transitionDemo(state, { type: 'NEXT_STEP' });
  if (step <= 4) return state;

  state = transitionDemo(state, { type: 'COMPLETE_SUPPLEMENT' });
  for (const condition of state.supplement.closureConditions) {
    state = transitionDemo(state, { type: 'VERIFY_SUPPLEMENT', id: condition.id });
  }
  state = transitionDemo(state, { type: 'RELEASE_METRICS' });
  state = transitionDemo(state, { type: 'NEXT_STEP' });
  if (step <= 5) return state;

  state = transitionDemo(state, { type: 'CITE_IN_REVIEW' });
  state = transitionDemo(state, { type: 'NEXT_STEP' });
  return state;
}


