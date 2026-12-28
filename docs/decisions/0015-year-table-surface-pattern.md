# 0015 Year table column surfaces

## Context

The year table filled the PGBL columns and the sticky year column with the same dark background. On desktop that merged into one dark block. On mobile, the split PGBL table looked entirely dark while the comparison table kept only the year column dark.

## Decision

- Use three semantic surface levels in the year table.
- Year column: darkest surface, `--table-year-bg` mapped to `--color-panel`.
- PGBL block (`PGBL bruto`, `IR no resgate`, `PGBL líquido`): intermediate surface, `--table-pgbl-bg` mapped to `--color-card`.
- Comparison block (`Total com restituição`, `CDB 100% CDI`, `Vantagem vs. CDB`): table base with no extra fill.
- Add a subtle vertical divider after the year column and before the comparison block on desktop, using `--table-group-border`.
- Keep the same surface levels in the mobile split tables: PGBL table uses year and PGBL surfaces, comparison table uses year plus base. Amended by [0016](0016-year-table-result-line.md): the PGBL líquido, Total com restituição and CDB columns now carry a second result line inside the same cells.

## Rejected alternatives

- Removing all data fills: cleaner, but loses the visual grouping that helps read the PGBL reconciliation.
- Vertical zebra striping: consistent but does not communicate semantic groups.
- Extra fill on the advantage column: adds a fourth level and competes with the green and red value colors.

## Consequences

The column fill always means the same thing on desktop and mobile. PGBL columns remain visually grouped without merging with the sticky year column. All surfaces use theme tokens.
