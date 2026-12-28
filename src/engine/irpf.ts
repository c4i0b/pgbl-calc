import {
  ANNUAL_BRACKETS_2026,
  ANNUAL_REDUCTOR_2026,
  INSS_BRACKETS_2026,
  INSS_MONTHLY_CAP_2026,
  PGBL_DEDUCTION_CAP_RATE,
  type TaxBracket,
} from '../config/tax-2026';
import type { TaxBenefit } from './types';

export interface TaxDetail {
  readonly tax: number;
  readonly base: number;
  readonly rate: number;
}

export function taxFromTable(base: number, brackets: readonly TaxBracket[] = ANNUAL_BRACKETS_2026): number {
  if (!Number.isFinite(base) || base <= 0) return 0;
  const bracket = brackets.find((candidate) => base <= candidate.upTo);
  if (!bracket) throw new Error('Tax table has no matching bracket');
  return Math.max(0, base * bracket.rate - bracket.deduct);
}

export function marginalRateForBase(
  base: number,
  brackets: readonly TaxBracket[] = ANNUAL_BRACKETS_2026,
): number {
  if (!Number.isFinite(base) || base <= 0) return 0;
  const bracket = brackets.find((candidate) => base <= candidate.upTo);
  if (!bracket) throw new Error('Tax table has no matching bracket');
  return bracket.rate;
}

export function annualReductor(rendaAnual: number, tax: number): number {
  if (tax <= 0 || rendaAnual <= 0) return 0;
  const { fullReduction, fullReductionUpTo, phaseOutBase, phaseOutSlope, phaseOutUpTo } =
    ANNUAL_REDUCTOR_2026;
  let reduction = 0;
  if (rendaAnual <= fullReductionUpTo) reduction = fullReduction;
  else if (rendaAnual <= phaseOutUpTo) reduction = Math.max(0, phaseOutBase - phaseOutSlope * rendaAnual);
  return Math.min(tax, reduction);
}

export function taxAfterAnnualReductor(base: number, rendaAnual: number): number {
  const tax = taxFromTable(base);
  return Math.max(0, tax - annualReductor(rendaAnual, tax));
}

export function inssMonthly(salaryMonthly: number): number {
  if (!Number.isFinite(salaryMonthly) || salaryMonthly <= 0) return 0;
  let contribution = 0;
  let previous = 0;
  for (const band of INSS_BRACKETS_2026) {
    if (salaryMonthly <= previous) break;
    contribution += (Math.min(salaryMonthly, band.upTo) - previous) * band.rate;
    previous = band.upTo;
  }
  return Math.min(contribution, INSS_MONTHLY_CAP_2026);
}

function completeDeclarationDetail(rendaAnual: number, deductions: number): TaxDetail {
  const base = Math.max(0, rendaAnual - deductions);
  const tax = taxAfterAnnualReductor(base, rendaAnual);
  return { tax, base, rate: marginalRateForBase(base) };
}

export function calculateTaxBenefit(rendaAnual: number, aporteAnual: number | null): TaxBenefit {
  const renda = Number.isFinite(rendaAnual) ? Math.max(0, rendaAnual) : 0;
  const limit = renda * PGBL_DEDUCTION_CAP_RATE;
  const hasOverride = aporteAnual !== null && Number.isFinite(aporteAnual);
  const contribution = hasOverride ? Math.max(0, aporteAnual) : limit;
  const deductibleContribution = Math.min(contribution, limit);
  const amountAboveLimit = Math.max(0, contribution - limit);

  const inssAnnual = 12 * inssMonthly(renda / 12);
  const withoutPgb = completeDeclarationDetail(renda, inssAnnual);
  const withPgb = completeDeclarationDetail(renda, inssAnnual + deductibleContribution);
  const economy = Math.max(0, withoutPgb.tax - withPgb.tax);
  const isExempt = withoutPgb.tax < 0.005;

  return {
    rendaAnual: renda,
    limit,
    contribution,
    deductibleContribution,
    amountAboveLimit,
    inssAnnual,
    taxWithoutPgb: withoutPgb.tax,
    taxWithPgb: withPgb.tax,
    economy,
    isExempt,
    marginalRate: isExempt ? 0 : withoutPgb.rate,
    effectiveRateOnContribution: contribution > 0 ? economy / contribution : 0,
  };
}
