import type { CustomFundInput, FundConfig } from '../engine/types';

/**
 * Curated retail PGBL funds. Fees and links are reviewed against ANBIMA and the
 * product regulations. Values live here so annual or ad hoc fee updates never
 * touch engine or UI code. Administration fees are all-in, including custody
 * when the regulation charges it separately (Bradesco: 0.50% + 0.03% + 0.05%).
 */
export const CURATED_FUNDS: readonly FundConfig[] = [
  {
    id: 'btg',
    name: 'BTG Pactual Tesouro Selic Prev',
    manager: 'BTG Pactual Asset',
    adminFeePct: 0,
    performanceFeePct: 0,
    benchmark: 'CDI',
    grossYieldPct: 100,
    loadPct: 0,
    feesUrl: 'https://data.anbima.com.br/fundos/transparencia-de-taxas-de-fundos/29078039000103',
    feesLabel: 'Ver taxas na ANBIMA',
  },
  {
    id: 'trend',
    name: 'Trend Pós-Fixado XP Seg Prev',
    manager: 'XP Asset',
    adminFeePct: 0.28,
    performanceFeePct: 0,
    benchmark: 'CDI',
    grossYieldPct: 100,
    loadPct: 0,
    feesUrl: 'https://data.anbima.com.br/fundos/transparencia-de-taxas-de-fundos/33784231000192',
    feesLabel: 'Ver taxas na ANBIMA',
  },
  {
    id: 'brasilprev',
    name: 'Brasilprev RT Clássico IV',
    manager: 'Brasilprev · BB Asset',
    adminFeePct: 0.5,
    performanceFeePct: 0,
    benchmark: 'CDI',
    grossYieldPct: 100,
    loadPct: 0,
    feesUrl: 'https://data.anbima.com.br/fundos/transparencia-de-taxas-de-fundos/30641464000148',
    feesLabel: 'Ver taxas na ANBIMA',
  },
  {
    id: 'bradesco',
    name: 'Bradesco RF-A PGBL/VGBL',
    manager: 'Bradesco Asset',
    adminFeePct: 0.58,
    performanceFeePct: 0,
    benchmark: 'CDI',
    grossYieldPct: 100,
    loadPct: 0,
    feesUrl: 'https://data.anbima.com.br/fundos/transparencia-de-taxas-de-fundos/14159055000153',
    feesLabel: 'Ver taxas na ANBIMA',
  },
];

export const DEFAULT_FUND_ID = 'btg';

export const CUSTOM_FUND_DEFAULTS: CustomFundInput = {
  name: '',
  adminFeePct: 0.5,
  performanceFeePct: 0,
  benchmark: 'CDI',
  grossYieldPct: 100,
  loadPct: 0,
};
