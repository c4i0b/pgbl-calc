import type { AlternativeConfig } from '../engine/types';

export const ALTERNATIVES: readonly AlternativeConfig[] = [
  {
    id: 'cdb-100-cdi',
    name: 'CDB 100% CDI',
    kind: 'cdb',
    description: 'CDI · sem benefício fiscal',
    taxLabel: 'IR de 15% a 22,5% sobre o lucro',
    benchmark: 'CDI',
    yieldPct: 100,
    taxTreatment: 'fixed-income-regressive',
  },
];

export const REINVEST_DESTINATION_ID = 'cdb-100-cdi';
