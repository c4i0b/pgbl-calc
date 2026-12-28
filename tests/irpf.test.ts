import {
  ANNUAL_BRACKETS_2026,
  INSS_BRACKETS_2026,
  INSS_MONTHLY_CAP_2026,
  PGBL_DEDUCTION_CAP_RATE,
} from '../src/config/tax-2026';
import { calculateTaxBenefit, inssMonthly, taxFromTable } from '../src/engine/irpf';

describe('IRPF 2026', () => {
  it('uses the official annual brackets', () => {
    expect(ANNUAL_BRACKETS_2026[0].upTo).toBe(29145.6);
    expect(ANNUAL_BRACKETS_2026[3].deduct).toBe(8105.85);
    expect(taxFromTable(29145.6)).toBe(0);
    expect(taxFromTable(45012.6)).toBeCloseTo(2021.98, 2);
    expect(taxFromTable(60000)).toBeCloseTo(5595.34, 2);
  });

  it('caps INSS at the monthly ceiling', () => {
    expect(INSS_BRACKETS_2026[0].upTo).toBe(1621);
    expect(INSS_MONTHLY_CAP_2026).toBe(988.09);
    expect(inssMonthly(1621)).toBeCloseTo(121.575, 6);
    expect(inssMonthly(20000)).toBe(988.09);
  });

  it('caps the PGBL deduction at 12% of taxable income', () => {
    const benefit = calculateTaxBenefit(120000, null);
    expect(benefit.limit).toBe(120000 * PGBL_DEDUCTION_CAP_RATE);
    expect(benefit.contribution).toBe(14400);
    expect(benefit.deductibleContribution).toBe(14400);
    expect(benefit.amountAboveLimit).toBe(0);
    expect(benefit.marginalRate).toBeCloseTo(0.275, 6);
    expect(benefit.inssAnnual).toBeCloseTo(11857.08, 2);
    expect(benefit.taxWithoutPgb).toBeCloseTo(18834.64, 2);
    expect(benefit.taxWithPgb).toBeCloseTo(14874.64, 2);
    expect(benefit.economy).toBeCloseTo(3960, 2);
    expect(benefit.effectiveRateOnContribution).toBeCloseTo(0.275, 6);
  });

  it('uses the complete declaration only', () => {
    expect(calculateTaxBenefit(53000, null).isExempt).toBe(true);
    const fiftyFour = calculateTaxBenefit(54000, null);
    expect(fiftyFour.isExempt).toBe(false);
    expect(fiftyFour.taxWithoutPgb).toBeCloseTo(184.91, 2);
    expect(fiftyFour.economy).toBeCloseTo(184.91, 2);
    const sixty = calculateTaxBenefit(60000, null);
    expect(sixty.taxWithoutPgb).toBeCloseTo(1345.91, 2);
    expect(sixty.economy).toBeCloseTo(1345.91, 2);
    const seventy = calculateTaxBenefit(70000, null);
    expect(seventy.economy).toBeCloseTo(2220.28, 2);
    const eighty = calculateTaxBenefit(80000, null);
    expect(eighty.economy).toBeCloseTo(2640, 2);
    expect(eighty.effectiveRateOnContribution).toBeCloseTo(0.275, 6);
  });

  it('does not deduct contributions above the cap', () => {
    const atCap = calculateTaxBenefit(120000, 14400);
    const above = calculateTaxBenefit(120000, 28800);
    expect(above.deductibleContribution).toBe(14400);
    expect(above.amountAboveLimit).toBe(14400);
    expect(above.economy).toBeCloseTo(atCap.economy, 6);
  });

  it('flags exempt income', () => {
    const benefit = calculateTaxBenefit(30000, null);
    expect(benefit.isExempt).toBe(true);
    expect(benefit.economy).toBe(0);
    expect(benefit.marginalRate).toBe(0);
  });

  it('clamps invalid income and contributions', () => {
    const benefit = calculateTaxBenefit(Number.NaN, -500);
    expect(benefit.rendaAnual).toBe(0);
    expect(benefit.contribution).toBe(0);
    expect(benefit.economy).toBe(0);
  });
});
