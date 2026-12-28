# 0011 Minimum holding above ten years

## Context

The model used 11 years so the final point would be a full annual step inside the 10% PGBL regressive band. Users found the 11-year horizon confusing because the law only requires more than 10 years, not a full 11th year.

## Decision

- Use annual timeline points from 0 to 10.
- Value the final point at 10 years plus one day, the minimum holding above 10 years, with the 10% PGBL rate on the full balance.
- Show the final point as "10+ anos" in the chart axis, tooltip, table and horizon copy.
- Keep earlier annual points on the legal regressive table and keep the tax benefit credited one year after the contribution.
- Evaluate the CDB alternative and the reinvested benefit over the same target holding period.

## Rejected alternatives

- Exactly 10 years with 15%: legally precise but misses the 10% band that motivates the comparison.
- 11 years: avoids the legal boundary but raises an unnecessary doubt about the horizon.
- A separate year-10 point plus an 11th point: adds a row and visual clutter without helping the decision.

## Consequences

The default scenario becomes PGBL net R$ 33,3 mil, reinvested benefit R$ 8,5 mil, total R$ 41,8 mil, CDB R$ 33,6 mil and advantage R$ 8,2 mil against CDB. Break-even stays at year 5. The final point uses 10 years plus one day and the label is always "10+ anos".
