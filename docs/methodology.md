# Calculation methodology

The engine simulates one annual contribution held for 10+ years. The chart and table show annual points from year 0 to year 10, with the final point valued at 10 years plus one day, the minimum holding in the 10% PGBL regressive band because exactly 10 years still falls in the 15% band. The model covers only the regressive PGBL regime. The progressive redemption regime is out of scope.

## Tax benefit

- Taxable income `R` is the annual adjustable taxable income, excluding 13º and PLR.
- The PGBL deduction cap is 12% of `R`.
- INSS is calculated month by month with the 2026 progressive table and capped at the monthly ceiling. The annual deduction is twelve times the monthly value.
- The engine always uses the complete declaration. It never compares or selects the simplified declaration.
- Tax without PGBL uses the complete base `max(0, R - INSS)`. Tax with PGBL uses `max(0, R - INSS - deductible contribution)`.
- The annual table is applied to the base after INSS and PGBL deductions, then the 2026 annual redutor, limited to the tax. With INSS only and the complete declaration, the redutor zeroes IR up to R$ 53.044,39 of annual taxable income. Between that level and about R$ 60.004 the simplified declaration could also zero IR, so any PGBL benefit there is relative to the complete declaration.
- If the tax without PGBL is below half a cent, income is flagged exempt and the benefit is zero. The interface reports the annual tax benefit and net cost in reais and does not show a marginal rate or monthly income.
- Immediate tax benefit is the tax without PGBL minus the tax with PGBL, never negative.
- Only the portion up to the cap is deductible. The excess is reported as non-deductible and is still taxed on redemption because the model does not separate non-deductible contributions.

## Fund returns

- CDI equals Selic minus 0.10 percentage points.
- A fund benchmark is CDI or Selic. Gross yield is the benchmark multiplied by the configured yield percentage.
- Administration fee is applied geometrically: `(1 + gross) / (1 + admin) - 1`.
- Performance fee applies only to positive excess over the benchmark and is multiplied by the configured rate.
- Entry load reduces the invested contribution before compounding.

## PGBL side

- The contribution compounds at the fund net yield for 10 years plus one day at the final point.
- Redemption tax is 10% of the gross PGBL balance at the 10+ target point.
- Earlier years use the legal regressive table per contribution: 35% up to 2 years, 30% up to 4, 25% up to 6, 20% up to 8, 15% up to 10 and 10% above 10.
- Because PGBL tax applies to the gross balance, redeeming early can return less than the contribution. The chart shows this as a negative net result before the investment recovers the contribution.

## Reinvested refund

- The tax benefit is optionally reinvested outside the PGBL in CDB 100% CDI. The UI calls it "restituição reinvestida" because it may be a larger refund or lower tax due.
- Fixed-income regressive tax applies only to gains, by days: 22.5% up to 180 days, 20% up to 360, 17.5% up to 720 and 15% above 720. Annual points use 17.5% at year 1 and 15% from year 2 onward.
- The benefit is credited one year after the contribution, at the end of year 1, and then compounds for the remaining nine years plus one day in the 10+ horizon. This annual approximation replaces the real refund window between May and August of the following year.

## Comparison and series

- The alternative baseline invests the same contribution in CDB 100% CDI, with no tax benefit. CDB tax applies only to gains, so the net result cannot be negative in nominal terms.
- The total PGBL value is net PGBL plus net reinvested refund.
- Advantage versus an alternative is total net value minus the alternative net value.
- Break-even is the first year from 1 to 30 where the total net PGBL value reaches the alternative, including the 10+ target point. Values after the 10+ horizon show the actual year with an above-horizon label. With zero tax benefit, PGBL beats CDB at the 10+ point only when the net annual yield exceeds about 11.61%, because PGBL taxes 10% of the total balance while CDB taxes 15% of gains.
- The engine series stores nominal balances from year 0 to year 10. At year 0 the PGBL contribution is taxed at 35% if redeemed immediately, so gross equals the contribution, tax is 35% of it and net is 65% of it. The tax benefit is not yet credited, so total equals PGBL net at year 0. CDB equals the contribution at year 0 because tax applies only to gains. The final point at year 10 is valued at 10 years plus one day. The year table shows gross, redemption tax and rate, net PGBL, total with restituição, CDB and advantage in absolute balances so each row reconciles. Displayed whole reais round gross and tax, and total and CDB, then derive net PGBL and advantage so rounding never breaks the displayed subtraction. The PGBL líquido, Total com restituição and CDB columns also show the chart net result versus contribution beneath the balance, rounded from the same series values.
- The interface plots net result versus the contribution. For each year it computes `deflate(net balance, year) - contribution`, where the contribution is money at year 0 and is never deflated. PGBL and total start negative at Hoje because of the immediate 35% redemption tax, while CDB starts at zero.
- The chart draws the reinvested total as the solid accent line when the benefit is reinvested, the isolated PGBL line as a dashed accent line, and the CDB line in blue. The final axis and tooltip label is 10+ anos. The zero line means the contribution was recovered.
- Optional inflation discount divides nominal future balances by `(1 + IPCA)^year`. It changes only the display, not the nominal comparison. The IPCA rate defaults to 4% a.a. and is adjustable by a quick preset and slider only while the toggle is enabled. The toggle defaults to off.

## Model limitations

- No dependents, health, education, pension, bookkeeping or joint declaration.
- No simplified declaration.
- No progressive PGBL redemption regime.
- No 13º, PLR, RRA, multiple income sources or monthly withholding reconciliation.
- No minimum-tax rule above R$ 600.000 of income.
- No partial redemptions, FIFO ordering, waiting period or succession tax.
- No contribution cap interaction across years when reinvesting the tax benefit.
- Fund fees and tax tables are reference data and must be reviewed before each new tax year.
