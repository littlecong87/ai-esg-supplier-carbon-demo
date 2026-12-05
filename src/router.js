export const systemModules = Object.freeze([
  'dashboard',
  'suppliers',
  'ai-validation',
  'expert-review',
  'procurement',
  'remediation',
  'about',
]);

export function parseRoute(hash, { hasSession = false } = {}) {
  const value = String(hash || '').replace(/^#\/?/, '').replace(/^\//, '');
  if (!value) return { name: 'landing' };

  const [area, detail] = value.split('/');
  if (area === 'tour') {
    const step = Number(detail);
    if (!Number.isInteger(step) || step < 1 || step > 6) {
      return { name: 'tour', step: 1, readOnlySnapshot: false };
    }
    return {
      name: 'tour',
      step,
      readOnlySnapshot: !hasSession && step > 1,
    };
  }

  if (area === 'system' && systemModules.includes(detail)) {
    return {
      name: 'system',
      module: detail,
      readOnlySnapshot: !hasSession,
    };
  }

  return { name: 'landing' };
}

export function navigate(target) {
  const hash = target.startsWith('#') ? target : `#/${target.replace(/^\//, '')}`;
  if (typeof window !== 'undefined') window.location.hash = hash;
  return hash;
}

