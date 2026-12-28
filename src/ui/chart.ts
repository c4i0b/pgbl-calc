import { PGBL_HOLD_YEARS, PGBL_HORIZON_LABEL } from '../config/tax-2026';
import { brl, compact, signedBrl } from './format/format';

export type Point = readonly [number, number];

export const CHART = {
  width: 760,
  height: 252,
  left: 64,
  right: 16,
  top: 14,
  bottom: 28,
} as const;

export type SeriesKey = 'total' | 'pgbl' | 'cdb';

export interface ChartPoint {
  readonly year: number;
  readonly total: number;
  readonly pgbl: number;
  readonly pgblGross: number;
  readonly pgblTax: number;
  readonly pgblTaxRate: number;
  readonly cdb: number;
}

export interface SeriesDef {
  readonly key: SeriesKey;
  readonly label: string;
  readonly className: string;
}

export interface YAxis {
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly ticks: readonly number[];
}

export interface TooltipRow {
  readonly key: SeriesKey;
  readonly label: string;
  readonly className: string;
  readonly netResult: number;
  readonly balance: number;
  readonly netText: string;
  readonly balanceText: string;
}

const CANDIDATE_STEPS = [100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000];

export interface ChartTick {
  readonly year: number;
  readonly anchor: 'start' | 'middle' | 'end';
}

export function chartTicks(maxYears: number, compact = false): ChartTick[] {
  const fractions = compact ? [0, 1 / 3, 2 / 3, 1] : [0, 0.2, 0.4, 0.6, 0.8, 1];
  return fractions.map((fraction, index) => ({
    year: Math.round(maxYears * fraction),
    anchor: index === 0 ? 'start' : index === fractions.length - 1 ? 'end' : 'middle',
  }));
}

export function axisLabel(value: number, concise = false): string {
  if (Math.abs(value) < 1) return concise ? '0' : 'R$ 0';
  const magnitude = compact(Math.abs(value)).replace(/^R\$\s*/, '');
  const sign = value < 0 ? '−' : '';
  return concise ? `${sign}${magnitude}` : `${sign}R$ ${magnitude}`;
}

export const REINVESTED_BENEFIT_LABEL = 'PGBL reinvestindo restituição em CDB 100% CDI';

export function visibleSeries(reinvestir: boolean): readonly SeriesDef[] {
  return [
    ...(reinvestir
      ? [{ key: 'total' as const, label: REINVESTED_BENEFIT_LABEL, className: 'series-total' }]
      : []),
    { key: 'pgbl', label: 'PGBL líquido', className: 'series-pgbl' },
    { key: 'cdb', label: 'CDB 100% CDI', className: 'series-cdb' },
  ];
}

export function yAxis(values: readonly number[]): YAxis {
  const finiteValues = values.filter(Number.isFinite);
  const safeValues = finiteValues.length > 0 ? finiteValues : [0];
  const rawMin = Math.min(0, ...safeValues);
  const rawMax = Math.max(0, ...safeValues);
  const rawSpan = Math.max(rawMax - rawMin, 1);
  const step = CANDIDATE_STEPS.find((candidate) => rawSpan / candidate <= 5) ?? 500000;
  const min = rawMin < 0 ? Math.floor(rawMin / step) * step : 0;
  const max = Math.max(step, Math.ceil(rawMax / step) * step);
  const tickCount = Math.round((max - min) / step);
  const ticks = Array.from({ length: tickCount + 1 }, (_, index) => Number((min + index * step).toFixed(2)));
  return { min, max, step, ticks };
}

export function yearFromClientX(
  clientX: number,
  rect: { left: number; width: number },
  maxYears: number,
): number | null {
  if (
    !Number.isFinite(clientX) ||
    !Number.isFinite(rect.left) ||
    !Number.isFinite(rect.width) ||
    rect.width <= 0 ||
    !Number.isFinite(maxYears) ||
    maxYears <= 0
  ) {
    return null;
  }
  const viewX = ((clientX - rect.left) / rect.width) * CHART.width;
  const clampedX = Math.max(CHART.left, Math.min(CHART.width - CHART.right, viewX));
  const ratio = (clampedX - CHART.left) / (CHART.width - CHART.left - CHART.right);
  return Math.round(ratio * maxYears);
}

export function yearLabel(year: number, finalYear?: number): string {
  if (year === 0) return 'Hoje';
  if (finalYear === PGBL_HOLD_YEARS && year === finalYear) return PGBL_HORIZON_LABEL;
  return `${year} ${year === 1 ? 'ano' : 'anos'}`;
}

export function axisYearLabel(year: number, finalYear: number): string {
  if (year === 0) return 'hoje';
  if (finalYear === PGBL_HOLD_YEARS && year === finalYear) return PGBL_HORIZON_LABEL;
  return `${year} ${year === 1 ? 'ano' : 'anos'}`;
}

export function tooltipSide(xView: number, width: number = CHART.width): 'start' | 'end' {
  return xView > width * 0.55 ? 'end' : 'start';
}

export function tooltipRows(
  point: ChartPoint,
  series: readonly SeriesDef[],
  contribution: number,
): TooltipRow[] {
  return series.map((definition) => {
    const netResult = point[definition.key];
    const balance = netResult + contribution;
    return {
      key: definition.key,
      label: definition.label,
      className: definition.className,
      netResult,
      balance,
      netText: signedBrl(netResult),
      balanceText: brl(balance),
    };
  });
}

export function tooltipStatus(year: number, rows: readonly TooltipRow[]): string {
  if (rows.length === 0) return '';
  return `Ano ${year}. ${rows
    .map((row) => `${row.label}: ${row.netText}, saldo líquido ${row.balanceText}`)
    .join('. ')}.`;
}

export function smoothPath(points: readonly Point[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0][0]} ${points[0][1]}`;
  let path = `M ${points[0][0]} ${points[0][1]}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const p0 = points[index - 1] ?? points[index];
    const p1 = points[index];
    const p2 = points[index + 1];
    const p3 = points[index + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    path += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return path;
}
