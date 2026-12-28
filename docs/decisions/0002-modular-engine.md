# 0002 Modular engine and extracted config

## Context

Tax tables, fund fees, market assumptions and comparison alternatives change independently of the interface. Future products such as IPCA+ should not require changes to PGBL math.

## Decision

- Keep tax, market, fund and alternative data in `src/config`.
- Keep pure tax, return, comparison and alternative evaluation code in `src/engine`.
- Register alternatives by kind in `src/engine/alternatives`. Each evaluator receives an `AlternativeContext` with amount, years, Selic and IPCA.
- Keep React components, formatting and theme tokens in `src/ui`.
- Enforce the dependency direction with `just check`.

## Consequences

Adding another CDB-like product requires a config entry. Adding a new return family such as IPCA+ requires a new evaluator kind and registration, without touching tax or fund code.
