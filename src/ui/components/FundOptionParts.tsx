import { REINVEST_DESTINATION_ID } from '../../config/alternatives';
import type { ComparisonRow } from '../../engine/types';
import { compact, num, pct, signedCompact } from '../format/format';

export function FundInfo({ row }: { readonly row: ComparisonRow }) {
  const isFund = row.kind === 'fund';
  const isCustom = isFund && row.isCustom;
  return (
    <div className="cmp-info">
      <div className="cmp-name">
        {row.name}
        {isCustom && <span className="badge badge-custom">personalizado</span>}
      </div>
      <div className="cmp-meta">{isFund ? row.manager : row.config.description}</div>
      <div className="cmp-fees">
        {isFund ? (
          <>
            <span className="fee-chip">adm {pct(row.rates.adminFeePct, 2)}</span>
            <span className="fee-chip">perf {pct(row.rates.performanceFeeRatePct, 2)}</span>
            {row.rates.loadPct > 0 && <span className="fee-chip">carreg. {num(row.rates.loadPct, 2)}%</span>}
            {row.rates.performanceFeePct > 0.001 && (
              <span className="fee-chip fee-soft">perf. efetiva {pct(row.rates.performanceFeePct, 2)}</span>
            )}
          </>
        ) : (
          <span className="fee-chip">{row.config.taxLabel}</span>
        )}
      </div>
    </div>
  );
}

export function FundFeesLink({ row }: { readonly row: ComparisonRow }) {
  if (row.kind !== 'fund' || !row.fund.feesUrl) return null;
  return (
    <div className="cmp-row-links">
      <a className="cmp-fee-link" href={row.fund.feesUrl} target="_blank" rel="noopener noreferrer">
        {row.fund.feesLabel ?? 'Ver taxas'} ↗
      </a>
    </div>
  );
}

interface FundFiguresProps {
  readonly row: ComparisonRow;
  readonly maxNet: number;
  readonly deflate: (value: number) => number;
}

export function FundFigures({ row, maxNet, deflate }: FundFiguresProps) {
  const isFund = row.kind === 'fund';
  const value = compact(deflate(row.totalNet));
  let deltaText: string;
  let deltaValue: number;
  if (isFund) {
    deltaValue = deflate(row.advantageVs[REINVEST_DESTINATION_ID] ?? 0);
    deltaText = `${signedCompact(deltaValue)} vs CDB`;
  } else if (row.id === REINVEST_DESTINATION_ID) {
    deltaValue = 0;
    deltaText = 'referência';
  } else {
    deltaValue = 0;
    deltaText = '';
  }
  const deltaNegative = isFund && deltaValue < 0;
  const barWidth = `${((row.totalNet / maxNet) * 100).toFixed(1)}%`;

  return (
    <div className="cmp-figures">
      <div className="cmp-value">{value}</div>
      <div className={`cmp-delta${deltaNegative ? ' neg' : ''}`}>{deltaText}</div>
      <div className="cmp-bar">
        <i style={{ width: barWidth }} />
      </div>
    </div>
  );
}
