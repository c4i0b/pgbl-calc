import { REINVESTED_BENEFIT_LABEL, yearLabel, type ChartPoint } from './chart';

export interface YearTableRow {
  readonly year: number;
  readonly label: string;
  readonly pgbl: number;
  readonly total: number;
  readonly cdb: number;
  readonly advantage: number;
}

export type YearColumnKey = 'pgbl' | 'total' | 'cdb' | 'advantage';

export interface YearTableColumn {
  readonly key: YearColumnKey;
  readonly label: string;
  readonly className: string;
}

export function buildYearRows(points: readonly ChartPoint[]): YearTableRow[] {
  const finalYear = points[points.length - 1]?.year;
  return points.map((point) => ({
    year: point.year,
    label: yearLabel(point.year, finalYear),
    pgbl: point.pgbl,
    total: point.total,
    cdb: point.cdb,
    advantage: point.total - point.cdb,
  }));
}

export function yearTableColumns(reinvestir: boolean, hasBenefit: boolean): readonly YearTableColumn[] {
  const columns: YearTableColumn[] = [{ key: 'pgbl', label: 'PGBL líquido', className: 'col-pgbl' }];
  if (reinvestir && hasBenefit) {
    columns.push({
      key: 'total',
      label: REINVESTED_BENEFIT_LABEL,
      className: 'col-total',
    });
  }
  columns.push(
    { key: 'cdb', label: 'CDB 100% CDI', className: 'col-cdb' },
    { key: 'advantage', label: 'Vantagem vs. CDB', className: 'col-advantage' },
  );
  return columns;
}
