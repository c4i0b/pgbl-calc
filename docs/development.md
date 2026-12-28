# Development policy

This repository follows a test-first, container-first workflow. The gate in `tools/gate` is the contract.

## Core rules

1. Test-first, always. Write or adjust the test before or with the implementation. Code never lands bare.
2. Cheapest layer first. Pure math belongs in `src/engine` and is pinned with unit tests in `tests/*.test.ts`. UI tests in `tests/App.test.tsx` prove wiring and interaction only.
3. Refactor for testability. If a behavior can only be checked through the DOM, move the decision into the engine or a pure helper first.
4. One guarded entry point. `compareAll` and `calculateTaxBenefit` normalize input at the boundary. Components do not re-implement tax or return math.
5. Warnings at root cause. Fix the warning. Do not filter it away.
6. Dead code is deleted, never commented out.
7. One definition per repeated constant. Tax tables, market spreads, fund fees and alternatives live in `src/config`.
8. Split on a named seam. `src/engine` must not import React or anything from `src/ui`. The boundary is checked by `just check`.
9. File ceiling. Keep files below 400 lines. When a file grows by responsibility, split along the named seam: config, engine, formatting, component, theme.
10. API shape. Extend the `SimulationInput` options struct instead of adding parallel entry points.
11. Docs prose is English, with no em dash and no semicolon. The product interface stays in Brazilian Portuguese.
12. Gate over prose. `just check` enforces doc budgets, index coverage, module boundaries and file ceilings. Do not restate its output in docs.

## Theme and components

- Palette tokens live in `src/ui/theme.css` at the top of the file. Change `--color-*`, `--surface-*` and radius tokens there, not in component markup.
- Shared layout and component rules live in `src/ui/styles`, split by surface area.
- Reusable views live in `src/ui/components`. Formatting helpers live in `src/ui/format`.
- Inline styles are only acceptable for dynamic geometry, such as slider fill percentages, chart coordinates, tooltip position and comparison bar widths.
- The interactive chart lives in `NetResultChart.tsx`. Keep series definitions, axis, hit testing and tooltip row helpers pure in `src/ui/chart.ts`.
- The visual chart tooltip is `aria-hidden`. Keyboard updates go to the hidden chart status node, never pointer hover.

## Test pyramid

- Pure logic lives in `src/engine`, `src/config`, `src/ui/chart.ts` and `src/ui/format`. Most tests pin those decisions without a DOM: `tests/irpf.test.ts`, `tests/returns.test.ts`, `tests/comparison.test.ts`, `tests/chart.test.ts` and `tests/format.test.ts`.
- UI integration in `tests/App.test.tsx` pins wiring, visibility and event handling only. It does not duplicate math already pinned at the unit layer.
- Shared fixtures live in `tests/fixtures.ts`: default simulation input, override helper, comparison options, custom fund input and chart geometry helpers. Add reusable scenario data there instead of copying literals across suites.
- The gate runs offline and rejects view-layer imports in pure logic test files. Browser pointer and touch layout checks stay manual or local. Snapping and tooltip row decisions are pure helpers with unit tests.

## Tests

- `tests/irpf.test.ts` pins tax tables, INSS, redutor and deduction cap.
- `tests/returns.test.ts` pins fund rates, regressive tables and single-contribution math.
- `tests/comparison.test.ts` pins the default scenario, custom funds, alternative seam and series.
- `tests/chart.test.ts` pins series order, y-axis ticks, pointer snapping, tooltip side and tooltip rows.
- `tests/year-table.test.ts` pins year table row building and column visibility.
- `tests/format.test.ts` pins currency formatting helpers.
- `tests/App.test.tsx` pins wiring, selection, toggles, inflation controls and visible reference data.
- `tests/ChartInteraction.test.tsx` pins desktop chart interaction and the mobile static-chart rules.
- The suite is offline by default. Do not add network calls to tests.

## Change flow

1. Add or adjust the cheapest test.
2. Update config or engine.
3. Update components or styles.
4. Run `just gate`.
5. Commit. The pre-commit hook repeats the gate in the container.

## Current product scope

The model covers a CLT taxpayer with no dependents or extra deductions, one annual contribution per year held for the target period, and comparison against CDB 100% CDI. Contributions above the 12% deduction cap are allowed and are not deductible. The UI excludes 13º and PLR from the income input.
