# 0018 Low-income and CDB warning

## Context

With the 2026 annual redutor and complete declaration, a single-source CLT taxpayer with only INSS reaches zero IR up to R$ 53.044,39 of annual taxable income. Below that level the PGBL deduction produces no tax benefit, and at default rates PGBL trails CDB 100% CDI by roughly R$ 90 to R$ 135 over the 10+ year horizon. The interface said "renda isenta de IR", which is imprecise, and the hero still showed a positive gain without stating that CDB was ahead.

## Decision

- Keep the warning data-driven from the computed advantage against CDB. Treat a tie or a sub-cent advantage as not compensating because CDB is simpler. When CDB ties or wins, show one highlighted warning box under the hero result starting with "O PGBL não compensa neste cenário" and stating the reason. The hero border and top glow switch from accent to warning colors in this state.
- Use "sem IR a deduzir neste ano" instead of "renda isenta de IR" in metrics and benefit card.
- Show the actual break-even year when it is above the horizon, such as "12 anos" with "acima do horizonte de 10+ anos", and keep "não supera o CDB em até 30 anos" when no year up to 30 reaches it. A tie shows "Empate com CDB" in the hero pill.
- Remove the duplicated "Neste cenário, o CDB apresenta o maior valor líquido." sentence from the composition callout.
- Do not add a simplified declaration banner because the header already states that the calculator uses the complete regressive declaration. Record the simplified declaration caveat in the methodology only.

## Rejected alternatives

- A large alert banner for every negative advantage: redundant with the hero pill and composition callout.
- Hardcoding the R$ 53 mil income threshold in the UI: thresholds can change with annual tax tables. Use computed economy and advantage.
- Warning that PGBL never compensates: PGBL can still win at higher yields because it taxes 10% of the total while CDB taxes 15% only on gains, and it can serve non-tax goals.

## Consequences

Low-income users see a short explanation in the hero, a clearer zero-tax label and the real break-even year. Default scenarios remain unchanged and no extra column or panel is added.
