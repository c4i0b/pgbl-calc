import { yearLabel, type ChartPoint } from './chart';

export interface YearTableRow {
  readonly year: number;
  readonly label: string;
  readonly pgblGross: number;
  readonly pgblTax: number;
  readonly pgblTaxRate: number;
  readonly pgblNet: number;
  readonly pgblResult: number;
  readonly total: number;
  readonly totalResult: number;
  readonly cdb: number;
  readonly cdbResult: number;
  readonly advantage: number;
}

export type YearColumnKey = 'pgblGross' | 'tax' | 'pgblNet' | 'total' | 'cdb' | 'advantage';

export interface YearTableColumn {
  readonly key: YearColumnKey;
  readonly label: string;
  readonly className: string;
}

function wholeReais(value: number): number {
  const safe = Number.isFinite(value) ? value : 0;
  return Math.round(safe);
}

export function buildYearRows(points: readonly ChartPoint[], contribution: number): YearTableRow[] {
  const finalYear = points[points.length - 1]?.year;
  return points.map((point) => {
    const pgblGross = wholeReais(point.pgblGross);
    const pgblTax = wholeReais(point.pgblTax);
    const total = wholeReais(point.total + contribution);
    const cdb = wholeReais(point.cdb + contribution);
    return {
      year: point.year,
      label: yearLabel(point.year, finalYear),
      pgblGross,
      pgblTax,
      pgblTaxRate: point.pgblTaxRate,
      pgblNet: pgblGross - pgblTax,
      pgblResult: wholeReais(point.pgbl),
      total,
      totalResult: wholeReais(point.total),
      cdb,
      cdbResult: wholeReais(point.cdb),
      advantage: total - cdb,
    };
  });
}

export function yearTableColumns(reinvestir: boolean, hasBenefit: boolean): readonly YearTableColumn[] {
  const columns: YearTableColumn[] = [
    { key: 'pgblGross', label: 'PGBL bruto', className: 'col-gross' },
    { key: 'tax', label: 'IR no resgate', className: 'col-tax' },
    { key: 'pgblNet', label: 'PGBL líquido', className: 'col-pgbl' },
  ];
  if (reinvestir && hasBenefit) {
    columns.push({
      key: 'total',
      label: 'Total com restituição',
      className: 'col-total',
    });
  }
  columns.push(
    { key: 'cdb', label: 'CDB 100% CDI', className: 'col-cdb' },
    { key: 'advantage', label: 'Vantagem vs. CDB', className: 'col-advantage' },
  );
  return columns;
}
