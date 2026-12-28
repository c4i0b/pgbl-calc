import type { CustomFundInput, FundConfig } from './types';

function clamp(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}

export function makeCustomFund(input: CustomFundInput): FundConfig {
  const name = input.name.trim() || 'Fundo personalizado';
  return {
    id: 'custom',
    name,
    manager: 'Personalizado por você',
    adminFeePct: clamp(input.adminFeePct, 0, 5, 0.5),
    performanceFeePct: clamp(input.performanceFeePct, 0, 50, 0),
    benchmark: input.benchmark === 'SELIC' ? 'SELIC' : 'CDI',
    grossYieldPct: clamp(input.grossYieldPct, 0, 150, 100),
    loadPct: clamp(input.loadPct, 0, 20, 0),
    isCustom: true,
  };
}
