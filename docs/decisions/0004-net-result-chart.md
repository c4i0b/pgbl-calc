# 0004 Net result chart against contribution

Amended by [0005](0005-interactive-chart.md): the net result versus contribution model stays, and the reinvested total becomes the primary solid series. Amended by [0013](0013-year-table-redemption-tax.md): the zero-line text legend was removed from the chart footer. The zero line still marks the recovered contribution. Amended by [0014](0014-absolute-year-table-and-immediate-tax.md): the PGBL and total chart lines start negative at Hoje because immediate redemption incurs 35% tax on the contribution.

## Context

The chart first plotted absolute net balances starting at zero. That hid an important effect: PGBL taxes the full redeemed balance, so an early redemption can return less than the contribution even while the absolute balance is positive. CDB taxes only gains and stays non-negative in nominal terms.

## Decision

- Keep the engine series in nominal net balances. Year 0 equals the contribution.
- Plot net result versus contribution in the interface: `deflate(balance, year) - contribution`.
- Draw the isolated PGBL line as the primary series so early negative years stay visible.
- Draw CDB 100% CDI as the alternative line.
- When the tax benefit is reinvested, draw a separate PGBL reinvestindo restituição em CDB 100% CDI line. It can turn positive earlier because of the reinvested benefit.
- Mark the zero line as "aporte recuperado" and size the axis to include negative values.

## Rejected alternatives

- Absolute net balance starting at the contribution: requires reading distance from a reference line and hides the early loss when the reinvested tax benefit is included.
- Plotting only the total with the reinvested benefit: masks the gross-tax effect that motivates the early negative period.
- Deflating the net result instead of the balance: deflates the contribution incorrectly, because the contribution is money at year 0.

## Consequences

The hero shows net gain in reais, and the benefit table reconciles it with the final net balance. The engine still returns absolute balances so future views can reuse the series.
