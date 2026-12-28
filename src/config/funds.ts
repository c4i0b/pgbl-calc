import type { CustomFundInput, FundConfig } from '../engine/types';

/**
 * Curated retail PGBL funds. Fees and links are reviewed against ANBIMA and the
 * product regulations. Values live here so annual or ad hoc fee updates never
 * touch engine or UI code. Administration fees are all-in, including custody
 * when the regulation charges it separately. Funds are ordered from most to
 * least attractive for the passive Selic/DI comparison.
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
    id: 'mio',
    name: 'MIO Vinci DI',
    manager: 'Vinci Asset Allocation',
    adminFeePct: 0.25,
    performanceFeePct: 0,
    benchmark: 'CDI',
    grossYieldPct: 100,
    loadPct: 0,
    feesUrl: 'https://data.anbima.com.br/fundos/transparencia-de-taxas-de-fundos/48701752000106',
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
    id: 'itau',
    name: 'Itaú Index Simples Selic Prev',
    manager: 'Itaú Asset',
    adminFeePct: 0.3,
    performanceFeePct: 0,
    benchmark: 'CDI',
    grossYieldPct: 100,
    loadPct: 0,
    feesUrl: 'https://data.anbima.com.br/fundos/transparencia-de-taxas-de-fundos/39401308000184',
    feesLabel: 'Ver taxas na ANBIMA',
  },
  {
    id: 'brasilprev-viii',
    name: 'Brasilprev RT Clássico VIII',
    manager: 'Brasilprev · BB Asset',
    adminFeePct: 0.3,
    performanceFeePct: 0,
    benchmark: 'CDI',
    grossYieldPct: 100,
    loadPct: 0,
    feesUrl: 'https://data.anbima.com.br/fundos/transparencia-de-taxas-de-fundos/46729685000102',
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
