export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderSupplementFields(fields = []) {
  if (!fields.length) return '';
  return `<ul class="expert-supplement-field-list">${fields.map((field) => `<li><span>${escapeHtml(field.name)}</span><b>${escapeHtml(field.value)}</b></li>`).join('')}</ul>`;
}

function renderFieldRow(field = {}) {
  return `<div class="expert-field-row">
    <input type="text" data-extra-field-name aria-label="补充字段名称" placeholder="字段名称，例如：运输方式" value="${escapeHtml(field.name || '')}">
    <input type="text" data-extra-field-value aria-label="补充字段内容" placeholder="字段内容，例如：公路运输" value="${escapeHtml(field.value || '')}">
    <button type="button" class="text-button" data-action="remove-anomaly-field">移除</button>
  </div>`;
}

export function renderExpertAnomalyEditor(anomaly, { editable = false, compact = false } = {}) {
  const fields = Array.isArray(anomaly.supplementFields) && anomaly.supplementFields.length
    ? anomaly.supplementFields
    : [{}];
  const hasSavedExpertInfo = Boolean(anomaly.expertResolution || anomaly.expertNote || anomaly.supplementFields?.length);
  if (!editable && !hasSavedExpertInfo) return '';
  const savedContent = `${hasSavedExpertInfo ? '<p class="expert-edit-saved-note">已保存专家编辑信息；保存的处理意见将用于生成补件关闭条件。</p>' : ''}${anomaly.expertNote ? `<div class="expert-review-note"><strong>专家核验备注</strong><p>${escapeHtml(anomaly.expertNote)}</p></div>` : ''}${anomaly.supplementFields?.length ? `<div class="expert-supplement-fields"><strong>专家补充字段</strong>${renderSupplementFields(anomaly.supplementFields)}</div>` : ''}`;
  return editable ? `
    <details class="expert-edit-panel ${compact ? 'compact' : ''}">
      <summary><span class="expert-edit-summary-title">${compact ? '编辑处理意见与字段' : hasSavedExpertInfo ? '编辑专家信息' : '专家编辑 / 补充信息'}</span><small>${compact ? '专家编辑 / 补充信息 · 录入备注或新增字段' : '修改处理建议、录入核验备注或新增字段'}</small></summary>
      <div class="expert-edit-body" data-anomaly-editor data-id="${escapeHtml(anomaly.id)}" data-dirty="false">
        ${savedContent}
        <label class="expert-edit-label">专家处理意见（可编辑）
          <textarea data-expert-resolution rows="3">${escapeHtml(anomaly.expertResolution || anomaly.resolution)}</textarea>
        </label>
        <label class="expert-edit-label">专家核验备注
          <textarea data-expert-note rows="2" placeholder="记录判断依据、供应商沟通结论或特殊处理说明">${escapeHtml(anomaly.expertNote || '')}</textarea>
        </label>
        <div class="expert-fields-editor">
          <div class="expert-fields-editor-heading"><div><strong>补充字段信息</strong><small>字段会随补件任务下发，便于供应商逐项补充</small></div><button type="button" class="text-button" data-action="add-anomaly-field">＋添加字段</button></div>
          <div class="expert-field-rows">${fields.map(renderFieldRow).join('')}</div>
        </div>
        <div class="expert-edit-actions"><small data-editor-status>填写完成后保存；保存内容会用于补件要求和关闭条件。</small><button type="button" class="button button-secondary" data-action="save-anomaly-details">保存处理信息</button></div>
      </div>
    </details>
  ` : `${savedContent}`;
}
