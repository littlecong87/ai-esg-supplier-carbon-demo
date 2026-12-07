import { renderDashboard } from './dashboard.js';
import { renderSuppliers } from './suppliers.js';
import { renderAiValidation } from './ai-validation.js';
import { renderExpertReview } from './expert-review.js';
import { renderProcurement } from './procurement.js';
import { renderRemediation } from './remediation.js';
import { renderAbout } from './about.js';

export const moduleRegistry = Object.freeze([
  ['about', 'Demo 说明', 'Demo 说明', renderAbout],
  ['dashboard', '经营驾驶舱', '经营驾驶舱', renderDashboard],
  ['suppliers', '供应商数据', '供应商数据工作台', renderSuppliers],
  ['ai-validation', 'AI 核验中心', 'AI 核验中心', renderAiValidation],
  ['expert-review', '专家复核台', '专家复核台', renderExpertReview],
  ['procurement', '绿色采购评审', '绿色采购评审', renderProcurement],
  ['remediation', '整改与价值追踪', '整改与价值追踪', renderRemediation],
].map(([id, navLabel, title, render]) => ({
  id,
  route: `#/system/${id}`,
  navLabel,
  title,
  render,
})));

export function getModule(id) {
  return moduleRegistry.find((module) => module.id === id) || moduleRegistry[0];
}

