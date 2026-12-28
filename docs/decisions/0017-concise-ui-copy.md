# 0017 Concise UI copy and no em dash

## Context

The year table note had grown into a long paragraph mixing reading keys, formulas, tax timing and reinvestment rules. Other interface copy repeated the same explanations, and two empty-value placeholders used an em dash.

## Decision

- Replace the year table paragraph with four short bullet notes ordered like the table: reading key, PGBL reconciliation, Total com restituição and comparison with CDB.
- Place the table notes below the table and tables so the data reads first.
- Keep formulas in words (`menos`, `mais`) instead of dash operators in prose.
- Shorten the chart footer to `restituição reinvestida em CDB 100% CDI após 1 ano`.
- Shorten the composition callout to `com restituição reinvestida`.
- Shorten the net cost tooltip and remove the semicolon.
- Replace em dash placeholders in the benefit card with `R$ 0`.
- Do not use em dash or en dash in tracked text. Mathematical minus signs remain only in numeric values.

## Consequences

The table explanation fits in four short lines on desktop and stays compact on mobile. All tracked files pass an em dash check and the interface keeps the same information.
