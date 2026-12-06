import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createReadOnlySnapshot,
  createInitialDemoState,
  transitionDemo,
} from '../src/domain/demo-state.js';

test('initial state starts at step one with three unresolved anomalies', () => {
  const state = createInitialDemoState();

  assert.equal(state.currentStep, 1);
  assert.equal(state.anomalies.length, 3);
  assert.equal(state.anomalies.every((item) => item.status === 'unresolved'), true);
  assert.equal(state.procurementCitation.accepted, false);
  assert.equal(state.metricsReleased, false);
});

test('next step is blocked until the current required action is complete', () => {
  const initial = createInitialDemoState();
  const blocked = transitionDemo(initial, { type: 'NEXT_STEP' });
  assert.equal(blocked.currentStep, 1);

  const parsed = transitionDemo(initial, { type: 'COMPLETE_STEP_ACTION', step: 1 });
  const advanced = transitionDemo(parsed, { type: 'NEXT_STEP' });
  assert.equal(advanced.currentStep, 2);
});

test('previous step changes the viewed step without undoing business actions', () => {
  const initial = createInitialDemoState();
  const parsed = transitionDemo(initial, { type: 'COMPLETE_STEP_ACTION', step: 1 });
  const advanced = transitionDemo(parsed, { type: 'NEXT_STEP' });
  const previous = transitionDemo(advanced, { type: 'PREVIOUS_STEP' });

  assert.equal(previous.currentStep, 1);
  assert.equal(previous.completedSteps.includes(1), true);
});

test('supplement, AI precheck, and human verification gate metric release', () => {
  let state = createInitialDemoState();
  for (const anomaly of state.anomalies) {
    state = transitionDemo(state, { type: 'ADD_TO_SUPPLEMENT', id: anomaly.id });
  }
  state = transitionDemo(state, { type: 'REQUEST_SUPPLEMENT' });

  assert.equal(state.supplement.owner, '华辰新材 · 王晨');
  assert.equal(state.supplement.closureConditions.length, 3);

  state = transitionDemo(state, { type: 'COMPLETE_SUPPLEMENT' });
  assert.equal(state.supplement.aiPrecheck.status, 'completed');
  assert.equal(transitionDemo(state, { type: 'RELEASE_METRICS' }).metricsReleased, false);

  for (const condition of state.supplement.closureConditions) {
    state = transitionDemo(state, { type: 'VERIFY_SUPPLEMENT', id: condition.id });
  }
  state = transitionDemo(state, { type: 'RUN_FORMAL_CALCULATION' });
  state = transitionDemo(state, { type: 'RELEASE_METRICS' });

  assert.equal(state.metricsReleased, true);
  assert.equal(state.anomalies.every((item) => item.status === 'closed'), true);
});

test('procurement citation is accepted only after metrics are released', () => {
  const initial = createInitialDemoState();
  assert.equal(
    transitionDemo(initial, { type: 'CITE_IN_REVIEW' }).procurementCitation.accepted,
    false,
  );

  const released = { ...initial, metricsReleased: true };
  const cited = transitionDemo(released, { type: 'CITE_IN_REVIEW' });
  assert.equal(cited.procurementCitation.accepted, true);
  assert.equal(cited.procurementCitation.reviewer, '采购评审组');
});

test('transitions do not mutate their input and reset returns a fresh initial state', () => {
  const initial = createInitialDemoState();
  const snapshot = structuredClone(initial);
  const changed = transitionDemo(initial, { type: 'COMPLETE_STEP_ACTION', step: 1 });

  assert.deepEqual(initial, snapshot);
  assert.notDeepEqual(changed, initial);
  assert.deepEqual(transitionDemo(changed, { type: 'RESET_DEMO' }), createInitialDemoState());
});

test('adding an anomaly to the supplement list records an auditable event', () => {
  const initial = createInitialDemoState();
  const reviewed = transitionDemo(initial, {
    type: 'ADD_TO_SUPPLEMENT',
    id: 'transport-missing',
  });

  assert.equal(reviewed.reviewHistory.length, 1);
  assert.deepEqual(reviewed.reviewHistory[0], {
    reviewer: '碳管理专家 · 李敏',
    action: 'added-to-supplement',
    anomalyId: 'transport-missing',
    reviewedAt: '2026-12-06 15:28',
  });
});

test('exit and resume preserve the current business state', () => {
  let state = createInitialDemoState();
  state = transitionDemo(state, { type: 'COMPLETE_STEP_ACTION', step: 1 });
  state = transitionDemo(state, { type: 'NEXT_STEP' });
  state = transitionDemo(state, { type: 'EXIT_TOUR' });

  assert.equal(state.inTour, false);
  assert.equal(state.currentStep, 2);
  assert.equal(state.completedSteps.includes(1), true);

  const resumed = transitionDemo(state, { type: 'RESUME_TOUR' });
  assert.equal(resumed.inTour, true);
  assert.equal(resumed.currentStep, 2);
  assert.equal(resumed.completedSteps.includes(1), true);
});

test('read-only deep-link snapshots contain all prerequisites for their step', () => {
  const procurement = createReadOnlySnapshot(5);
  assert.equal(procurement.currentStep, 5);
  assert.equal(procurement.metricsReleased, true);
  assert.equal(procurement.procurementCitation.accepted, false);

  const valueSummary = createReadOnlySnapshot(6);
  assert.equal(valueSummary.currentStep, 6);
  assert.equal(valueSummary.metricsReleased, true);
  assert.equal(valueSummary.procurementCitation.accepted, true);
});

