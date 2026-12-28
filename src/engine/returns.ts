import { FIXED_INCOME_REGRESSIVE_BANDS, REGRESSIVE_BANDS } from '../config/tax-2026';
import { MARKET_CONFIG } from '../config/market';
import type { AlternativeEvaluation, Benchmark, FundConfig, FundRates } from './types';

export interface MarketRates {
  readonly cdiPct: number;
  readonly selicPct: number;
  readonly treasuryCustodyPct: number;
}

export function marketRates(selicPct: number): MarketRates {
  const selic = Number.isFinite(selicPct) ? Math.max(0, selicPct) : 0;
  return {
    cdiPct: Math.max(0, selic - MARKET_CONFIG.cdiSpreadPct),
    selicPct: selic,
    treasuryCustodyPct: MARKET_CONFIG.treasuryCustodyPct,
  };
}

function benchmarkRatePct(benchmark: Benchmark, market: MarketRates): number {
  return benchmark === 'SELIC' ? market.selicPct : market.cdiPct;
}

export function fundRates(fund: FundConfig, selicPct: number): FundRates {
  const market = marketRates(selicPct);
  const benchmarkRate = benchmarkRatePct(fund.benchmark, market);
  const grossYield = benchmarkRate * (Math.max(0, fund.grossYieldPct) / 100);
  const adminFee = Math.max(0, fund.adminFeePct);
  const beforePerformance = Math.max(0, ((1 + grossYield / 100) / (1 + adminFee / 100) - 1) * 100);
  const excess = Math.max(0, beforePerformance - benchmarkRate);
  const performanceFee = excess * (Math.max(0, fund.performanceFeePct) / 100);
  const netYield = Math.max(0, beforePerformance - performanceFee);

  return {
    benchmark: fund.benchmark,
    benchmarkRatePct: benchmarkRate,
    grossYieldPct: grossYield,
    adminFeePct: adminFee,
    beforePerformancePct: beforePerformance,
    excessOverBenchmarkPct: excess,
    performanceFeePct: performanceFee,
    performanceFeeRatePct: Math.max(0, fund.performanceFeePct),
    netYieldPct: netYield,
    loadPct: Math.max(0, fund.loadPct),
  };
}

export function regressiveRate(years: number): number {
  const validYears = Number.isFinite(years) ? Math.max(0, years) : 0;
  const band = REGRESSIVE_BANDS.find((candidate) => validYears <= candidate.maxYears);
  if (!band) throw new Error('Regressive table has no matching band');
  return band.rate;
}

export function fixedIncomeRate(years: number): number {
  const validYears = Number.isFinite(years) ? Math.max(0, years) : 0;
  const days = validYears * 365;
  const band = FIXED_INCOME_REGRESSIVE_BANDS.find((candidate) => days <= candidate.maxDays);
  if (!band) throw new Error('Fixed-income table has no matching band');
  return band.rate;
}

/** Regressive PGBL rate at a redemption year, including the target year. */
export function pgblTaxRateAtYears(years: number): number {
  return regressiveRate(years);
}

export interface PgblInvestment {
  readonly gross: number;
  readonly tax: number;
  readonly net: number;
  readonly taxRate: number;
}

export function investPgblSingle(
  contribution: number,
  netYieldPct: number,
  years: number,
  loadPct: number,
  taxRate: number,
): PgblInvestment {
  if (!Number.isFinite(contribution) || contribution <= 0 || !Number.isFinite(years) || years <= 0) {
    return { gross: 0, tax: 0, net: 0, taxRate: 0 };
  }
  const load = Math.max(0, Math.min(100, loadPct));
  const invested = contribution * (1 - load / 100);
  const gross = invested * Math.pow(1 + Math.max(0, netYieldPct) / 100, years);
  const tax = gross * Math.max(0, taxRate);
  return { gross, tax, net: gross - tax, taxRate };
}

export function investFixedIncomeSingle(
  amount: number,
  ratePct: number,
  years: number,
): AlternativeEvaluation {
  if (!Number.isFinite(amount) || amount <= 0 || !Number.isFinite(years) || years <= 0) {
    return { gross: 0, tax: 0, net: 0, ratePct: 0 };
  }
  const rate = Math.max(0, ratePct);
  const gross = amount * Math.pow(1 + rate / 100, years);
  const gain = Math.max(0, gross - amount);
  const tax = gain * fixedIncomeRate(years);
  return { gross, tax, net: gross - tax, ratePct: rate };
}
