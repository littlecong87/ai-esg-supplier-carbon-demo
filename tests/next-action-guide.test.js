import test from 'node:test';
import assert from 'node:assert/strict';

import { createInitialDemoState, transitionDemo } from '../src/domain/demo-state.js';
import { getNextActionGuide } from '../src/domain/next-action-guide.js';

function completeStepsOneAndTwo() {
  let state = createInitialDemoState();
  state = transitionDemo(state, { type: 'COMPLETE_STEP_ACTION', step: 1 });
  state = transitionDemo(state, { type: 'NEXT_STEP' });
  state = transitionDemo(state, { type: 'COMPLETE_STEP_ACTION', step: 2 });
  state = transitionDemo(state, { type: 'NEXT_STEP' });
  return state;
}

function requestSupplement() {
  let state = completeStepsOneAndTwo();
  for (const anomaly of state.anomalies) {
    state = transitionDemo(state, { type: 'ADD_TO_SUPPLEMENT', id: anomaly.id });
  }
  return transitionDemo(state, { type: 'REQUEST_SUPPLEMENT' });
}

test('steps one and two point to their required action, then to next step', () => {
  let state = createInitialDemoState();
  assert.equal(getNextActionGuide(1, state).target, 'complete-step');
  assert.match(getNextActionGuide(1, state).instruction, /确认材料/);

  state = transitionDemo(state, { type: 'COMPLETE_STEP_ACTION', step: 1 });
  assert.equal(getNextActionGuide(1, state).target, 'tour-next');

  state = transitionDemo(state, { type: 'NEXT_STEP' });
  const stepTwoGuide = getNextActionGuide(2, state);
  assert.equal(stepTwoGuide.target, 'complete-step');
  assert.match(stepTwoGuide.instruction, /右侧字段列表/);
  state = transitionDemo(state, { type: 'COMPLETE_STEP_ACTION', step: 2 });
  assert.equal(getNextActionGuide(2, state).target, 'tour-next');
});

test('step three organizes supplement scope before generating the supplier task', () => {
  let state = completeStepsOneAndTwo();
  let guide = getNextActionGuide(3, state);
  assert.equal(guide.target, 'set-anomaly-supplement');
  assert.match(guide.instruction, /勾选需补充事项/);
  assert.match(guide.instruction, /取消勾选/);

  state = transitionDemo(state, { type: 'SET_SUPPLEMENT_SELECTION', id: state.anomalies[0].id, selected: true });
  guide = getNextActionGuide(3, state);
  assert.equal(guide.target, 'request-supplement');
  assert.match(guide.instruction, /已勾选 1 项/);

  state = transitionDemo(state, { type: 'SET_SUPPLEMENT_SELECTION', id: state.anomalies[0].id, selected: false });
  guide = getNextActionGuide(3, state);
  assert.equal(guide.target, 'set-anomaly-supplement');
  assert.match(guide.instruction, /取消勾选/);

  for (const anomaly of state.anomalies) {
    state = transitionDemo(state, { type: 'SET_SUPPLEMENT_SELECTION', id: anomaly.id, selected: true });
  }
  assert.equal(getNextActionGuide(3, state).target, 'request-supplement');

  state = transitionDemo(state, { type: 'REQUEST_SUPPLEMENT' });
  assert.equal(getNextActionGuide(3, state).target, 'tour-next');
});

test('step four guides supplier submission, AI precheck, human review, calculation, and release', () => {
  let state = requestSupplement();
  assert.equal(getNextActionGuide(4, state).target, 'complete-supplement');

  state = transitionDemo(state, { type: 'COMPLETE_SUPPLEMENT' });
  assert.equal(state.supplement.aiPrecheck.status, 'completed');
  let guide = getNextActionGuide(4, state);
  assert.equal(guide.target, 'verify-supplement');
  assert.match(guide.instruction, /剩余 3 项/);

  state = transitionDemo(state, { type: 'VERIFY_SUPPLEMENT', id: state.supplement.closureConditions[0].id });
  guide = getNextActionGuide(4, state);
  assert.equal(guide.target, 'verify-supplement');
  assert.match(guide.instruction, /剩余 2 项/);

  for (const condition of state.supplement.closureConditions.filter((item) => item.status !== 'verified')) {
    state = transitionDemo(state, { type: 'VERIFY_SUPPLEMENT', id: condition.id });
  }
  assert.equal(getNextActionGuide(4, state).target, 'run-formal-calculation');

  state = transitionDemo(state, { type: 'RUN_FORMAL_CALCULATION' });
  assert.equal(getNextActionGuide(4, state).target, 'release-metrics');

  state = transitionDemo(state, { type: 'RELEASE_METRICS' });
  assert.equal(getNextActionGuide(4, state).target, 'tour-next');
});

test('steps five and six guide procurement citation and final exploration', () => {
  let state = requestSupplement();
  state = transitionDemo(state, { type: 'COMPLETE_SUPPLEMENT' });
  for (const condition of state.supplement.closureConditions) {
    state = transitionDemo(state, { type: 'VERIFY_SUPPLEMENT', id: condition.id });
  }
  state = transitionDemo(state, { type: 'RUN_FORMAL_CALCULATION' });
  state = transitionDemo(state, { type: 'RELEASE_METRICS' });

  assert.equal(getNextActionGuide(5, state).target, 'cite-in-review');
  state = transitionDemo(state, { type: 'CITE_IN_REVIEW' });
  assert.equal(getNextActionGuide(5, state).target, 'tour-next');

  const finalGuide = getNextActionGuide(6, state);
  assert.equal(finalGuide.target, 'explore-system');
  assert.equal(finalGuide.status, 'complete');
  assert.match(finalGuide.title, /完整链路已完成/);
});
