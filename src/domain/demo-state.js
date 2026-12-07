import { demoData } from '../data/demo-data.js';

const cloneAnomalies = () => demoData.anomalies.map((item) => ({ ...item, status: 'unresolved' }));
const event = (action, anomalyId, reviewer, reviewedAt) => ({ action, anomalyId, reviewer, reviewedAt });
const isInSupplementScope = (item) => ['included', 'confirmed', 'closed'].includes(item.status);
const defaultProcurementIndicatorIds = ['carbon-intensity', 'data-completeness', 'evidence-traceability'];
const releasedProcurementIndicatorIds = demoData.reviewIndicators.map(({ id }) => id);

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
      aiPrecheck: { status: 'not-run', checkedAt: null, results: [] },
      calculation: { status: 'not-run', runId: null, results: null },
    },
    metricsReleased: false,
    procurementIndicatorSelection: {
      mode: 'default',
      selectedIds: defaultProcurementIndicatorIds,
      librarySelectedIds: [],
    },
    procurementCitation: {
      accepted: false,
      reviewer: null,
      citedAt: null,
      indicatorMode: null,
      indicatorIds: [],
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
    case 'ADD_TO_SUPPLEMENT': {
      if (state.supplement.status !== 'not-requested') return state;
      const anomalies = state.anomalies.map((item) => (
        item.id === action.id ? { ...item, status: 'included' } : item
      ));
      const alreadyRecorded = state.reviewHistory.some((item) => item.anomalyId === action.id);
      const reviewHistory = alreadyRecorded ? state.reviewHistory : [
        ...state.reviewHistory,
        event('added-to-supplement', action.id, '碳管理专家 · 李敏', '2026-12-06 15:28'),
      ];
      return { ...state, anomalies, reviewHistory };
    }
    case 'SET_SUPPLEMENT_SELECTION': {
      if (state.supplement.status !== 'not-requested') return state;
      const current = state.anomalies.find((item) => item.id === action.id);
      if (!current || current.status === 'closed') return state;
      const selected = Boolean(action.selected);
      const wasSelected = isInSupplementScope(current);
      if (selected === wasSelected) return state;
      const anomalies = state.anomalies.map((item) => (
        item.id === action.id ? { ...item, status: selected ? 'included' : 'unresolved' } : item
      ));
      const reviewHistory = [
        ...state.reviewHistory,
        event(selected ? 'added-to-supplement' : 'removed-from-supplement', action.id, '碳管理专家 · 李敏', '2026-12-06 15:28'),
      ];
      return { ...state, anomalies, reviewHistory };
    }
    case 'RESOLVE_WITHOUT_SUPPLEMENT': {
      if (!['requested', 'submitted'].includes(state.supplement.status)) return state;
      const current = state.anomalies.find((item) => item.id === action.id);
      const isTaskCondition = state.supplement.closureConditions.some((item) => item.id === action.id);
      const reason = String(action.reason || '').trim();
      if (!current || current.status === 'closed' || isTaskCondition || !reason) return state;
      const anomalies = state.anomalies.map((item) => (
        item.id === action.id ? { ...item, status: 'closed', expertNote: reason } : item
      ));
      const reviewHistory = [
        ...state.reviewHistory,
        event('risk-closed-without-supplement', action.id, '碳管理专家 · 李敏', '2026-12-06 15:40'),
      ];
      return { ...state, anomalies, reviewHistory };
    }
    case 'SAVE_ANOMALY_DETAILS': {
      if (state.supplement.status !== 'not-requested') return state;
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
      const selectedAnomalies = state.anomalies.filter(isInSupplementScope);
      if (state.supplement.status !== 'not-requested' || selectedAnomalies.length === 0) return state;
      return {
        ...withCompletedStep(state, 3),
        supplement: {
          status: 'requested',
          owner: '华辰新材 · 王晨',
          deadline: '2026-12-12',
          closureConditions: selectedAnomalies.map((item) => ({
            id: item.id,
            title: item.expertResolution || item.resolution,
            expertNote: item.expertNote || '',
            supplementFields: item.supplementFields || [],
            status: 'pending',
          })),
        },
        reviewHistory: [...state.reviewHistory, event('supplement-requested', `${selectedAnomalies.length} 项补件关闭条件`, '碳管理专家 · 李敏', '2026-12-06 15:32')],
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
          aiPrecheck: {
            status: 'completed',
            checkedAt: '2026-12-07 10:18',
            results: [
              { id: 'transport-missing', status: '字段齐全', summary: '运输方式、里程、载重字段齐全，台账已关联报告期与工厂。', boundary: '运输活动是否符合产品系统边界仍由人工复查。' },
              { id: 'factor-expired', status: '信息齐全', summary: '因子来源、版本和适用区域信息齐全，影响字段已定位。', boundary: '版本批准状态及报告期适用性仍由人工复查。' },
              { id: 'certificate-period', status: '已定位', summary: '已找到 9 月凭证，凭证月份与报告期缺口相匹配。', boundary: '凭证主体、抵扣电量和月度用电关系仍由人工复查。' },
            ].filter((result) => state.supplement.closureConditions.some((condition) => condition.id === result.id)),
          },
          calculation: { status: 'not-run', runId: null, results: null },
        },
        reviewHistory: [
          ...state.reviewHistory,
          event('supplement-submitted', '补充材料包', '供应商联系人 · 王晨', '2026-12-07 10:15'),
          event('ai-precheck-completed', `${state.supplement.closureConditions.length} 项补件关闭条件`, 'AI 预核验服务（模拟）', '2026-12-07 10:18'),
        ],
      };
    case 'VERIFY_SUPPLEMENT': {
      if (state.supplement.status !== 'submitted' || state.supplement.aiPrecheck?.status !== 'completed') return state;
      if (!state.supplement.closureConditions.some((item) => item.id === action.id && item.status === 'submitted')) return state;
      const closureConditions = state.supplement.closureConditions.map((item) => (
        item.id === action.id ? { ...item, status: 'verified' } : item
      ));
      return {
        ...state,
        supplement: { ...state.supplement, closureConditions },
        reviewHistory: [...state.reviewHistory, event('supplement-verified', action.id, '碳管理专家 · 李敏', '2026-12-08 14:10')],
      };
    }
    case 'RUN_FORMAL_CALCULATION': {
      const verified = state.supplement.status === 'submitted'
        && state.supplement.closureConditions.length > 0
        && state.supplement.closureConditions.every((item) => item.status === 'verified')
        && state.anomalies.every(isInSupplementScope);
      if (!verified || state.supplement.calculation?.status === 'completed') return state;
      return {
        ...state,
        supplement: {
          ...state.supplement,
          calculation: {
            status: 'completed',
            runId: 'CALC-HC-2026-09-V1',
            results: {
              carbonIntensity: demoData.verifiedMetrics.carbonIntensity,
              carbonUnit: demoData.verifiedMetrics.carbonUnit,
              formula: '经复核的报告期排放总量 ÷ 同报告期合格产品产量',
              boundary: '苏州基地 · 高镍正极材料 · 2026 年 1—9 月',
              factorVersion: '区域电网因子 · 2025 版（演示数据）',
              sources: '碳足迹报告 PDF · 能源台账 Excel · MES / ERP API · 补件材料',
              calculatedAt: '2026-12-08 15:40',
            },
          },
        },
        reviewHistory: [...state.reviewHistory, event('formal-calculation-run', '可信指标集', '指标计算服务', '2026-12-08 15:40')],
      };
    }
    case 'RELEASE_METRICS': {
      const verified = state.supplement.closureConditions.length > 0
        && state.supplement.closureConditions.every((item) => item.status === 'verified')
        && state.supplement.calculation?.status === 'completed'
        && state.anomalies.every(isInSupplementScope);
      if (!verified) return state;
      return {
        ...withCompletedStep(state, 4),
        anomalies: state.anomalies.map((item) => ({ ...item, status: 'closed' })),
        supplement: { ...state.supplement, status: 'verified' },
        metricsReleased: true,
        reviewHistory: [...state.reviewHistory, event('metrics-released', '可信指标集', '碳管理专家 · 李敏', '2026-12-08 16:00')],
      };
    }
    case 'SET_PROCUREMENT_INDICATOR_MODE': {
      if (state.procurementCitation.accepted || !['default', 'library'].includes(action.mode)) return state;
      const selectedIds = action.mode === 'default'
        ? defaultProcurementIndicatorIds
        : state.procurementIndicatorSelection?.librarySelectedIds
          ?? (state.procurementIndicatorSelection?.mode === 'library' ? state.procurementIndicatorSelection.selectedIds : []);
      return {
        ...state,
        procurementIndicatorSelection: {
          ...state.procurementIndicatorSelection,
          mode: action.mode,
          selectedIds,
          confirmed: false,
          librarySelectedIds: state.procurementIndicatorSelection?.librarySelectedIds ?? (state.procurementIndicatorSelection?.mode === 'library' ? state.procurementIndicatorSelection.selectedIds : []),
        },
      };
    }
    case 'APPLY_PROCUREMENT_INDICATORS': {
      if (state.procurementCitation.accepted || !Array.isArray(action.selectedIds)) return state;
      const selectedIds = [...new Set(action.selectedIds.filter((id) => releasedProcurementIndicatorIds.includes(id)))];
      if (!selectedIds.length) return state;
      return {
        ...state,
        procurementIndicatorSelection: {
          ...state.procurementIndicatorSelection,
          mode: 'library',
          selectedIds,
          librarySelectedIds: selectedIds,
          confirmed: false,
        },
      };
    }
    case 'TOGGLE_PROCUREMENT_INDICATOR': {
      if (state.procurementCitation.accepted) return state;
      if (!releasedProcurementIndicatorIds.includes(action.id)) return state;
      const current = state.procurementIndicatorSelection || {
        mode: 'default',
        selectedIds: defaultProcurementIndicatorIds,
      };
      const selectedIds = current.selectedIds.includes(action.id)
        ? current.selectedIds.filter((id) => id !== action.id)
        : [...current.selectedIds, action.id];
      return {
        ...state,
        procurementIndicatorSelection: { ...current, mode: 'library', selectedIds, librarySelectedIds: selectedIds, confirmed: false },
      };
    }
    case 'CONFIRM_PROCUREMENT_INDICATORS': {
      const selection = state.procurementIndicatorSelection;
      if (state.procurementCitation.accepted || selection?.mode !== 'library' || !selection.selectedIds?.length) return state;
      return { ...state, procurementIndicatorSelection: { ...selection, confirmed: true } };
    }
    case 'EDIT_PROCUREMENT_INDICATORS': {
      if (state.procurementCitation.accepted || !state.procurementIndicatorSelection) return state;
      return { ...state, procurementIndicatorSelection: { ...state.procurementIndicatorSelection, confirmed: false } };
    }
    case 'CITE_IN_REVIEW': {
      const selection = state.procurementIndicatorSelection || {
        mode: 'default',
        selectedIds: defaultProcurementIndicatorIds,
      };
      if (!state.metricsReleased || state.procurementCitation.accepted || !selection.selectedIds.length
        || (selection.mode === 'library' && !selection.confirmed)) return state;
      return {
        ...withCompletedStep(state, 5),
        procurementCitation: {
          accepted: true,
          reviewer: '采购评审组',
          citedAt: '2026-12-08 16:20',
          indicatorMode: selection.mode,
          indicatorIds: [...selection.selectedIds],
        },
        reviewHistory: [...state.reviewHistory, event('procurement-cited', '采购评审引用', '采购评审组', '2026-12-08 16:20')],
      };
    }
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
    state = transitionDemo(state, { type: 'ADD_TO_SUPPLEMENT', id: anomaly.id });
  }
  state = transitionDemo(state, { type: 'REQUEST_SUPPLEMENT' });
  state = transitionDemo(state, { type: 'NEXT_STEP' });
  if (step <= 4) return state;

  state = transitionDemo(state, { type: 'COMPLETE_SUPPLEMENT' });
  for (const condition of state.supplement.closureConditions) {
    state = transitionDemo(state, { type: 'VERIFY_SUPPLEMENT', id: condition.id });
  }
  state = transitionDemo(state, { type: 'RUN_FORMAL_CALCULATION' });
  state = transitionDemo(state, { type: 'RELEASE_METRICS' });
  state = transitionDemo(state, { type: 'NEXT_STEP' });
  if (step <= 5) return state;

  state = transitionDemo(state, { type: 'CITE_IN_REVIEW' });
  state = transitionDemo(state, { type: 'NEXT_STEP' });
  return state;
}


