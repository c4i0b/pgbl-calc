import { REINVEST_DESTINATION_ID } from '../../config/alternatives';
import { PGBL_HOLD_YEARS, PGBL_HORIZON_LABEL } from '../../config/tax-2026';
import type { ComparisonResult } from '../../engine/types';
import { brl, compact, pct } from '../format/format';

interface MetricsGridProps {
  comparison: ComparisonResult;
  ipcaAdjust: boolean;
  reinvestir: boolean;
  deflate: (value: number) => number;
}

export function MetricsGrid({ comparison, ipcaAdjust, reinvestir, deflate }: MetricsGridProps) {
  const selected = comparison.selected;
  const benefit = comparison.benefit;
  const breakEven = selected.breakEvenVs[REINVEST_DESTINATION_ID];
  const noBreak = breakEven === null || breakEven === undefined;
  const breakBeyondHorizon = !noBreak && breakEven > PGBL_HOLD_YEARS;
  const breakAtHorizon = breakEven === PGBL_HOLD_YEARS;

  return (
    <div className="metric-grid">
      <div className="card metric">
        <span className="m-label">Economia de IR (benefício fiscal)</span>
        <strong className={benefit.economy > 0.005 ? 'positive' : ''}>{brl(benefit.economy)}</strong>
        <span className="m-sub">
          {benefit.isExempt
            ? 'sem IR a deduzir neste ano'
            : benefit.contribution <= 0.005
              ? 'sem aporte no ano'
              : benefit.economy > 0.005
                ? `com aporte de ${brl(benefit.contribution)} no ano`
                : 'sem economia de IR no ano'}
        </span>
      </div>
      <div className="card metric">
        <span className="m-label">IR no resgate</span>
        <strong className={selected.pgblTax > 0.5 ? 'negative' : ''}>
          {compact(deflate(selected.pgblTax))}
        </strong>
        <span className="m-sub">
          alíquota efetiva de {pct(selected.effectiveRedemptionRate * 100, 2)} sobre o total
          {ipcaAdjust ? ' · R$ de hoje' : ''}
        </span>
      </div>
      <div className="card metric">
        <span className="m-label">Ponto de equilíbrio vs. CDB</span>
        <strong className={noBreak || breakBeyondHorizon ? 'negative' : ''}>
          {noBreak
            ? 'Acima do horizonte'
            : breakAtHorizon
              ? PGBL_HORIZON_LABEL
              : `${breakEven} ${breakEven === 1 ? 'ano' : 'anos'}`}
        </strong>
        <span className="m-sub">
          {noBreak
            ? 'não supera o CDB em até 30 anos'
            : breakBeyondHorizon
              ? `acima do horizonte de ${PGBL_HORIZON_LABEL}`
              : reinvestir
                ? 'PGBL reinvestindo restituição vs. CDB'
                : 'PGBL líquido vs. CDB'}
        </span>
      </div>
    </div>
  );
}
