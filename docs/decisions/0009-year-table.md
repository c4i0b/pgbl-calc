# 0009 Year table below the chart

## Context

The chart shows the trend and the desktop tooltip exposes individual years, but there was no persistent way to read exact values for every year, especially on mobile where the tooltip is intentionally disabled.

## Decision

- Add a year table inside the result card below the chart, always visible with a "Valores por ano" heading.
- Reuse the same chart series data: values are net result after tax minus the contribution. Negative cells mean the contribution has not been recovered.
- Columns are Ano, PGBL líquido, PGBL reinvestindo restituição em CDB 100% CDI when reinvesting with a positive benefit, CDB 100% CDI and Vantagem vs. CDB.
- Keep row building and column selection in pure helpers in `src/ui/year-table.ts`. The presentational component lives in `src/ui/components/YearTable.tsx` and formatting uses the shared currency helpers.
- On mobile the table scrolls horizontally with a sticky year column.

## Rejected alternatives

- Collapsible disclosure: adds an extra interaction step to read values that are already secondary to the chart.
- Separate calculations in the table component: risks drifting from the chart values.
- One card per year instead of a table: harder to compare columns across years.

## Consequences

Users can inspect exact values for years 0 to 10+ on desktop and mobile. The table follows inflation mode and hides the reinvested column when that series is not shown.
