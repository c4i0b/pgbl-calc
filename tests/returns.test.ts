import { CURATED_FUNDS } from '../src/config/funds';
import {
  fixedIncomeRate,
  fundRates,
  investFixedIncomeSingle,
  investPgblSingle,
  marketRates,
  pgblTaxRateAtYears,
  regressiveRate,
} from '../src/engine/returns';

describe('market and fund rates', () => {
  it('derives CDI from Selic with a 0.10 p.p. spread', () => {
    expect(marketRates(10).cdiPct).toBeCloseTo(9.9, 6);
    expect(marketRates(0).cdiPct).toBe(0);
    expect(marketRates(Number.NaN).selicPct).toBe(0);
  });

  it('charges administration fee geometrically', () => {
    const zero = fundRates(CURATED_FUNDS[0], 10);
    expect(zero.netYieldPct).toBeCloseTo(9.9, 6);
    const withFee = fundRates(
      {
        ...CURATED_FUNDS[0],
        adminFeePct: 0.5,
        loadPct: 2,
      },
      10,
    );
    expect(withFee.netYieldPct).toBeLessThan(9.9);
    expect(withFee.netYieldPct).toBeCloseTo(9.35, 2);
    expect(withFee.loadPct).toBe(2);
  });

  it('charges performance only on excess over the benchmark', () => {
    const fund = {
      ...CURATED_FUNDS[0],
      grossYieldPct: 110,
      performanceFeePct: 20,
    };
    const rates = fundRates(fund, 10);
    expect(rates.excessOverBenchmarkPct).toBeCloseTo(0.99, 2);
    expect(rates.performanceFeePct).toBeCloseTo(0.198, 3);
    expect(rates.performanceFeeRatePct).toBe(20);
    expect(rates.netYieldPct).toBeCloseTo(10.692, 2);
  });

  it('uses Selic directly for Selic-benchmarked funds', () => {
    const rates = fundRates({ ...CURATED_FUNDS[0], benchmark: 'SELIC' }, 10);
    expect(rates.benchmarkRatePct).toBe(10);
    expect(rates.netYieldPct).toBeCloseTo(10, 6);
  });
});

describe('regressive tax tables', () => {
  it('maps PGBL holding years to regressive rates', () => {
    expect(regressiveRate(1)).toBe(0.35);
    expect(regressiveRate(2)).toBe(0.35);
    expect(regressiveRate(4)).toBe(0.3);
    expect(regressiveRate(10)).toBe(0.15);
    expect(regressiveRate(11)).toBe(0.1);
  });

  it('uses the legal PGBL regressive rate at every year', () => {
    expect(pgblTaxRateAtYears(5)).toBe(0.25);
    expect(pgblTaxRateAtYears(10)).toBe(0.15);
    expect(pgblTaxRateAtYears(11)).toBe(0.1);
    expect(pgblTaxRateAtYears(12)).toBe(0.1);
  });

  it('maps fixed-income holding years to day-based regressive rates', () => {
    expect(fixedIncomeRate(0.4)).toBe(0.225);
    expect(fixedIncomeRate(0.75)).toBe(0.2);
    expect(fixedIncomeRate(1)).toBe(0.175);
    expect(fixedIncomeRate(1.5)).toBe(0.175);
    expect(fixedIncomeRate(2)).toBe(0.15);
    expect(fixedIncomeRate(10)).toBe(0.15);
  });

  it('respects the 180, 360 and 720 day fixed-income boundaries', () => {
    expect(fixedIncomeRate(180 / 365)).toBe(0.225);
    expect(fixedIncomeRate(181 / 365)).toBe(0.2);
    expect(fixedIncomeRate(360 / 365)).toBe(0.2);
    expect(fixedIncomeRate(361 / 365)).toBe(0.175);
    expect(fixedIncomeRate(720 / 365)).toBe(0.175);
    expect(fixedIncomeRate(721 / 365)).toBe(0.15);
  });

  it('taxes only gains on fixed income', () => {
    const result = investFixedIncomeSingle(10000, 10, 1);
    expect(result.gross).toBeCloseTo(11000, 6);
    expect(result.tax).toBeCloseTo(175, 6);
    expect(result.net).toBeCloseTo(10825, 6);
  });

  it('applies entry load and redemption tax on PGBL', () => {
    const result = investPgblSingle(10000, 10, 10, 2, 0.1);
    const gross = 9800 * Math.pow(1.1, 10);
    expect(result.gross).toBeCloseTo(gross, 6);
    expect(result.tax).toBeCloseTo(gross * 0.1, 6);
    expect(result.net).toBeCloseTo(gross * 0.9, 6);
  });

  it('taxes an immediate PGBL redemption on the full contribution', () => {
    const result = investPgblSingle(10000, 10, 0, 0, pgblTaxRateAtYears(0));
    expect(result.gross).toBeCloseTo(10000, 6);
    expect(result.tax).toBeCloseTo(3500, 6);
    expect(result.net).toBeCloseTo(6500, 6);
    expect(result.taxRate).toBe(0.35);
  });

  it('returns zeros for empty inputs', () => {
    expect(investPgblSingle(0, 10, 10, 0, 0.1)).toEqual({ gross: 0, tax: 0, net: 0, taxRate: 0 });
    expect(investFixedIncomeSingle(1000, 10, 0)).toEqual({ gross: 0, tax: 0, net: 0, ratePct: 0 });
    expect(investPgblSingle(1000, 10, Number.NaN, 0, 0.1)).toEqual({
      gross: 0,
      tax: 0,
      net: 0,
      taxRate: 0,
    });
    expect(investFixedIncomeSingle(1000, 10, Number.NaN)).toEqual({
      gross: 0,
      tax: 0,
      net: 0,
      ratePct: 0,
    });
  });
});
