# 全链路下一步操作提示 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为六步引导演示增加随业务状态变化的下一步提示框和目标按钮高亮。

**Architecture:** 新建纯函数模块，根据 `step` 和 demo state 返回提示模型；`tour.js` 渲染提示框，各步骤及底部导航通过同一提示模型标记当前目标。保持现有状态机不变。

**Tech Stack:** JavaScript ES Modules、HTML/CSS、Node.js 内置测试框架

**Spec:** `docs/superpowers/specs/2026-12-06-guided-next-action-design.md`

## Global Constraints

- 覆盖六步链路及第三、第四步的中间状态。
- 不自动替用户点击，不改变业务状态机。
- 提示框在手机端不遮挡业务内容。

## Review Focus

- 第三步部分异常确认时，提示剩余数量而不是提前生成补件。
- 第四步供应商补件、专家复验、指标放行三个状态顺序正确。
- 每一步完成后，提示明确转向底部“下一步”。
- 只读快照不显示误导性的可操作提示。
- 第六步提示链路完成并指向自由探索。

---

### Task 1: 下一步提示状态模型

**Files:**
- Create: `src/domain/next-action-guide.js`
- Create: `tests/next-action-guide.test.js`

**Interfaces:**
- Consumes: `step: number` 与 `state: DemoState`
- Produces: `getNextActionGuide(step, state): { status, title, instruction, outcome, target }`

- [ ] **Step 1: Write failing tests for all six steps and key intermediate states**
- [ ] **Step 2: Run `node --test tests/next-action-guide.test.js` and verify expected failures**
- [ ] **Step 3: Implement `getNextActionGuide(step, state)` as a pure function**
- [ ] **Step 4: Run the focused test and verify all cases pass**

### Task 2: 提示框与目标高亮

**Files:**
- Modify: `src/views/tour.js`
- Modify: `src/components/tour-controls.js`
- Modify: `src/styles/components.css`
- Modify: `src/styles/responsive.css`
- Modify: `tests/content-contract.test.js`

**Interfaces:**
- Consumes: Task 1 `getNextActionGuide`
- Produces: `.next-action-guide` 提示框与 `[data-guide-focus]` 当前操作高亮

- [ ] **Step 1: Write a failing rendering contract test for prompt copy and focused target**
- [ ] **Step 2: Run focused tests and verify the failure**
- [ ] **Step 3: Render the prompt and add focus attributes to step actions and navigation**
- [ ] **Step 4: Add responsive, non-blocking visual styles**
- [ ] **Step 5: Run focused tests and verify they pass**

### Task 3: 全量验证与发布

**Files:**
- Modify: none unless verification exposes a defect

- [ ] **Step 1: Run `npm test`**
- [ ] **Step 2: Run `npm run build` and `git diff --check`**
- [ ] **Step 3: Commit and push to `main`**
- [ ] **Step 4: Verify GitHub Pages deployment and public HTTP 200**
