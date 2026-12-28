# 0013 Redemption tax column in the year table

## Context

The year table showed net PGBL results but not the tax that would be due if the plan were redeemed in each year. Users comparing early redemption against waiting for a lower regressive rate needed the explicit tax amount and rate next to the net result.

## Decision

- Add an "IR no resgate" column next to the PGBL balances. Amended by [0014](0014-absolute-year-table-and-immediate-tax.md): the final order is PGBL bruto, IR no resgate and PGBL líquido in absolute balances.
- Show the tax amount in reais followed by the rate in parentheses, such as "R$ 5.539 (35%)".
- Keep the tax cell in neutral text color because it is informational and the net result already reflects the deduction.
- Break the amount and rate into two lines on narrow viewports to keep the table free of horizontal scroll.
- Validate the annual gross balance and tax inside the engine series so the table reuses the same calculation as the chart.
- Remove the chart footer legend "Linha em R$ 0 = aporte recuperado" because the chart note and the table note already explain the net result against the contribution.

## Rejected alternatives

- Placing the tax column at the end of the table: keeps comparison columns together but separates the tax from the PGBL net result it explains.
- Coloring the tax as a negative cost: conflicts with the red already reserved for negative net results.

## Consequences

The table shows the hypothetical tax and regressive rate for every annual point, including the 10% rate at 10+ years. The value follows the inflation display and the 0% point shows R$ 0 (0%).
