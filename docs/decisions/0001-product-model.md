# 0001 Product model

Amended by [0008](0008-benefit-timing.md): the tax benefit is credited one year after the contribution and the UI names it benefício fiscal. Amended by [0011](0011-ten-year-horizon.md): the target holding is 10 years plus one day, shown as 10+ anos. Amended by [0012](0012-remove-marginal-copy.md): the UI no longer shows marginal rate or monthly income.

## Context

The calculator must explain the trade-off between a deductible PGBL contribution and a taxable CDB without reproducing the full annual tax return.

## Decision

- Model a CLT taxpayer with one annual contribution per year, excluding 13º and PLR from the income input.
- Assume the complete declaration only. The simplified declaration is out of scope.
- Assume each contribution is held for 11 years, the first annual point above ten years, with a 10% redemption rate on the full PGBL balance under the regressive regime. The progressive PGBL regime is out of scope.
- Reinvest the tax benefit in CDB 100% CDI, outside the PGBL, one year after the contribution.
- Compare only against CDB 100% CDI with regressive tax on gains.
- Keep income input annual, while showing the monthly equivalent next to the marginal rate.
- Show the net cost of the contribution in reais instead of a tax-saving percentage.
- Leave the custom fund form off by default and the inflation discount off by default.
- Start the automatic contribution at the 12% deduction cap and allow a custom slider up to twice the cap.

## Rejected alternatives

- Monthly versus annual income toggle: adds input ambiguity without changing the annual model.
- Tesouro Selic as a second alternative: custody exemption rules and extra series add noise for the first release.
- Progress bar of tax brackets: duplicates the reference table and distracts from the result.
- Duplicate custom fund action: multiple custom funds complicate comparison and persistence.

## Consequences

The result is illustrative and assumes full reinvestment of the tax benefit one year after the contribution. The UI must state the holding period and the main assumptions. The engine keeps the alternative seam open for future IPCA+ products.
