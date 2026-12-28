# 0012 Remove marginal rate and monthly income from the interface

## Context

The left strip showed "Alíquota marginal 27,5% · renda de R$ 10.000/mês" and the metrics card repeated "marginal 27,5% · R$ 10.000/mês". The word marginal is tax jargon, the rate is not the effective benefit on the contribution in several brackets, and monthly income conflicted with an annual simulation.

## Decision

- Remove the marginal rate and monthly income from the left strip and the economy metric.
- Show a single full-width net cost cell with the annual breakdown: contribution minus tax benefit in reais.
- Show the annual tax benefit metric with the annual contribution as its context.
- Keep the effective percentage on the contribution only in the existing net cost tooltip.
- Use "renda isenta de IR · sem economia no ano" for exempt income and "sem aporte no ano" for a zero contribution.

## Consequences

The interface speaks only in annual reais in the primary controls. The bracket table remains available as reference and the engine still computes the bracket internally for the benefit calculation.
