import {
  axisLabel,
  CHART,
  chartTicks,
  tooltipRows,
  tooltipSide,
  tooltipStatus,
  visibleSeries,
  yAxis,
  yearFromClientX,
  yearLabel,
} from '../src/ui/chart';
import { COARSE_POINTER_QUERY, isMobileMedia, MOBILE_VIEWPORT_QUERY } from '../src/ui/media';
import { chartRect, chartXForYear } from './fixtures';

describe('chart series roles', () => {
  it('orders and styles the reinvested total first, then net PGBL, then CDB', () => {
    const series = visibleSeries(true);
    expect(series.map((item) => item.key)).toEqual(['total', 'pgbl', 'cdb']);
    expect(series.map((item) => item.label)).toEqual([
      'PGBL reinvestindo restituição em CDB 100% CDI',
      'PGBL líquido',
      'CDB 100% CDI',
    ]);
    expect(series.map((item) => item.className)).toEqual(['series-total', 'series-pgbl', 'series-cdb']);
  });

  it('hides the reinvested series when the refund toggle is off', () => {
    const series = visibleSeries(false);
    expect(series.map((item) => item.key)).toEqual(['pgbl', 'cdb']);
    expect(series.map((item) => item.label)).toEqual(['PGBL líquido', 'CDB 100% CDI']);
  });
});

describe('chart ticks', () => {
  it('keeps six ticks on desktop and four on compact layouts', () => {
    expect(chartTicks(10).map((tick) => tick.year)).toEqual([0, 2, 4, 6, 8, 10]);
    expect(chartTicks(10).map((tick) => tick.anchor)).toEqual([
      'start',
      'middle',
      'middle',
      'middle',
      'middle',
      'end',
    ]);
    expect(chartTicks(10, true).map((tick) => tick.year)).toEqual([0, 3, 7, 10]);
    expect(chartTicks(10, true).map((tick) => tick.anchor)).toEqual(['start', 'middle', 'middle', 'end']);
  });
});

describe('chart axis labels', () => {
  it('formats full and concise axis labels', () => {
    expect(axisLabel(0)).toBe('R$ 0');
    expect(axisLabel(40000)).toBe('R$ 40 mil');
    expect(axisLabel(-10000)).toBe('−R$ 10 mil');
    expect(axisLabel(0, true)).toBe('0');
    expect(axisLabel(40000, true)).toBe('40 mil');
    expect(axisLabel(-10000, true)).toBe('−10 mil');
  });
});

describe('chart mobile media', () => {
  it('detects narrow viewport or coarse pointer matches', () => {
    const createWindow = (matches: Record<string, boolean>) => ({
      matchMedia: (query: string) => ({ matches: matches[query] ?? false }),
    });
    expect(MOBILE_VIEWPORT_QUERY).toBe('(max-width: 640px)');
    expect(COARSE_POINTER_QUERY).toBe('(pointer: coarse)');
    expect(isMobileMedia(createWindow({ [MOBILE_VIEWPORT_QUERY]: true }))).toBe(true);
    expect(isMobileMedia(createWindow({ [COARSE_POINTER_QUERY]: true }))).toBe(true);
    expect(isMobileMedia(createWindow({}))).toBe(false);
  });

  it('treats a missing matchMedia as desktop', () => {
    expect(isMobileMedia(undefined)).toBe(false);
    expect(isMobileMedia({} as never)).toBe(false);
  });
});

describe('chart axis', () => {
  it('includes negative values and zero ticks', () => {
    const axis = yAxis([-4113, 32310]);
    expect(axis.step).toBe(10000);
    expect(axis.min).toBe(-10000);
    expect(axis.max).toBe(40000);
    expect(axis.ticks).toEqual([-10000, 0, 10000, 20000, 30000, 40000]);
  });

  it('floors the axis at zero when all values are positive', () => {
    const axis = yAxis([100, 500]);
    expect(axis.min).toBe(0);
    expect(axis.max).toBe(500);
    expect(axis.ticks[0]).toBe(0);
    expect(axis.ticks[axis.ticks.length - 1]).toBe(500);
  });

  it('handles empty, zero-only and non-finite inputs', () => {
    const empty = yAxis([]);
    expect(empty.min).toBe(0);
    expect(empty.max).toBeGreaterThan(0);
    expect(empty.ticks).toContain(0);
    const withNaN = yAxis([0, Number.NaN, Number.POSITIVE_INFINITY]);
    expect(withNaN.ticks.length).toBeGreaterThan(0);
    expect(withNaN.ticks.every(Number.isFinite)).toBe(true);
  });
});

describe('chart pointer helpers', () => {
  const rect = { left: 0, width: CHART.width };
  const xForYear = (year: number) => CHART.left + (year / 10) * (CHART.width - CHART.left - CHART.right);

  it('snaps to the nearest year', () => {
    expect(yearFromClientX(xForYear(5), rect, 10)).toBe(5);
    expect(yearFromClientX((xForYear(5) + xForYear(6)) / 2, rect, 10)).toBe(6);
    expect(yearFromClientX(xForYear(5) - 2, rect, 10)).toBe(5);
  });

  it('clamps to the first and last year', () => {
    expect(yearFromClientX(-500, rect, 10)).toBe(0);
    expect(yearFromClientX(9999, rect, 10)).toBe(10);
  });

  it('returns null for degenerate layout', () => {
    expect(yearFromClientX(100, { left: 0, width: 0 }, 10)).toBeNull();
    expect(yearFromClientX(Number.NaN, rect, 10)).toBeNull();
    expect(yearFromClientX(100, rect, 0)).toBeNull();
  });

  it('maps client coordinates through a scaled rect', () => {
    const scaled = chartRect({ left: 100, right: 480, width: CHART.width / 2 });
    expect(yearFromClientX(chartXForYear(5, 10, scaled), scaled, 10)).toBe(5);
  });

  it('flips the tooltip side around the middle of the plot', () => {
    expect(tooltipSide(0, CHART.width)).toBe('start');
    expect(tooltipSide(CHART.width * 0.55, CHART.width)).toBe('start');
    expect(tooltipSide(CHART.width * 0.56, CHART.width)).toBe('end');
  });
});

describe('chart tooltip rows', () => {
  const point = {
    year: 5,
    total: 20000,
    pgbl: -4000,
    pgblGross: 20000,
    pgblTax: 3000,
    pgblTaxRate: 0.25,
    cdb: 8000,
  };

  it('shows net result and net balance for each visible series', () => {
    const rows = tooltipRows(point, visibleSeries(true), 12000);
    expect(rows).toHaveLength(3);
    expect(rows[0]).toMatchObject({
      key: 'total',
      label: 'PGBL reinvestindo restituição em CDB 100% CDI',
      netText: '+R$ 20.000',
      balance: 32000,
      balanceText: 'R$ 32.000',
    });
    expect(rows[1]).toMatchObject({
      key: 'pgbl',
      label: 'PGBL líquido',
      netText: '−R$ 4.000',
      balance: 8000,
      balanceText: 'R$ 8.000',
    });
    expect(rows[2]).toMatchObject({
      key: 'cdb',
      netText: '+R$ 8.000',
      balance: 20000,
      balanceText: 'R$ 20.000',
    });
  });

  it('drops the reinvested row when reinvesting is off', () => {
    const rows = tooltipRows(point, visibleSeries(false), 12000);
    expect(rows.map((row) => row.key)).toEqual(['pgbl', 'cdb']);
  });

  it('labels years in friendly form', () => {
    expect(yearLabel(0)).toBe('Hoje');
    expect(yearLabel(1)).toBe('1 ano');
    expect(yearLabel(10, 10)).toBe('10+ anos');
    expect(yearLabel(11)).toBe('11 anos');
  });

  it('builds the keyboard status summary from tooltip rows', () => {
    const rows = tooltipRows(point, visibleSeries(false), 12000);
    expect(tooltipStatus(5, rows)).toBe(
      'Ano 5. PGBL líquido: −R$ 4.000, saldo líquido R$ 8.000. CDB 100% CDI: +R$ 8.000, saldo líquido R$ 20.000.',
    );
    expect(tooltipStatus(5, [])).toBe('');
  });
});
