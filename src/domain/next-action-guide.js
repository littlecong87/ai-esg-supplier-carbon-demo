function guide(status, title, instruction, outcome, target) {
  return { status, title, instruction, outcome, target };
}

export function getNextActionGuide(step, state) {
  if (step === 1) {
    return state.completedSteps.includes(1)
      ? guide('ready', '材料接入已完成', '点击页面底部“下一步”，进入 AI 解析与证据定位。', '系统将展示字段如何回到原始材料。', 'tour-next')
      : guide('active', '下一步：确认数据来源', '查看报告、Excel 台账、凭证和 API 系统数据及预检结果后，点击“确认材料并解锁下一步”。', '材料确认后才能继续核验，原始数据仍不会直接进入采购。', 'complete-step');
  }

  if (step === 2) {
    return state.completedSteps.includes(2)
      ? guide('ready', 'AI 证据定位已查看', '点击页面底部“下一步”，进入规则校验。', '系统将把疑点转换成需要人工确认的数据异常。', 'tour-next')
      : guide('active', '下一步：查看 AI 证据定位', '切换右侧字段列表查看对应原文位置，确认理解后点击“确认已查看 AI 证据定位”。', '这一步只确认 AI 找到了什么，不代表异常已经成立。', 'complete-step');
  }

  if (step === 3) {
    const unresolved = state.anomalies.filter((item) => item.status === 'unresolved').length;
    if (unresolved > 0) {
      return guide('active', '下一步：逐项确认异常', `依次查看异常依据并点击“确认问题”，剩余 ${unresolved} 项。`, '全部确认后，系统才允许生成供应商补件任务。', 'confirm-anomaly');
    }
    if (state.supplement.status === 'not-requested') {
      return guide('active', '三项异常已确认', '点击“生成补件任务”，把问题转成有责任人和关闭条件的任务。', '补件任务生成后，异常处理才能进入专家复核环节。', 'request-supplement');
    }
    return guide('ready', '补件任务已生成', '点击页面底部“下一步”，进入供应商补件与专家复核。', '下一步将模拟补件、逐项复验和指标放行。', 'tour-next');
  }

  if (step === 4) {
    if (state.metricsReleased) {
      return guide('ready', '可信指标已放行', '点击页面底部“下一步”，把可信结果用于采购评审。', '采购会看到已核验指标，但系统不会自动作出采购结论。', 'tour-next');
    }
    if (state.supplement.status === 'requested') {
      return guide('active', '下一步：模拟供应商补件', '点击“模拟供应商完成补件”，提交运输数据、更新因子并补交凭证。', '补件提交后，三项关闭条件会进入待专家复验状态。', 'complete-supplement');
    }
    const remaining = state.supplement.closureConditions.filter((item) => item.status !== 'verified').length;
    if (remaining > 0) {
      return guide('active', '下一步：专家逐项复验', `点击每项右侧“专家确认”，剩余 ${remaining} 项。`, '三项全部通过后，系统才允许放行可信指标。', 'verify-supplement');
    }
    return guide('active', '复验全部通过', '点击“放行可信指标”，授予结果正式业务使用资格。', '放行操作会保留专家责任和完整审计记录。', 'release-metrics');
  }

  if (step === 5) {
    return state.procurementCitation.accepted
      ? guide('ready', '采购引用已记录', '点击页面底部“下一步”，查看整条链路产生的业务价值。', '系统将汇总效率、可信覆盖、业务采纳和整改结果。', 'tour-next')
      : guide('active', '下一步：形成业务采纳证据', '点击“引用本次核验结果”，记录采购评审对可信指标的实际使用。', '这里只记录决策依据，最终供应商选择仍由采购负责人决定。', 'cite-in-review');
  }

  return guide('complete', '完整链路已完成', '点击“继续自由探索”，查看各业务模块和完整产品结构。', '你已经完成材料接入、AI 核验、专家复核、采购引用和价值验证。', 'explore-system');
}
