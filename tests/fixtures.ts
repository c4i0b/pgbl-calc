import { ALTERNATIVES } from '../src/config/alternatives';
import { CURATED_FUNDS, DEFAULT_FUND_ID } from '../src/config/funds';
import { PGBL_HOLD_YEARS } from '../src/config/tax-2026';
import type { CustomFundInput, SimulationInput } from '../src/engine/types';
import { CHART } from '../src/ui/chart';

export const defaultInput: SimulationInput = {
  rendaAnual: 120000,
  aporteAnual: null,
  selicPct: 10,
  reinvestir: true,
  ipcaAdjust: false,
  ipcaPct: 4,
  selectedFundId: DEFAULT_FUND_ID,
};

export function makeInput(overrides: Partial<SimulationInput> = {}): SimulationInput {
  return { ...defaultInput, ...overrides };
}

export const comparisonOptions = {
  funds: CURATED_FUNDS,
  alternatives: ALTERNATIVES,
} as const;

export const customFundFixture: CustomFundInput = {
  name: 'Fundo do banco',
  adminFeePct: 0.8,
  performanceFeePct: 0,
  benchmark: 'CDI',
  grossYieldPct: 100,
  loadPct: 0,
};

export function chartRect(overrides: Partial<DOMRect> = {}): DOMRect {
  return {
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    right: CHART.width,
    bottom: CHART.height,
    width: CHART.width,
    height: CHART.height,
    toJSON: () => ({}),
    ...overrides,
  } as DOMRect;
}

export function chartXForYear(
  year: number,
  years = PGBL_HOLD_YEARS,
  rect: { left: number; width: number } = chartRect(),
): number {
  const plotWidth = CHART.width - CHART.left - CHART.right;
  const viewX = CHART.left + (year / years) * plotWidth;
  return rect.left + (viewX / CHART.width) * rect.width;
}
