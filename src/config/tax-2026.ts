export interface TaxBracket {
  readonly upTo: number;
  readonly rate: number;
  readonly deduct: number;
}

/**
 * Annual IRPF table for calendar year 2026 (DIRPF 2027), published by Receita Federal.
 * Values match https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026
 */
export const ANNUAL_BRACKETS_2026: readonly TaxBracket[] = [
  { upTo: 29145.6, rate: 0, deduct: 0 },
  { upTo: 33919.8, rate: 0.075, deduct: 2185.92 },
  { upTo: 45012.6, rate: 0.15, deduct: 4729.91 },
  { upTo: 55976.16, rate: 0.225, deduct: 8105.85 },
  { upTo: Infinity, rate: 0.275, deduct: 10904.66 },
];

/**
 * Monthly IRRF withholding table (Lei 15.191/2025), shown as a UI reference.
 * The annual table is the monthly table times 12, adjusted for the official rounding.
 */
export const MONTHLY_BRACKETS_2026: readonly TaxBracket[] = [
  { upTo: 2428.8, rate: 0, deduct: 0 },
  { upTo: 2826.65, rate: 0.075, deduct: 182.16 },
  { upTo: 3751.05, rate: 0.15, deduct: 394.16 },
  { upTo: 4664.68, rate: 0.225, deduct: 675.49 },
  { upTo: Infinity, rate: 0.275, deduct: 908.73 },
];

export const TAX_YEAR = 2026;

export const ANNUAL_REDUCTOR_2026 = {
  fullReduction: 2694.15,
  fullReductionUpTo: 60000,
  phaseOutBase: 8429.73,
  phaseOutSlope: 0.095575,
  phaseOutUpTo: 88200,
} as const;

export const INSS_BRACKETS_2026 = [
  { upTo: 1621, rate: 0.075 },
  { upTo: 2902.84, rate: 0.09 },
  { upTo: 4354.27, rate: 0.12 },
  { upTo: 8475.55, rate: 0.14 },
] as const;

export const INSS_MONTHLY_CAP_2026 = 988.09;

export const PGBL_DEDUCTION_CAP_RATE = 0.12;

/**
 * Annual timeline points shown for each contribution. The final point at year
 * 10 represents the minimum legal holding above 10 years, valued at
 * PGBL_REDEMPTION_YEARS and taxed at the 10% band.
 */
export const PGBL_HOLD_YEARS = 10;

/** Minimum holding above 10 years in the model: 10 years plus one day. */
export const PGBL_REDEMPTION_YEARS = 10 + 1 / 365;

export const PGBL_HORIZON_LABEL = '10+ anos';

/** Years between the contribution and the tax benefit becoming available. */
export const PGBL_BENEFIT_DELAY_YEARS = 1;

export const REGRESSIVE_BANDS = [
  { maxYears: 2, rate: 0.35 },
  { maxYears: 4, rate: 0.3 },
  { maxYears: 6, rate: 0.25 },
  { maxYears: 8, rate: 0.2 },
  { maxYears: 10, rate: 0.15 },
  { maxYears: Infinity, rate: 0.1 },
] as const;

export const FIXED_INCOME_REGRESSIVE_BANDS = [
  { maxDays: 180, rate: 0.225 },
  { maxDays: 360, rate: 0.2 },
  { maxDays: 720, rate: 0.175 },
  { maxDays: Infinity, rate: 0.15 },
] as const;

export const TAX_SOURCES = {
  receitaFederal2026: 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026',
  lei15191: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15191.htm',
  lei15270: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15270.htm',
  lei9532: 'https://www.planalto.gov.br/ccivil_03/leis/l9532.htm',
  lei11053: 'https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2004/lei/l11053.htm',
} as const;
