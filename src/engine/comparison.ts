import { ALTERNATIVES, REINVEST_DESTINATION_ID } from '../config/alternatives';
import { CURATED_FUNDS } from '../config/funds';
import { PGBL_BENEFIT_DELAY_YEARS, PGBL_HOLD_YEARS, PGBL_REDEMPTION_YEARS } from '../config/tax-2026';
import { evaluateAlternative } from './alternatives';
import { calculateTaxBenefit } from './irpf';
import { fundRates, investPgblSingle, pgblTaxRateAtYears, type PgblInvestment } from './returns';
import type {
  AlternativeConfig,
  AlternativeEvaluation,
  AlternativeSimulation,
  ComparisonResult,
  ComparisonRow,
  FundConfig,
  FundSimulation,
  SeriesPoint,
  SimulationInput,
  TaxBenefit,
} from './types';

const ZERO = 0;

function reinvestAlternative(alternatives: readonly AlternativeConfig[]): AlternativeConfig {
  const config = alternatives.find((alternative) => alternative.id === REINVEST_DESTINATION_ID);
  if (!config) throw new Error(`Reinvestment alternative not configured: ${REINVEST_DESTINATION_ID}`);
  return config;
}

function sideInvestment(
  input: SimulationInput,
  benefit: TaxBenefit,
  reinvestConfig: AlternativeConfig,
  years: number,
): AlternativeEvaluation {
  if (!input.reinvestir || benefit.economy <= 0) {
    return { gross: 0, tax: 0, net: 0, ratePct: 0 };
  }
  const investedYears = years - PGBL_BENEFIT_DELAY_YEARS;
  if (investedYears <= 0) {
    return { gross: benefit.economy, tax: 0, net: benefit.economy, ratePct: 0 };
  }
  return evaluateAlternative(reinvestConfig, {
    amount: benefit.economy,
    years: investedYears,
    selicPct: input.selicPct,
    ipcaPct: input.ipcaPct,
  });
}

function breakEvenYears(
  input: SimulationInput,
  benefit: TaxBenefit,
  fundNetYieldPct: number,
  loadPct: number,
  reinvestConfig: AlternativeConfig,
  alternative: AlternativeConfig,
): number | null {
  if (benefit.contribution <= 0) return null;
  const maxYears = Math.max(30, PGBL_HOLD_YEARS + 1);
  const reaches = (years: number): boolean => {
    const pgbl = investPgblSingle(
      benefit.contribution,
      fundNetYieldPct,
      years,
      loadPct,
      pgblTaxRateAtYears(years),
    );
    const side = sideInvestment(input, benefit, reinvestConfig, years);
    const alt = evaluateAlternative(alternative, {
      amount: benefit.contribution,
      years,
      selicPct: input.selicPct,
      ipcaPct: input.ipcaPct,
    });
    return pgbl.net + side.net >= alt.net;
  };
  for (let year = 1; year < PGBL_HOLD_YEARS; year += 1) {
    if (reaches(year)) return year;
  }
  if (reaches(PGBL_REDEMPTION_YEARS)) return PGBL_HOLD_YEARS;
  for (let year = PGBL_HOLD_YEARS + 1; year <= maxYears; year += 1) {
    if (reaches(year)) return year;
  }
  return null;
}

export function simulateFund(
  fund: FundConfig,
  input: SimulationInput,
  benefit: TaxBenefit,
  alternatives: readonly AlternativeConfig[] = ALTERNATIVES,
  years: number = PGBL_REDEMPTION_YEARS,
): FundSimulation {
  const reinvestConfig = reinvestAlternative(alternatives);
  const rates = fundRates(fund, input.selicPct);
  const pgbl: PgblInvestment = investPgblSingle(
    benefit.contribution,
    rates.netYieldPct,
    years,
    rates.loadPct,
    pgblTaxRateAtYears(years),
  );
  const side = sideInvestment(input, benefit, reinvestConfig, years);
  const totalGross = pgbl.gross + side.gross;
  const totalNet = pgbl.net + side.net;
  const totalIR = pgbl.tax + side.tax;

  const advantageVs: Record<string, number> = {};
  const breakEvenVs: Record<string, number | null> = {};
  for (const alternative of alternatives) {
    const alt = evaluateAlternative(alternative, {
      amount: benefit.contribution,
      years,
      selicPct: input.selicPct,
      ipcaPct: input.ipcaPct,
    });
    advantageVs[alternative.id] = totalNet - alt.net;
    breakEvenVs[alternative.id] = breakEvenYears(
      input,
      benefit,
      rates.netYieldPct,
      rates.loadPct,
      reinvestConfig,
      alternative,
    );
  }

  const contribution = benefit.contribution;
  const reinvestedBenefit = input.reinvestir ? benefit.economy : ZERO;
  const returns = totalGross - contribution - reinvestedBenefit;

  return {
    kind: 'fund',
    fund,
    id: fund.id,
    name: fund.name,
    manager: fund.manager,
    isCustom: Boolean(fund.isCustom),
    rates,
    benefit,
    pgblGross: pgbl.gross,
    pgblTax: pgbl.tax,
    pgblNet: pgbl.net,
    effectiveRedemptionRate: pgbl.taxRate,
    sideGross: side.gross,
    sideTax: side.tax,
    sideNet: side.net,
    totalGross,
    totalNet,
    totalIR,
    advantageVs,
    breakEvenVs,
    composition: { contribution, reinvestedBenefit, returns },
  };
}

export interface ComparisonOptions {
  readonly funds?: readonly FundConfig[];
  readonly alternatives?: readonly AlternativeConfig[];
}

export function compareAll(input: SimulationInput, options: ComparisonOptions = {}): ComparisonResult {
  const alternativesConfigs = options.alternatives ?? ALTERNATIVES;
  const fundConfigs = [...(options.funds ?? CURATED_FUNDS)];
  if (input.customFund) fundConfigs.push({ ...input.customFund, id: input.customFund.id || 'custom' });

  if (fundConfigs.length === 0) throw new Error('At least one fund is required');
  if (alternativesConfigs.length === 0) throw new Error('At least one alternative is required');

  const benefit = calculateTaxBenefit(input.rendaAnual, input.aporteAnual);
  const funds = fundConfigs.map((fund) =>
    simulateFund(fund, input, benefit, alternativesConfigs, PGBL_REDEMPTION_YEARS),
  );
  const alternatives: AlternativeSimulation[] = alternativesConfigs.map((config) => {
    const evaluation = evaluateAlternative(config, {
      amount: benefit.contribution,
      years: PGBL_REDEMPTION_YEARS,
      selicPct: input.selicPct,
      ipcaPct: input.ipcaPct,
    });
    return {
      kind: 'alternative',
      config,
      id: config.id,
      name: config.name,
      totalGross: evaluation.gross,
      tax: evaluation.tax,
      totalNet: evaluation.net,
      ratePct: evaluation.ratePct,
    };
  });

  const rows: ComparisonRow[] = [...funds, ...alternatives].sort((a, b) => b.totalNet - a.totalNet);
  const selected = funds.find((fund) => fund.id === input.selectedFundId) ?? funds[0];
  const bestFund = funds.reduce((best, fund) => (fund.totalNet > best.totalNet ? fund : best), funds[0]);

  return {
    rows,
    funds,
    alternatives,
    selected,
    bestFund,
    bestOverall: rows[0],
    benefit,
  };
}

export function buildSeries(
  input: SimulationInput,
  selectedFund: FundConfig,
  alternatives: readonly AlternativeConfig[] = ALTERNATIVES,
  maxYears: number = PGBL_HOLD_YEARS,
): SeriesPoint[] {
  if (alternatives.length === 0) throw new Error('At least one alternative is required');
  const reinvestConfig = reinvestAlternative(alternatives);
  const benefit = calculateTaxBenefit(input.rendaAnual, input.aporteAnual);
  const rates = fundRates(selectedFund, input.selicPct);
  const points: SeriesPoint[] = [];
  const targetAtFinalPoint = maxYears === PGBL_HOLD_YEARS;

  for (let year = 0; year <= maxYears; year += 1) {
    if (year === 0) {
      const initialAlternatives = Object.fromEntries(
        alternatives.map((alt) => [alt.id, benefit.contribution]),
      );
      const immediate = investPgblSingle(
        benefit.contribution,
        rates.netYieldPct,
        0,
        rates.loadPct,
        pgblTaxRateAtYears(0),
      );
      points.push({
        year: 0,
        pgblGross: immediate.gross,
        pgbl: immediate.net,
        pgblTax: immediate.tax,
        pgblTaxRate: immediate.taxRate,
        total: immediate.net,
        alternatives: initialAlternatives,
      });
      continue;
    }
    const valuationYears = targetAtFinalPoint && year === maxYears ? PGBL_REDEMPTION_YEARS : year;
    const pgbl = investPgblSingle(
      benefit.contribution,
      rates.netYieldPct,
      valuationYears,
      rates.loadPct,
      pgblTaxRateAtYears(valuationYears),
    );
    const side = sideInvestment(input, benefit, reinvestConfig, valuationYears);
    const alternativeValues = Object.fromEntries(
      alternatives.map((alt) => [
        alt.id,
        evaluateAlternative(alt, {
          amount: benefit.contribution,
          years: valuationYears,
          selicPct: input.selicPct,
          ipcaPct: input.ipcaPct,
        }).net,
      ]),
    );
    points.push({
      year,
      pgblGross: pgbl.gross,
      pgbl: pgbl.net,
      pgblTax: pgbl.tax,
      pgblTaxRate: pgbl.taxRate,
      total: pgbl.net + side.net,
      alternatives: alternativeValues,
    });
  }
  return points;
}
