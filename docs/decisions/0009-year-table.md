# 0009 Year table below the chart

## Context

The chart shows the trend and the desktop tooltip exposes individual years, but there was no persistent way to read exact values for every year, especially on mobile where the tooltip is intentionally disabled.

## Decision

- Add a year table inside the result card below the chart, always visible with a "Valores por ano" heading.
- Reuse the chart series data to show absolute balances after tax. Amended by [0014](0014-absolute-year-table-and-immediate-tax.md): each row reconciles PGBL bruto minus IR into PGBL líquido and total minus CDB into advantage.
- Columns are Ano, PGBL bruto, IR no resgate with the amount and percentage, PGBL líquido, Total com restituição when reinvesting with a positive benefit, CDB 100% CDI and Vantagem vs. CDB. Amended by [0013](0013-year-table-redemption-tax.md) and [0014](0014-absolute-year-table-and-immediate-tax.md).
- Keep row building and column selection in pure helpers in `src/ui/year-table.ts`. The presentational component lives in `src/ui/components/YearTable.tsx` and formatting uses the shared currency helpers.
- On mobile the single table splits into two stacked four-column tables, one for PGBL and one for the comparison, so neither scrolls horizontally.

## Rejected alternatives

- Collapsible disclosure: adds an extra interaction step to read values that are already secondary to the chart.
- Separate calculations in the table component: risks drifting from the chart values.
- One card per year instead of a table: harder to compare columns across years.

## Consequences

Users can inspect exact values for years 0 to 10+ on desktop and mobile. The table follows inflation mode, hides the reinvested column when that series is not shown and shows the chart result line under each balance. Amended by [0016](0016-year-table-result-line.md).
