import { ALTERNATIVES, REINVEST_DESTINATION_ID } from '../src/config/alternatives';
import { CURATED_FUNDS } from '../src/config/funds';
import { PGBL_HOLD_YEARS } from '../src/config/tax-2026';
import { evaluateAlternative, registerAlternativeEvaluator } from '../src/engine/alternatives';
import { buildSeries, compareAll, simulateFund } from '../src/engine/comparison';
import { makeCustomFund } from '../src/engine/custom-fund';
import { calculateTaxBenefit } from '../src/engine/irpf';
import { deflate } from '../src/engine/inflation';
import type { AlternativeConfig } from '../src/engine/types';
import { cdbStatus } from '../src/ui/comparison-status';
import { comparisonOptions, customFundFixture, defaultInput, makeInput } from './fixtures';

describe('compareAll', () => {
  it('reproduces the reference scenario', () => {
    const result = compareAll(defaultInput, comparisonOptions);
    expect(result.selected.id).toBe('btg');
    expect(result.benefit.economy).toBeCloseTo(3960, 2);
    expect(result.selected.totalNet).toBeCloseTo(41787.36, 2);
    expect(result.selected.pgblNet).toBeCloseTo(33319.18, 2);
    expect(result.selected.sideNet).toBeCloseTo(8468.19, 2);
    expect(result.selected.pgblGross).toBeCloseTo(37021.31, 2);
    expect(result.selected.pgblTax).toBeCloseTo(3702.13, 2);
    expect(result.selected.advantageVs[REINVEST_DESTINATION_ID]).toBeCloseTo(8159.25, 2);
    expect(result.selected.breakEvenVs[REINVEST_DESTINATION_ID]).toBe(5);
    expect(result.selected.composition.returns).toBeCloseTo(27925.05, 2);
    expect(result.bestFund.id).toBe('btg');
    expect(result.rows[0].id).toBe('btg');
    expect(result.alternatives).toHaveLength(1);
    expect(result.rows.map((row) => row.id)).toEqual([
      'btg',
      'mio',
      'trend',
      'itau',
      'brasilprev-viii',
      'cdb-100-cdi',
    ]);
  });

  it('keeps zero-benefit low-income scenarios behind CDB', () => {
    const result = compareAll(makeInput({ rendaAnual: 36000 }), comparisonOptions);
    expect(result.benefit.economy).toBe(0);
    expect(result.selected.advantageVs[REINVEST_DESTINATION_ID]).toBeLessThan(-90);
    expect(result.selected.breakEvenVs[REINVEST_DESTINATION_ID]).toBe(12);
    const transition = compareAll(makeInput({ rendaAnual: 54000 }), comparisonOptions);
    expect(transition.benefit.economy).toBeGreaterThan(180);
    expect(transition.selected.advantageVs[REINVEST_DESTINATION_ID]).toBeGreaterThan(250);
    expect(transition.selected.breakEvenVs[REINVEST_DESTINATION_ID]).toBe(10);
  });

  it('orders rows by net value and tracks the best overall alternative', () => {
    const result = compareAll(makeInput({ rendaAnual: 30000 }), comparisonOptions);
    for (let index = 0; index < result.rows.length - 1; index += 1) {
      expect(result.rows[index].totalNet).toBeGreaterThanOrEqual(result.rows[index + 1].totalNet);
    }
    expect(result.benefit.isExempt).toBe(true);
    expect(result.benefit.economy).toBe(0);
    expect(result.bestOverall.kind).toBe('alternative');
    expect(result.selected.advantageVs[REINVEST_DESTINATION_ID]).toBeLessThan(0);
  });

  it('pads the selected fund when reinvesting is disabled', () => {
    const result = compareAll(makeInput({ reinvestir: false }), comparisonOptions);
    expect(result.selected.sideNet).toBe(0);
    expect(result.selected.sideGross).toBe(0);
    expect(result.selected.composition.reinvestedBenefit).toBe(0);
  });

  it('uses the reviewed all-in administration fees', () => {
    const result = compareAll(defaultInput, comparisonOptions);
    const funds = new Map(result.funds.map((fund) => [fund.id, fund.rates.adminFeePct]));
    expect(funds.get('btg')).toBe(0);
    expect(funds.get('mio')).toBe(0.25);
    expect(funds.get('trend')).toBe(0.28);
    expect(funds.get('itau')).toBe(0.3);
    expect(funds.get('brasilprev-viii')).toBe(0.3);
    expect(result.funds).toHaveLength(5);
  });

  it('includes a custom fund in the comparison', () => {
    const customFund = makeCustomFund(customFundFixture);
    const result = compareAll(makeInput({ selectedFundId: 'custom', customFund }), comparisonOptions);
    expect(result.selected.id).toBe('custom');
    expect(result.selected.isCustom).toBe(true);
    expect(result.funds).toHaveLength(CURATED_FUNDS.length + 1);
    expect(result.selected.totalNet).toBeLessThan(result.bestFund.totalNet);
  });

  it('respects the legal redemption rate when simulating other horizons', () => {
    const benefit = calculateTaxBenefit(defaultInput.rendaAnual, defaultInput.aporteAnual);
    const fund = CURATED_FUNDS[0];
    const atTen = simulateFund(fund, defaultInput, benefit, ALTERNATIVES, 10);
    const atEleven = simulateFund(fund, defaultInput, benefit, ALTERNATIVES, 11);
    expect(atTen.effectiveRedemptionRate).toBe(0.15);
    expect(atEleven.effectiveRedemptionRate).toBe(0.1);
    expect(atEleven.pgblNet).toBeGreaterThan(atTen.pgblNet);
  });

  it('keeps negative composition returns instead of masking losses', () => {
    const lossFund = makeCustomFund({
      ...customFundFixture,
      name: 'Fundo com carregamento alto',
      adminFeePct: 5,
      grossYieldPct: 0,
      loadPct: 20,
    });
    const result = compareAll(
      makeInput({ selectedFundId: 'custom', customFund: lossFund, reinvestir: false }),
      comparisonOptions,
    );
    expect(result.selected.composition.returns).toBeLessThan(0);
    expect(result.selected.totalNet).toBeLessThan(result.selected.composition.contribution);
  });

  it('clamps custom fund inputs', () => {
    const fund = makeCustomFund({
      name: '  ',
      adminFeePct: 99,
      performanceFeePct: -2,
      benchmark: 'CDI',
      grossYieldPct: Number.NaN,
      loadPct: 50,
    });
    expect(fund.name).toBe('Fundo personalizado');
    expect(fund.adminFeePct).toBe(5);
    expect(fund.performanceFeePct).toBe(0);
    expect(fund.grossYieldPct).toBe(100);
    expect(fund.loadPct).toBe(20);
  });
});

describe('CDB comparison status', () => {
  it('treats a tie and sub-cent advantage as not compensating', () => {
    expect(cdbStatus(-0.01, 14400)).toBe('cdb');
    expect(cdbStatus(0, 14400)).toBe('tie');
    expect(cdbStatus(0.004, 14400)).toBe('tie');
    expect(cdbStatus(-0.004, 14400)).toBe('tie');
    expect(cdbStatus(0.01, 14400)).toBe('pgbl');
    expect(cdbStatus(0, 0)).toBe('pgbl');
  });
});

describe('alternative seam for IPCA+', () => {
  it('accepts additional alternatives without changing the engine', () => {
    const ipcaPlus: AlternativeConfig = {
      id: 'ipca-plus-6',
      name: 'IPCA+ 6%',
      kind: 'cdb',
      description: 'IPCA + 6% a.a.',
      taxLabel: 'IR de 15% a 22,5% sobre o lucro',
      benchmark: 'CDI',
      yieldPct: 100,
      taxTreatment: 'fixed-income-regressive',
    };
    const result = compareAll(defaultInput, {
      funds: CURATED_FUNDS,
      alternatives: [...ALTERNATIVES, ipcaPlus],
    });
    expect(result.alternatives.map((row) => row.id)).toEqual(['cdb-100-cdi', 'ipca-plus-6']);
    expect(result.selected.advantageVs['ipca-plus-6']).toBeDefined();
    expect(result.selected.breakEvenVs['ipca-plus-6']).not.toBeUndefined();
  });

  it('rejects unregistered alternative kinds', () => {
    const unknown = {
      ...ALTERNATIVES[0],
      kind: 'unknown',
    } as unknown as AlternativeConfig;
    expect(() => evaluateAlternative(unknown, { amount: 1000, years: 10, selicPct: 10, ipcaPct: 4 })).toThrow(
      'Unsupported alternative kind',
    );
  });

  it('allows registering a new evaluator kind', () => {
    const custom = {
      ...ALTERNATIVES[0],
      id: 'custom-alt',
      kind: 'ipca-plus' as never,
    } as unknown as AlternativeConfig;
    registerAlternativeEvaluator('ipca-plus' as never, () => ({
      gross: 2000,
      tax: 200,
      net: 1800,
      ratePct: 6,
    }));
    const result = evaluateAlternative(custom, {
      amount: 1000,
      years: 10,
      selicPct: 10,
      ipcaPct: 4,
    });
    expect(result.net).toBe(1800);
  });
});

describe('series and inflation', () => {
  it('builds one point per year up to the holding period', () => {
    const result = compareAll(defaultInput, comparisonOptions);
    const series = buildSeries(defaultInput, result.selected.fund, ALTERNATIVES, PGBL_HOLD_YEARS);
    expect(series).toHaveLength(PGBL_HOLD_YEARS + 1);
    const contribution = result.benefit.contribution;
    expect(series[0].pgblGross).toBe(contribution);
    expect(series[0].pgblTax).toBeCloseTo(5040, 2);
    expect(series[0].pgblTaxRate).toBe(0.35);
    expect(series[0].pgbl).toBeCloseTo(9360, 2);
    expect(series[0].total).toBeCloseTo(9360, 2);
    expect(series[0].alternatives[REINVEST_DESTINATION_ID]).toBe(contribution);
    expect(series[1].pgblGross).toBeCloseTo(15825.6, 2);
    expect(series[1].pgblTax).toBeCloseTo(5538.96, 2);
    expect(series[1].pgblTaxRate).toBe(0.35);
    expect(series[PGBL_HOLD_YEARS].pgblGross).toBeCloseTo(37021.31, 2);
    expect(series[PGBL_HOLD_YEARS].pgblTax).toBeCloseTo(3702.13, 2);
    expect(series[PGBL_HOLD_YEARS].pgblTaxRate).toBe(0.1);
    expect(series[1].pgbl - contribution).toBeLessThan(0);
    expect(series[1].total - contribution).toBeLessThan(0);
    expect(series[1].total - series[1].pgbl).toBeCloseTo(result.benefit.economy, 6);
    expect(series[2].total - series[2].pgbl).toBeGreaterThan(result.benefit.economy);
    expect(series[1].alternatives[REINVEST_DESTINATION_ID] - contribution).toBeGreaterThan(0);
    expect(series[PGBL_HOLD_YEARS].pgbl).toBeCloseTo(result.selected.pgblNet, 6);
    expect(series[PGBL_HOLD_YEARS].total - series[PGBL_HOLD_YEARS].pgbl).toBeCloseTo(
      result.selected.sideNet,
      6,
    );
    expect(series[PGBL_HOLD_YEARS].total).toBeCloseTo(result.selected.totalNet, 6);
    expect(series[PGBL_HOLD_YEARS].alternatives[REINVEST_DESTINATION_ID]).toBeCloseTo(
      result.alternatives[0].totalNet,
      6,
    );
  });

  it('credits the tax benefit one year after the contribution', () => {
    const result = compareAll(defaultInput, comparisonOptions);
    const series = buildSeries(defaultInput, result.selected.fund, ALTERNATIVES, PGBL_HOLD_YEARS);
    expect(series[1].total - series[1].pgbl).toBeCloseTo(3960, 6);
    expect(series[1].total - result.benefit.contribution).toBeCloseTo(-153.36, 2);
    expect(result.selected.sideNet).toBeCloseTo(8468.19, 2);
  });

  it('deflates values only when enabled', () => {
    expect(deflate(1100, 10, 1, false)).toBe(1100);
    expect(deflate(1100, 10, 1, true)).toBeCloseTo(1000, 6);
    expect(deflate(100, Number.NaN, 5, true)).toBeCloseTo(100, 6);
    expect(deflate(100, 4, Number.NaN, true)).toBeCloseTo(100, 6);
    const realFirstYear = deflate(14570.073, 4, 1, true) - 14400;
    expect(realFirstYear).toBeCloseTo(-390.31, 2);
  });
});
