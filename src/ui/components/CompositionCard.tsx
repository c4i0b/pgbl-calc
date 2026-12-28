import { REINVEST_DESTINATION_ID } from '../../config/alternatives';
import { PGBL_HORIZON_LABEL } from '../../config/tax-2026';
import type { ComparisonResult } from '../../engine/types';
import { compact, pct } from '../format/format';

interface CompositionCardProps {
  comparison: ComparisonResult;
  reinvestir: boolean;
  ipcaAdjust: boolean;
  deflate: (value: number) => number;
}

export function CompositionCard({ comparison, reinvestir, ipcaAdjust, deflate }: CompositionCardProps) {
  const selected = comparison.selected;
  const contribution = selected.composition.contribution;
  const reinvestedBenefit = reinvestir ? selected.composition.reinvestedBenefit : 0;
  const returns = selected.composition.returns;
  const total = Math.max(1, contribution + reinvestedBenefit + Math.max(0, returns));
  const width = (value: number) => `${((Math.max(0, value) / total) * 100).toFixed(1)}%`;

  const gapCdb = deflate(selected.advantageVs[REINVEST_DESTINATION_ID] ?? 0);
  const realSuffix = ipcaAdjust ? ' em R$ de hoje' : '';
  const bestFundDiff =
    comparison.bestFund.id !== selected.id ? deflate(comparison.bestFund.totalNet - selected.totalNet) : 0;
  const cdbLeads = comparison.bestOverall.kind === 'alternative' && gapCdb < 0;

  return (
    <div className="card side-card compose-card">
      <div className="card-head">
        <div>
          <span className="kicker">Composição</span>
          <h3>{selected.name}</h3>
        </div>
        <span className="pill-soft">bruto antes do IR</span>
      </div>
      <div className="compose-grid">
        <div>
          <div className="stack">
            <i className="s1" style={{ width: width(contribution) }} />
            <i className="s2" style={{ width: width(reinvestedBenefit) }} />
            <i className="s3" style={{ width: width(returns) }} />
          </div>
          <ul className="legend-list">
            <li>
              <i className="sq s1" />
              <span>Aporte</span>
              <b>{compact(deflate(contribution))}</b>
            </li>
            <li>
              <i className="sq s2" />
              <span>Restituição em CDB 100% CDI</span>
              <b>{compact(deflate(reinvestedBenefit))}</b>
            </li>
            <li>
              <i className="sq s3" />
              <span>Rendimento</span>
              <b>{compact(deflate(returns))}</b>
            </li>
          </ul>
        </div>
        <div className={`callout${gapCdb < 0 ? ' neg' : ''}`}>
          {comparison.benefit.isExempt && 'Renda isenta de IR: não há economia tributária no ano. '}
          {!comparison.benefit.isExempt &&
            comparison.benefit.economy < 0.005 &&
            'Aporte sem economia de IR no ano. '}
          {gapCdb >= 0 ? (
            <>
              Com {selected.name} ({pct(selected.rates.adminFeePct, 2)} a.a.), o total do PGBL
              {reinvestir ? ' com a restituição reinvestida em CDB 100% CDI' : ''} supera o CDB em{' '}
              <b>{compact(gapCdb)}</b> em {PGBL_HORIZON_LABEL}
              {realSuffix}.
            </>
          ) : (
            <>
              Com {selected.name} ({pct(selected.rates.adminFeePct, 2)} a.a.), o total do PGBL
              {reinvestir ? ' com a restituição reinvestida em CDB 100% CDI' : ''} fica{' '}
              <b>{compact(Math.abs(gapCdb))}</b> abaixo do CDB em {PGBL_HORIZON_LABEL}
              {realSuffix}.
            </>
          )}
          {cdbLeads && ' Neste cenário, o CDB apresenta o maior valor líquido.'}
          {!cdbLeads && bestFundDiff > 100 && (
            <>
              {' '}
              O fundo {comparison.bestFund.name} adiciona <b>{compact(bestFundDiff)}</b>.
            </>
          )}
        </div>
      </div>
    </div>
  );
}
