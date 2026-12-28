import { buildYearRows, yearTableColumns } from '../src/ui/year-table';

describe('year table rows', () => {
  it('turns chart points into labeled rows with advantage over CDB', () => {
    const rows = buildYearRows(
      [
        {
          year: 0,
          pgblGross: 14400,
          pgbl: -5040,
          pgblTax: 5040,
          pgblTaxRate: 0.35,
          total: -5040,
          cdb: 0,
        },
        {
          year: 1,
          pgblGross: 15825.6,
          pgbl: -4113.36,
          pgblTax: 5538.96,
          pgblTaxRate: 0.35,
          total: -153.36,
          cdb: 1176.12,
        },
      ],
      14400,
    );
    expect(rows[0]).toEqual({
      year: 0,
      label: 'Hoje',
      pgblGross: 14400,
      pgblTax: 5040,
      pgblTaxRate: 0.35,
      pgblNet: 9360,
      pgblResult: -5040,
      total: 9360,
      totalResult: -5040,
      cdb: 14400,
      cdbResult: 0,
      advantage: -5040,
    });
    expect(rows[1]).toEqual({
      year: 1,
      label: '1 ano',
      pgblGross: 15826,
      pgblTax: 5539,
      pgblTaxRate: 0.35,
      pgblNet: 10287,
      pgblResult: -4113,
      total: 14247,
      totalResult: -153,
      cdb: 15576,
      cdbResult: 1176,
      advantage: -1329,
    });
    expect(rows[0].pgblGross - rows[0].pgblTax).toBe(rows[0].pgblNet);
    expect(rows[1].pgblGross - rows[1].pgblTax).toBe(rows[1].pgblNet);
    expect(rows[0].cdb).toBe(14400);
  });

  it('keeps displayed whole-reais rows consistent through rounding', () => {
    const rows = buildYearRows(
      [
        {
          year: 4,
          pgblGross: 21006.48,
          pgbl: 304.54,
          pgblTax: 6301.94,
          pgblTaxRate: 0.3,
          total: 5366.47,
          cdb: 5615.51,
        },
      ],
      14400,
    );
    expect(rows[0]).toEqual({
      year: 4,
      label: '4 anos',
      pgblGross: 21006,
      pgblTax: 6302,
      pgblTaxRate: 0.3,
      pgblNet: 14704,
      pgblResult: 305,
      total: 19766,
      totalResult: 5366,
      cdb: 20016,
      cdbResult: 5616,
      advantage: -250,
    });
    expect(rows[0].pgblGross - rows[0].pgblTax).toBe(rows[0].pgblNet);
    expect(rows[0].total - rows[0].cdb).toBe(rows[0].advantage);
  });
});

describe('year table columns', () => {
  it('shows the reinvested benefit column when enabled with a benefit', () => {
    expect(yearTableColumns(true, true)).toEqual([
      { key: 'pgblGross', label: 'PGBL bruto', className: 'col-gross' },
      { key: 'tax', label: 'IR no resgate', className: 'col-tax' },
      { key: 'pgblNet', label: 'PGBL líquido', className: 'col-pgbl' },
      {
        key: 'total',
        label: 'Total com restituição',
        className: 'col-total',
      },
      { key: 'cdb', label: 'CDB 100% CDI', className: 'col-cdb' },
      { key: 'advantage', label: 'Vantagem vs. CDB', className: 'col-advantage' },
    ]);
  });

  it('drops the reinvested column when reinvesting is off or the benefit is zero', () => {
    expect(yearTableColumns(false, true).map((column) => column.key)).toEqual([
      'pgblGross',
      'tax',
      'pgblNet',
      'cdb',
      'advantage',
    ]);
    expect(yearTableColumns(true, false).map((column) => column.key)).toEqual([
      'pgblGross',
      'tax',
      'pgblNet',
      'cdb',
      'advantage',
    ]);
  });
});
