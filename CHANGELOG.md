# Changelog

All notable changes to this project are documented here. The format follows Keep a Changelog and versions follow Semantic Versioning.

## [0.7.0] - 2026-12-28

### Added

- Highlighted hero warning when CDB 100% CDI beats or ties the PGBL in the selected scenario, including the zero-tax-benefit case and tie handling.

### Changed

- Replaced "renda isenta de IR" with "sem IR a deduzir neste ano" in metrics and benefit card.
- Composition callout explains that PGBL is not worth it when redemption taxes the total balance while CDB taxes only gains.
- Break-even metric shows the actual year above the horizon and labels the no-break case clearly.

## [0.6.1] - 2026-12-28

### Changed

- Year table notes are shorter, bulleted and ordered like the columns.
- Chart footer, composition callout and net cost tooltip use more concise copy.
- Removed em dash placeholders from the benefit card.
- Year table notes moved below the table.

## [0.6.0] - 2026-12-28

### Added

- Year table shows the chart net result versus contribution beneath the balance for PGBL líquido, Total com restituição and CDB 100% CDI.

## [0.5.1] - 2026-12-28

### Changed

- Year table uses three semantic column surfaces across desktop and mobile: darker year column, intermediate PGBL block and base comparison block with subtle group dividers.

## [0.5.0] - 2026-12-28

### Added

- Year table shows absolute balances with PGBL bruto, IR no resgate with amount and rate, PGBL líquido, Total com restituição, CDB 100% CDI and Vantagem vs. CDB so each row reconciles.
- Year zero applies the 35% PGBL redemption tax on the contribution, while CDB remains at the contribution because tax applies only to gains.

### Changed

- PGBL and total chart lines now start negative at Hoje due to the immediate redemption tax.
- PGBL bruto, IR no resgate and PGBL líquido share the darker column background.
- On mobile the year table splits into "PGBL por ano" and "Comparação por ano" to stay legible without horizontal scroll.
- Removed the chart footer note "Linha em R$ 0 = aporte recuperado".

## [0.4.0] - 2026-12-28

### Changed

- Curated Selic/DI fund list now ordered by attractiveness: BTG, MIO Vinci DI, Trend, Itaú Index Simples Selic and Brasilprev RT Clássico VIII.
- Replaced Brasilprev RT Clássico IV with Clássico VIII and removed Bradesco RF-A from the curated list.

## [0.3.0] - 2026-12-28

### Added

- PGBL calculator with annual taxable income, complete declaration only, regressive regime and a 10+ year horizon (10 years plus one day at the final point).
- Curated comparison of four PGBL funds against CDB 100% CDI with ANBIMA fee links and a custom fund form.
- Collapsible fund picker above the chart with selected fund summary, manager, admin and performance fee chips, ANBIMA link and expanded ranked list.
- Interactive chart on desktop with hover, keyboard navigation, tooltip with net result and net balance per series, and clear positive and negative color semantics.
- Always-visible year table below the chart with responsive column headers and a 10+ year final row.
- Optional inflation controls with an expected preset and slider, enabled only while the inflation toggle is on.
- Concept-driven theme tokens, shared fund option components, pure year-table helpers and reusable test fixtures.
- Release-driven GitHub Pages deployment and CI change gate.

### Changed

- Tax benefit is credited one year after the contribution and compounds for the remaining nine years plus one day in the 10+ horizon.
- Inflation and Selic controls follow the same pattern: a quick preset plus a free slider.
- Hero, benefit table and composition use restituição wording and show that the benefit is reinvested in CDB 100% CDI.
- Net cost strip shows the annual contribution minus tax benefit instead of a marginal rate or monthly income.
- Metric row focuses on tax benefit, redemption tax and CDB break-even.

### Fixed

- Mobile chart is static with no tooltip, guide, markers or keyboard focus.
- Mobile fund picker spacing and expanded option card borders are consistent.
- Tables fit mobile widths without horizontal scroll.
- Consistent green and red colors for relevant gains and losses across hero, metrics, chart tooltip, table and benefit table.
