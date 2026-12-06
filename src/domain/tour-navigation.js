export function getHighestUnlockedStep(state) {
  if (state.procurementCitation?.accepted) return 6;
  if (state.metricsReleased) return 5;
  if (state.supplement?.status && state.supplement.status !== 'not-requested') return 4;
  if (state.completedSteps?.includes(2)) return 3;
  if (state.completedSteps?.includes(1)) return 2;
  return 1;
}

export function resolveTourStep(requestedStep, state) {
  const highestUnlocked = getHighestUnlockedStep(state);
  if (requestedStep > highestUnlocked) {
    return { step: highestUnlocked, redirected: true };
  }
  return { step: requestedStep, redirected: false };
}

