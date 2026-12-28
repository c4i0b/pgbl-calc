# PGBL Calc

Static React and Vite calculator for Brazilian PGBL plans. Every command runs in the tooling container through `just`.

## Environment essentials

- Host needs `podman`, `just` and `gh`. Everything else is in the image.
- `just image` builds `pgbl-calc/tooling:dev` and enables `.githooks`.
- Run `just gate` before committing. The pre-commit hook repeats it.

## Rules

- Test-first, always. The test is written or adjusted before or with the implementation.
- Cheapest layer first: pure math in `src/engine` with unit tests. UI tests prove wiring only.
- Config changes stay in `src/config`: tax tables, market assumptions, funds and alternatives.
- `src/engine` must not import React or `src/ui`. Keep files below 400 lines. `just check` enforces both.
- Theme changes go through tokens at the top of `src/ui/theme.css`. Do not hardcode palette colors in components.
- Use the product UI copy in Brazilian Portuguese. Docs, README and commit prose are English.
- Docs follow writing style: no em dash and no semicolon. Update the index when adding a doc.
- Never commit `research/`. It is ignored working material.
- Never retag or rewrite published release history. Fix forward with a new version.
- Merging to `main` never deploys. Only a published release reaches GitHub Pages.

## Docs

- [docs/README.md](docs/README.md) is the index with trust labels and budgets.
- [docs/environment.md](docs/environment.md) covers the container and host contract.
- [docs/development.md](docs/development.md) covers tests, boundaries and theme rules.
- [docs/methodology.md](docs/methodology.md) covers the calculation model.
- [docs/releases.md](docs/releases.md) covers release and Pages deployment.
- [docs/tax-2026.md](docs/tax-2026.md) and [docs/funds.md](docs/funds.md) hold reference data.
- [docs/decisions/0001-product-model.md](docs/decisions/0001-product-model.md), [docs/decisions/0002-modular-engine.md](docs/decisions/0002-modular-engine.md), [docs/decisions/0003-release-pages.md](docs/decisions/0003-release-pages.md), [docs/decisions/0004-net-result-chart.md](docs/decisions/0004-net-result-chart.md), [docs/decisions/0005-interactive-chart.md](docs/decisions/0005-interactive-chart.md), [docs/decisions/0006-fund-picker-and-metrics.md](docs/decisions/0006-fund-picker-and-metrics.md), [docs/decisions/0007-mobile-chart-and-picker.md](docs/decisions/0007-mobile-chart-and-picker.md), [docs/decisions/0008-benefit-timing.md](docs/decisions/0008-benefit-timing.md), [docs/decisions/0009-year-table.md](docs/decisions/0009-year-table.md), [docs/decisions/0010-refund-wording.md](docs/decisions/0010-refund-wording.md), [docs/decisions/0011-ten-year-horizon.md](docs/decisions/0011-ten-year-horizon.md), [docs/decisions/0012-remove-marginal-copy.md](docs/decisions/0012-remove-marginal-copy.md) and [docs/decisions/0013-year-table-redemption-tax.md](docs/decisions/0013-year-table-redemption-tax.md), [docs/decisions/0014-absolute-year-table-and-immediate-tax.md](docs/decisions/0014-absolute-year-table-and-immediate-tax.md) and [docs/decisions/0015-year-table-surface-pattern.md](docs/decisions/0015-year-table-surface-pattern.md) and [docs/decisions/0016-year-table-result-line.md](docs/decisions/0016-year-table-result-line.md) and [docs/decisions/0017-concise-ui-copy.md](docs/decisions/0017-concise-ui-copy.md) and [docs/decisions/0018-low-income-cdb-warning.md](docs/decisions/0018-low-income-cdb-warning.md) record product, engine, release and UI decisions.
