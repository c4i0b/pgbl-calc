export type Benchmark = 'CDI' | 'SELIC';

export interface FundConfig {
  readonly id: string;
  readonly name: string;
  readonly manager: string;
  readonly adminFeePct: number;
  readonly performanceFeePct: number;
  readonly benchmark: Benchmark;
  readonly grossYieldPct: number;
  readonly loadPct: number;
  readonly feesUrl?: string;
  readonly feesLabel?: string;
  readonly isCustom?: boolean;
}

export interface CustomFundInput {
  readonly name: string;
  readonly adminFeePct: number;
  readonly performanceFeePct: number;
  readonly benchmark: Benchmark;
  readonly grossYieldPct: number;
  readonly loadPct: number;
}

export type AlternativeKind = 'cdb';

export interface AlternativeConfig {
  readonly id: string;
  readonly name: string;
  readonly kind: AlternativeKind;
  readonly description: string;
  readonly taxLabel: string;
  readonly benchmark: Benchmark;
  readonly yieldPct: number;
  readonly taxTreatment: 'fixed-income-regressive';
}

export interface SimulationInput {
  readonly rendaAnual: number;
  /** null means the automatic contribution at the 12% deduction cap. */
  readonly aporteAnual: number | null;
  readonly selicPct: number;
  readonly reinvestir: boolean;
  readonly ipcaAdjust: boolean;
  readonly ipcaPct: number;
  readonly selectedFundId: string;
  readonly customFund?: FundConfig | null;
}

export interface TaxBenefit {
  readonly rendaAnual: number;
  readonly limit: number;
  readonly contribution: number;
  readonly deductibleContribution: number;
  readonly amountAboveLimit: number;
  readonly inssAnnual: number;
  readonly taxWithoutPgb: number;
  readonly taxWithPgb: number;
  readonly economy: number;
  readonly isExempt: boolean;
  readonly marginalRate: number;
  readonly effectiveRateOnContribution: number;
}

export interface FundRates {
  readonly benchmark: Benchmark;
  readonly benchmarkRatePct: number;
  readonly grossYieldPct: number;
  readonly adminFeePct: number;
  readonly beforePerformancePct: number;
  readonly excessOverBenchmarkPct: number;
  readonly performanceFeePct: number;
  readonly performanceFeeRatePct: number;
  readonly netYieldPct: number;
  readonly loadPct: number;
}

export interface AlternativeEvaluation {
  readonly gross: number;
  readonly tax: number;
  readonly net: number;
  readonly ratePct: number;
}

export interface FundSimulation {
  readonly kind: 'fund';
  readonly fund: FundConfig;
  readonly id: string;
  readonly name: string;
  readonly manager: string;
  readonly isCustom: boolean;
  readonly rates: FundRates;
  readonly benefit: TaxBenefit;
  readonly pgblGross: number;
  readonly pgblTax: number;
  readonly pgblNet: number;
  readonly effectiveRedemptionRate: number;
  readonly sideGross: number;
  readonly sideTax: number;
  readonly sideNet: number;
  readonly totalGross: number;
  readonly totalNet: number;
  readonly totalIR: number;
  readonly advantageVs: Readonly<Record<string, number>>;
  readonly breakEvenVs: Readonly<Record<string, number | null>>;
  readonly composition: {
    readonly contribution: number;
    readonly reinvestedBenefit: number;
    readonly returns: number;
  };
}

export interface AlternativeSimulation {
  readonly kind: 'alternative';
  readonly config: AlternativeConfig;
  readonly id: string;
  readonly name: string;
  readonly totalGross: number;
  readonly tax: number;
  readonly totalNet: number;
  readonly ratePct: number;
}

export type ComparisonRow = FundSimulation | AlternativeSimulation;

export interface ComparisonResult {
  readonly rows: readonly ComparisonRow[];
  readonly funds: readonly FundSimulation[];
  readonly alternatives: readonly AlternativeSimulation[];
  readonly selected: FundSimulation;
  readonly bestFund: FundSimulation;
  readonly bestOverall: ComparisonRow;
  readonly benefit: TaxBenefit;
}

export interface SeriesPoint {
  readonly year: number;
  readonly pgblGross: number;
  readonly pgbl: number;
  readonly pgblTax: number;
  readonly pgblTaxRate: number;
  readonly total: number;
  readonly alternatives: Readonly<Record<string, number>>;
}
