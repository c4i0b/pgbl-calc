import { useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';
import {
  axisLabel,
  CHART,
  chartTicks,
  axisYearLabel,
  smoothPath,
  tooltipRows,
  tooltipSide,
  tooltipStatus,
  visibleSeries,
  yAxis,
  yearFromClientX,
  yearLabel,
  type ChartPoint,
  type Point,
  type SeriesKey,
} from '../chart';
import { PGBL_HORIZON_LABEL } from '../../config/tax-2026';
import { brl, num } from '../format/format';
import { MOBILE_VIEWPORT_QUERY } from '../media';
import { useIsMobileMedia, useMediaQuery } from '../useMedia';

interface NetResultChartProps {
  readonly series: readonly ChartPoint[];
  readonly contribution: number;
  readonly reinvestir: boolean;
  readonly ipcaAdjust: boolean;
  readonly ipcaPct: number;
  readonly years: number;
}

interface NetResultChartBodyProps extends NetResultChartProps {
  readonly interactive: boolean;
  readonly compactAxis: boolean;
}

interface ActivePoint {
  readonly year: number;
  readonly source: 'pointer' | 'keyboard';
}

const INSTRUCTIONS_ID = 'chart-instructions';

function capturePointer(target: SVGSVGElement, pointerId: number): void {
  if (typeof target.setPointerCapture !== 'function') return;
  try {
    target.setPointerCapture(pointerId);
  } catch {
    return;
  }
}

function releasePointer(target: SVGSVGElement, pointerId: number): void {
  if (typeof target.releasePointerCapture !== 'function') return;
  try {
    target.releasePointerCapture(pointerId);
  } catch {
    return;
  }
}

export function NetResultChart(props: NetResultChartProps) {
  const mobile = useIsMobileMedia();
  const compactAxis = useMediaQuery(MOBILE_VIEWPORT_QUERY);
  return (
    <NetResultChartBody
      key={mobile ? 'static' : 'interactive'}
      {...props}
      interactive={!mobile}
      compactAxis={compactAxis}
    />
  );
}

function NetResultChartBody({
  series,
  contribution,
  reinvestir,
  ipcaAdjust,
  ipcaPct,
  years,
  interactive,
  compactAxis,
}: NetResultChartBodyProps) {
  const [active, setActive] = useState<ActivePoint | null>(null);
  const definitions = visibleSeries(reinvestir);
  const values = series.flatMap((point) => definitions.map((definition) => point[definition.key]));
  const axis = yAxis(values);
  const maxYears = Math.max(1, series[series.length - 1]?.year ?? years);
  const ticks = chartTicks(maxYears, compactAxis);
  const px = (year: number) => CHART.left + (year / maxYears) * (CHART.width - CHART.left - CHART.right);
  const py = (value: number) =>
    CHART.top + (1 - (value - axis.min) / (axis.max - axis.min)) * (CHART.height - CHART.top - CHART.bottom);

  const pointsByKey: Record<SeriesKey, Point[]> = {
    total: series.map((point) => [px(point.year), py(point.total)]),
    pgbl: series.map((point) => [px(point.year), py(point.pgbl)]),
    cdb: series.map((point) => [px(point.year), py(point.cdb)]),
  };
  const paths: Record<SeriesKey, string> = {
    total: smoothPath(pointsByKey.total),
    pgbl: smoothPath(pointsByKey.pgbl),
    cdb: smoothPath(pointsByKey.cdb),
  };

  const zeroY = py(0);
  const primary = definitions[0];
  const primaryPoints = pointsByKey[primary.key];
  const endPoint = primaryPoints[primaryPoints.length - 1] ?? [px(0), py(0)];
  const activeView = interactive ? active : null;
  const activePoint = activeView ? (series.find((point) => point.year === activeView.year) ?? null) : null;
  const activeRows = activeView && activePoint ? tooltipRows(activePoint, definitions, contribution) : [];
  const guideX = activeView ? px(activeView.year) : 0;
  const tooltipClass = activeView ? `chart-tooltip is-${tooltipSide(guideX, CHART.width)}` : '';
  const tooltipStyle = activeView
    ? ({ '--tip-x': `${((guideX / CHART.width) * 100).toFixed(2)}%` } as CSSProperties)
    : undefined;
  const chartNote = `${ipcaAdjust ? `R$ de hoje (IPCA ${num(ipcaPct, 0)}%) · ` : ''}Ganho líquido após IR sobre o aporte de ${brl(contribution)} · ${PGBL_HORIZON_LABEL}${reinvestir ? ' · restituição creditada no ano seguinte e reinvestida em CDB 100% CDI' : ''}`;
  const seriesNames = definitions.map((definition) => definition.label);
  const seriesList =
    seriesNames.length > 1
      ? `${seriesNames.slice(0, -1).join(', ')} e ${seriesNames[seriesNames.length - 1]}`
      : (seriesNames[0] ?? '');
  const statusText =
    activeView?.source === 'keyboard' && activePoint ? tooltipStatus(activeView.year, activeRows) : '';
  const pointerAllowed = (event: PointerEvent<SVGSVGElement>) => interactive && event.pointerType !== 'touch';

  const updateFromPointer = (event: PointerEvent<SVGSVGElement>) => {
    const year = yearFromClientX(event.clientX, event.currentTarget.getBoundingClientRect(), maxYears);
    if (year !== null) setActive({ year, source: 'pointer' });
  };

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (!pointerAllowed(event)) return;
    updateFromPointer(event);
  };

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (!pointerAllowed(event)) return;
    updateFromPointer(event);
    if (event.pointerType === 'pen') {
      capturePointer(event.currentTarget, event.pointerId);
    }
  };

  const handlePointerUp = (event: PointerEvent<SVGSVGElement>) => {
    if (!pointerAllowed(event)) return;
    if (event.pointerType === 'pen') {
      releasePointer(event.currentTarget, event.pointerId);
    }
  };

  const handlePointerLeave = (event: PointerEvent<SVGSVGElement>) => {
    if (!pointerAllowed(event)) return;
    setActive(null);
  };

  const handlePointerCancel = (event: PointerEvent<SVGSVGElement>) => {
    if (!pointerAllowed(event)) return;
    if (event.pointerType === 'pen') {
      releasePointer(event.currentTarget, event.pointerId);
    }
    setActive(null);
  };

  const handleFocus = () => {
    if (!interactive) return;
    if (active === null) setActive({ year: maxYears, source: 'keyboard' });
  };

  const handleBlur = () => {
    if (!interactive) return;
    if (active?.source === 'keyboard') setActive(null);
  };

  const handleKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    if (!interactive || event.altKey || event.ctrlKey || event.metaKey) return;
    const current = active?.year ?? maxYears;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setActive({ year: Math.max(0, current - 1), source: 'keyboard' });
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setActive({ year: Math.min(maxYears, current + 1), source: 'keyboard' });
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActive({ year: 0, source: 'keyboard' });
    } else if (event.key === 'End') {
      event.preventDefault();
      setActive({ year: maxYears, source: 'keyboard' });
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setActive(null);
    }
  };

  return (
    <div className="chart-wrap">
      <div className="chart-legend">
        {definitions.map((definition) => (
          <span key={definition.key}>
            <i className={`dot ${definition.className}`} />
            <span>{definition.label}</span>
          </span>
        ))}
        {ipcaAdjust && <span className="real-tag chip-real">R$ de hoje · IPCA {num(ipcaPct, 0)}%</span>}
      </div>
      <div className="chart-stage">
        <svg
          id="chart"
          viewBox={`0 0 ${CHART.width} ${CHART.height}`}
          role="img"
          tabIndex={interactive ? 0 : undefined}
          aria-label={`Resultado líquido de IR frente ao aporte: ${seriesList} em ${PGBL_HORIZON_LABEL}`}
          aria-describedby={interactive ? INSTRUCTIONS_ID : undefined}
          onPointerMove={interactive ? handlePointerMove : undefined}
          onPointerDown={interactive ? handlePointerDown : undefined}
          onPointerUp={interactive ? handlePointerUp : undefined}
          onPointerCancel={interactive ? handlePointerCancel : undefined}
          onPointerLeave={interactive ? handlePointerLeave : undefined}
          onFocus={interactive ? handleFocus : undefined}
          onBlur={interactive ? handleBlur : undefined}
          onKeyDown={interactive ? handleKeyDown : undefined}
        >
          <g className="grid-lines">
            {axis.ticks.map((value) => (
              <line
                key={value}
                x1={CHART.left}
                y1={py(value).toFixed(1)}
                x2={CHART.width - CHART.right}
                y2={py(value).toFixed(1)}
              />
            ))}
          </g>
          <line
            className="zero-line"
            x1={CHART.left}
            y1={zeroY.toFixed(1)}
            x2={CHART.width - CHART.right}
            y2={zeroY.toFixed(1)}
          />
          {activeView && (
            <line
              className="chart-guide"
              x1={guideX.toFixed(1)}
              y1={CHART.top}
              x2={guideX.toFixed(1)}
              y2={CHART.height - CHART.bottom}
            />
          )}
          {[...definitions].reverse().map((definition) => (
            <path
              key={definition.key}
              id={`line-${definition.key}`}
              className={`line ${definition.className}`}
              d={paths[definition.key]}
            />
          ))}
          <circle
            className={`chart-end-dot ${primary.className}`}
            r={primary.key === 'total' ? 5 : 4}
            cx={endPoint[0]}
            cy={endPoint[1]}
          />
          {activeView &&
            activePoint &&
            definitions.map((definition) => (
              <circle
                key={`active-${definition.key}`}
                className={`chart-active-dot ${definition.className}`}
                r={4.5}
                cx={px(activeView.year).toFixed(1)}
                cy={py(activePoint[definition.key]).toFixed(1)}
              />
            ))}
          <g id="chartLabels">
            {ticks.map((tick) => (
              <text
                key={`${tick.year}-${tick.anchor}`}
                className="yr"
                x={px(tick.year).toFixed(1)}
                y={CHART.height - 8}
                textAnchor={tick.anchor}
              >
                {axisYearLabel(tick.year, maxYears)}
              </text>
            ))}
            {axis.ticks.map((value) => (
              <text
                key={value}
                className="axis-value"
                x={CHART.left - 9}
                y={py(value).toFixed(1)}
                textAnchor="end"
              >
                {axisLabel(value, compactAxis)}
              </text>
            ))}
          </g>
        </svg>
        {activeView && activePoint && (
          <div className={tooltipClass} style={tooltipStyle} aria-hidden="true">
            <div className="chart-tooltip-head">
              <strong>{yearLabel(activeView.year, maxYears)}</strong>
              {ipcaAdjust && <span className="chart-tooltip-real">R$ de hoje · IPCA {num(ipcaPct, 0)}%</span>}
            </div>
            {activeRows.map((row) => (
              <div key={row.key} className={`chart-tooltip-row ${row.className}`}>
                <span className="chart-tooltip-label">
                  <i className={`tip-swatch ${row.className}`} />
                  {row.label}
                </span>
                <span
                  className={`chart-tooltip-value${row.netResult > 0.005 ? ' pos' : row.netResult < -0.005 ? ' neg' : ''}`}
                >
                  {row.netText}
                </span>
                <span className="chart-tooltip-balance">Saldo líquido {row.balanceText}</span>
              </div>
            ))}
            <div className="chart-tooltip-foot">Aporte {brl(contribution)}</div>
          </div>
        )}
      </div>
      <div className="chart-foot">
        <span className="chart-note">{chartNote}</span>
        <span className="chart-zero-note">Linha em R$ 0 = aporte recuperado</span>
      </div>
      {interactive && (
        <>
          <p id={INSTRUCTIONS_ID} className="visually-hidden">
            Use as setas esquerda e direita para percorrer os anos. Home vai para hoje, End vai para{' '}
            {PGBL_HORIZON_LABEL} e Escape limpa a seleção.
          </p>
          <p role="status" className="chart-status visually-hidden">
            {statusText}
          </p>
        </>
      )}
    </div>
  );
}
