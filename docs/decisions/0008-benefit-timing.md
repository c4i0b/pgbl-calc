# 0008 Tax benefit timing and naming

Amended by [0010](0010-refund-wording.md): user-facing labels return to restituição while keeping the year-one credit timing. Amended by [0011](0011-ten-year-horizon.md): the horizon is 10 years plus one day, so the reinvested benefit compounds for nine years plus one day.

## Context

The model credited the income tax benefit at the start of the contribution year and labeled it as a refund. In practice the benefit appears in the following year tax return, between May and August, and it may be a larger refund or simply less tax due. Crediting it at year zero overstated the advantage and suggested the money is always a cash refund.

## Decision

- Credit the tax benefit at the end of the first year after the contribution, then compound it for the remaining ten years of the 11-year horizon.
- Keep the benefit amount as the difference between tax without PGBL and tax with PGBL under the complete declaration.
- Rename user-facing "restituição" labels to "benefício fiscal": reinvested tax benefit in the hero, benefit table, composition and chart series.
- Keep the existing toggle to disable reinvestment and compare only the isolated PGBL balance against CDB.

## Rejected alternatives

- Reconciling withholding, refunds and tax due month by month: adds complexity without changing the total economic benefit.
- Recurring contributions with monthly cohorts: a different product model, not a realism fix for this calculator.
- Multiple reinvestment assets or CDB spreads: overkill for the decision the calculator supports.
- Predicting Selic or IPCA paths: scenarios and the free Selic slider are more honest.

## Consequences

In the default scenario the reinvested benefit grows for 10 years instead of 11. Total net value falls from about R$ 46,7 mil to R$ 45,9 mil, the advantage over CDB falls from about R$ 10,0 mil to R$ 9,1 mil and break-even moves from year 3 to year 5. The year 1 total line is also slightly negative until the benefit starts compounding. The chart and table now say "benefício fiscal" instead of "restituição".
