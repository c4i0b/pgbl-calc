import { buildYearRows, yearTableColumns } from '../src/ui/year-table';

describe('year table rows', () => {
  it('turns chart points into labeled rows with advantage over CDB', () => {
    const rows = buildYearRows([
      { year: 0, pgbl: 0, total: 0, cdb: 0 },
      { year: 1, pgbl: -4113.36, total: -153.36, cdb: 1176.12 },
    ]);
    expect(rows).toEqual([
      { year: 0, label: 'Hoje', pgbl: 0, total: 0, cdb: 0, advantage: 0 },
      {
        year: 1,
        label: '1 ano',
        pgbl: -4113.36,
        total: -153.36,
        cdb: 1176.12,
        advantage: -1329.48,
      },
    ]);
  });
});

describe('year table columns', () => {
  it('shows the reinvested benefit column when enabled with a benefit', () => {
    expect(yearTableColumns(true, true)).toEqual([
      { key: 'pgbl', label: 'PGBL líquido', className: 'col-pgbl' },
      {
        key: 'total',
        label: 'PGBL reinvestindo restituição em CDB 100% CDI',
        className: 'col-total',
      },
      { key: 'cdb', label: 'CDB 100% CDI', className: 'col-cdb' },
      { key: 'advantage', label: 'Vantagem vs. CDB', className: 'col-advantage' },
    ]);
  });

  it('drops the reinvested column when reinvesting is off or the benefit is zero', () => {
    expect(yearTableColumns(false, true).map((column) => column.key)).toEqual(['pgbl', 'cdb', 'advantage']);
    expect(yearTableColumns(true, false).map((column) => column.key)).toEqual(['pgbl', 'cdb', 'advantage']);
  });
});
