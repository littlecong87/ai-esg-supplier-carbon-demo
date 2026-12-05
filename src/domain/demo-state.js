import { demoData } from '../data/demo-data.js';

const cloneAnomalies = () => demoData.anomalies.map((item) => ({ ...item, status: 'unresolved' }));

export function createInitialDemoState() {
  return {
    currentStep: 1,
    completedSteps: [],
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
      return { ...state, anomalies };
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
            title: item.resolution,
            status: 'pending',
          })),
        },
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
      };
    case 'VERIFY_SUPPLEMENT': {
      if (state.supplement.status !== 'submitted') return state;
      const closureConditions = state.supplement.closureConditions.map((item) => (
        item.id === action.id ? { ...item, status: 'verified' } : item
      ));
      return {
        ...state,
        supplement: { ...state.supplement, closureConditions },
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
      };
    }
    case 'CITE_IN_REVIEW':
      if (!state.metricsReleased) return state;
      return {
        ...withCompletedStep(state, 5),
        procurementCitation: {
          accepted: true,
          reviewer: '采购评审组',
          citedAt: '2026-12-05 15:30',
        },
      };
    case 'RESET_DEMO':
      return createInitialDemoState();
    default:
      return state;
  }
}

