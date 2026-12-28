export const MARKET_CONFIG = {
  defaultSelicPct: 10,
  cdiSpreadPct: 0.1,
  defaultIpcaPct: 4,
  ipcaMinPct: 0,
  ipcaMaxPct: 10,
  ipcaStepPct: 0.25,
  treasuryCustodyPct: 0.2,
  selicMinPct: 6,
  selicMaxPct: 20,
  selicStepPct: 0.25,
} as const;

export const SELIC_PRESETS = [
  { id: 'focus', label: 'Focus (10%)', value: MARKET_CONFIG.defaultSelicPct },
] as const;

export const INFLATION_PRESETS = [
  { id: 'expected', label: 'Esperada (4%)', value: MARKET_CONFIG.defaultIpcaPct },
] as const;

export const SIMULATION_DEFAULTS = {
  rendaAnual: 120000,
  rendaMin: 36000,
  rendaMax: 300000,
  rendaStep: 1000,
  selicPct: MARKET_CONFIG.defaultSelicPct,
  reinvestir: true,
  ipcaAdjust: false,
  ipcaPct: MARKET_CONFIG.defaultIpcaPct,
  aporteMaximo: true,
} as const;

export const APORTE_CUSTOM_CONFIG = {
  maxMultiplierOfLimit: 2,
  step: 100,
} as const;
