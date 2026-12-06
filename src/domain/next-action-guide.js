function guide(status, title, instruction, outcome, target) {
  return { status, title, instruction, outcome, target };
}

export function getNextActionGuide(step, state) {
  if (step === 1) {
    return state.completedSteps.includes(1)
      ? guide('ready', '材料接入已完成', '点击页面底部“下一步”，进入 AI 解析与证据定位。', '系统将展示字段如何回到原始材料。', 'tour-next')
      : guide('active', '下一步：确认材料', '查看报告、Excel 台账、凭证和 API 系统数据及预检结果后，点击“确认材料并解锁下一步”。', '材料确认后才能继续核验，原始数据仍不会直接进入采购。', 'complete-step');
  }

  if (step === 2) {
    return state.completedSteps.includes(2)
      ? guide('ready', 'AI 证据定位已查看', '点击页面底部“下一步”，进入规则校验。', '系统将把疑点和证据整理为待处理事项。', 'tour-next')
      : guide('active', '下一步：查看 AI 证据定位', '切换右侧字段列表查看对应原文位置，确认理解后点击“确认已查看 AI 证据定位”。', '这一步只确认 AI 找到了什么，不代表异常已经成立。', 'complete-step');
  }

  if (step === 3) {
    if (state.supplement.status === 'not-requested') {
      const selected = state.anomalies.filter((item) => ['included', 'confirmed', 'closed'].includes(item.status)).length;
      if (!selected) {
        return guide('active', '下一步：勾选需补充事项', '查看 AI 风险、依据和处理建议；把确实需要供应商补充的项目勾选加入清单。选错时可取消勾选。', '只有勾选项会进入供应商任务；未勾选风险仍需人工处理。', 'set-anomaly-supplement');
      }
      const excluded = state.anomalies.length - selected;
      return guide('active', '下一步：生成补件任务', `当前已勾选 ${selected} 项，点击“生成供应商补件任务（${selected} 项）”。若发现选错，可取消勾选；${excluded ? `${excluded} 项未勾选风险不会进入本次任务。` : '本次风险均已纳入补件。'}`, '任务只会带入勾选项；未勾选风险不会自动视为已解决。', 'request-supplement');
    }
    return guide('ready', '补件任务已生成', '点击页面底部“下一步”，查看供应商提交、AI 自动核验和人工复查。', '完成逐项复查后执行正式核算，再由人工审核放行指标。', 'tour-next');
  }

  if (step === 4) {
    if (state.metricsReleased) {
      return guide('ready', '可信指标已放行', '点击页面底部“下一步”，把可信结果用于采购评审。', '采购会看到已核验指标，但系统不会自动作出采购结论。', 'tour-next');
    }
    if (state.supplement.status === 'requested') {
      const conditions = state.supplement.closureConditions || [];
      return guide('active', '下一步：模拟供应商补件', `点击“模拟供应商提交补件”，完成本次任务中的 ${conditions.length} 项要求：${conditions.map((item) => item.title).join('；')}。`, '提交后先由 AI 检查完整性、关联关系和期间，再进入人工复查。', 'complete-supplement');
    }
    const remaining = state.supplement.closureConditions.filter((item) => item.status !== 'verified').length;
    if (remaining > 0) {
      return guide('active', '下一步：人工复查 AI 预核验', `AI 已自动检查材料完整性、字段关联和报告期间；请对照原始依据，逐项点击“人工复查通过”，剩余 ${remaining} 项。`, '人工复查决定是否满足关闭条件，AI 预核验本身不会放行指标。', 'verify-supplement');
    }
    const taskIds = new Set(state.supplement.closureConditions.map((item) => item.id));
    const risksOutsideTask = state.anomalies.filter((item) => !taskIds.has(item.id) && item.status !== 'closed');
    if (risksOutsideTask.length) {
      return guide('active', '下一步：记录未纳入项的处理结论', `本次任务外还有 ${risksOutsideTask.length} 项风险。逐项填写处理依据，再点击“记录无需供应商补件”；没有供应商补件任务不等于风险已关闭。`, '所有异常都有补件复查或人工处理记录后，才可执行正式核算。', 'resolve-without-supplement');
    }
    if (state.supplement.calculation?.status !== 'completed') {
      return guide('active', '人工复查全部通过', '点击“执行正式核算”，按已确认的边界、功能单位与因子版本生成结果。', '核算结果会记录公式、批次、版本与数据来源；完成后再由人工审核放行。', 'run-formal-calculation');
    }
    return guide('active', '正式核算已完成', '核对核算口径和计算结果后，点击“审核结果并放行”。', '放行后可信指标才会进入采购评审。', 'release-metrics');
  }

  if (step === 5) {
    return state.procurementCitation.accepted
      ? guide('ready', '采购引用已记录', '点击页面底部“下一步”，查看整条链路产生的业务价值。', '系统将汇总效率、可信覆盖、业务采纳和整改结果。', 'tour-next')
      : guide('active', '下一步：形成业务采纳证据', '点击“引用本次核验结果”，记录采购评审对可信指标的实际使用。', '这里只记录决策依据，最终供应商选择仍由采购负责人决定。', 'cite-in-review');
  }

  return guide('complete', '完整链路已完成', '点击“继续自由探索”，查看各业务模块和完整产品结构。', '你已经完成材料接入、AI 核验、人工复查、采购引用和价值验证。', 'explore-system');
}
