# 0010 Refund wording for reinvested labels

## Context

After reviewing the interface, the user preferred the shorter and more familiar term restituição for the reinvested series and related labels instead of benefício fiscal.

## Decision

- Use PGBL reinvestindo restituição em CDB 100% CDI for the chart series, legend and tooltip. Amended by [0014](0014-absolute-year-table-and-immediate-tax.md): the year table column is labeled Total com restituição, with the full explanation in the table note.
- Use restituição in hero, benefit table, composition and the reinvestment toggle labels.
- Keep the year-one credit timing from ADR 0008 and the destination clarity in CDB 100% CDI.

## Consequences

The wording stays consistent across the interface while the calculation model is unchanged. The explanatory line in the benefit table still states that the tax benefit may raise the refund or reduce tax due.
