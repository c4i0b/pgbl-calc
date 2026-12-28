# 0016 Result line and column order in the year table

## Context

The year table showed absolute balances after tax, while the chart plots net result versus the contribution for three series: PGBL reinvestindo restituição, PGBL líquido and CDB 100% CDI. Users missed the chart reading in the table, but three new columns would overload the layout.

## Decision

- Show balance and net result versus contribution in the same cell for the three chart series: PGBL líquido, Total com restituição and CDB 100% CDI.
- Keep the balance as the primary line and show the result beneath it in smaller type, colored positive or negative to match the chart.
- Round the result line from the same series values used by the chart so table and tooltip agree.
- Keep the column order: Ano, PGBL bruto, IR no resgate, PGBL líquido, Total com restituição, CDB 100% CDI, Vantagem vs. CDB.
  - PGBL bruto minus IR no resgate reads left to right into PGBL líquido.
  - Total com restituição builds on PGBL líquido.
  - Total minus CDB reads left to right into Vantagem vs. CDB.

## Rejected alternatives

- Three additional result columns: crowded on desktop and worse on mobile.
- Replacing balance columns with results: breaks the visible gross minus tax reconciliation.
- A view toggle between balances and results: adds an extra interaction and hides half the information.

## Consequences

Each chart series column shows both the balance and the chart result without adding columns. The reconciliation of PGBL bruto and IR remains intact. Mobile tables keep four columns each.
