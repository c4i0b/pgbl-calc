# 0014 Absolute year table and immediate redemption tax

## Context

The year table mixed two bases: balances were shown as net result minus the contribution while the new IR no resgate column showed the absolute tax. Users could not reconcile PGBL bruto, IR and PGBL líquido within a row. The year zero point also showed no tax, even though an immediate PGBL redemption already incurs the 35% regressive rate on the full balance.

## Decision

- Show absolute balances after tax in the year table: PGBL bruto, IR no resgate, PGBL líquido, Total com restituição, CDB 100% CDI and Vantagem vs. CDB.
- Make each row reconcile: PGBL líquido = PGBL bruto − IR no resgate, Total com restituição = PGBL líquido + reinvested restituição when shown, and Vantagem vs. CDB = total − CDB.
- At year zero, tax the PGBL immediately at 35% on the contribution. CDB remains at the contribution because tax applies only to gains.
- Keep the tax benefit credited one year after the contribution, so Total com restituição equals PGBL líquido at year zero.
- Start the PGBL and total chart lines negative at Hoje because the net balance after immediate redemption tax is below the contribution. CDB starts at zero net result.
- Keep the darker background across the PGBL block: PGBL bruto, IR no resgate and PGBL líquido. Amended by [0015](0015-year-table-surface-pattern.md): the year column, PGBL block and comparison block now use three semantic surface levels.
- Round displayed whole reais from gross and tax, deriving net and advantage from the rounded values so the displayed row arithmetic always closes.
- On narrow screens split the table into "PGBL por ano" with bruto, IR and líquido and "Comparação por ano" with total, CDB and vantagem so each table stays legible without horizontal scroll.

## Rejected alternatives

- Keeping the table in result-versus-contribution values: hides the direct gross minus tax reconciliation.
- Showing PGBL bruto only on desktop: splits the table semantics across viewports.
- Ignoring immediate tax at year zero: keeps the chart start at zero but breaks the legal regressive table at the first point.

## Consequences

Every table row is self-consistent in reais and percentages. The default scenario starts at PGBL bruto R$ 14.400, IR R$ 5.040 (35%), PGBL líquido R$ 9.360 and advantage -R$ 5.040 against CDB. The final 10+ year point remains unchanged.
