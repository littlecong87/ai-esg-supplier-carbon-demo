# Expand ESG Demo Modules Implementation Plan

> **For agentic workers:** This plan is being executed in the current session. Keep the six-step guided journey and its shared demo state intact.

**Goal:** Make the freely explored product modules feel like a connected supplier carbon-data workflow, with a portfolio view, provenance, expert decisions, procurement use, and remediation follow-through.

**Architecture:** Extend the existing `demoData` and `transitionDemo` model rather than introducing a second state system. Supplier, evidence, review, procurement, and remediation screens will read the same scenario state; lightweight UI selections remain in `uiState` in `app.js`.

**Tech Stack:** Existing vanilla JavaScript ES modules, semantic HTML templates, CSS, and GitHub Pages build.

**Spec:** User requests to enrich supplier data with data-source and verification overviews and to make every module—including expert verification and issue confirmation—more complete.

## Global Constraints

- Preserve the guided six-step journey, next-action coach mark, and current route names.
- Keep all sample supplier and business data explicitly marked as simulated.
- Preserve expert and procurement decision boundaries; AI suggestions do not approve data or select suppliers.
- Keep the desktop and mobile layouts usable without adding dependencies.
- Do not run local tests; verify with build and diff checks, then inspect the GitHub workflow result if network access returns.

## Review Focus

- Supplier, source, and verification totals should agree with the rendered sample records; the overview must label the data as simulated.
- Source type, source period, record count, and provenance must remain visible when a supplier or field is selected.
- Expert decisions and remediation status must continue to reflect the same shared state across modules.
- Procurement must not display trusted carbon metrics before expert release or imply automatic supplier selection.
- Responsive tables and queues must remain readable on narrow screens.

---

### Task 1: Build a connected supplier and source overview

**Files:**
- Modify: `src/data/demo-data.js`
- Modify: `src/views/dashboard.js`
- Modify: `src/views/suppliers.js`
- Modify: `src/app.js`
- Modify: `src/styles/components.css`
- Modify: `src/styles/responsive.css`

**Deliverable:** Dashboard shows portfolio status and pending work. Supplier data offers overview, source inventory, and verification queue views, including PDF, Excel, and API channels, with supplier, period, completeness, verification status, and openable Huachen detail.

### Task 2: Expand field evidence and expert decisions

**Files:**
- Modify: `src/components/evidence-panel.js`
- Modify: `src/views/ai-validation.js`
- Modify: `src/views/expert-review.js`
- Modify: `src/domain/demo-state.js`
- Modify: `src/app.js`
- Modify: `src/styles/components.css`
- Modify: `src/styles/responsive.css`

**Deliverable:** AI results show multiple source formats and field-level values, locations, confidence, and rule status. Expert review shows queue context and per-issue evidence, records confirmation decisions, and provides the correct next action for supplement or recheck.

### Task 3: Connect procurement and remediation detail

**Files:**
- Modify: `src/data/demo-data.js`
- Modify: `src/views/procurement.js`
- Modify: `src/views/remediation.js`
- Modify: `src/styles/components.css`
- Modify: `src/styles/responsive.css`

**Deliverable:** Procurement shows a comparable supplier view, release state, supporting indicators, decision boundaries, and citation record. Remediation shows owners, deadlines, evidence, closure conditions, and audit trail from the shared demo state.

### Task 4: Verify the integrated experience

**Files:**
- Inspect: all files above plus the current guided tour and module registry.

- [ ] Run `npm run build` and confirm the production bundle is generated.
- [ ] Run `git diff --check` and confirm no whitespace errors.
- [ ] Review the module flow and mobile styles without manually running tests.
- [ ] Commit the completed work and push when GitHub connectivity permits; observe the automatic CI and Pages deployment result.
