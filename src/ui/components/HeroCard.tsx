import { ALTERNATIVES, REINVEST_DESTINATION_ID } from '../../config/alternatives';
import { PGBL_HOLD_YEARS, PGBL_HORIZON_LABEL, PGBL_REDEMPTION_YEARS } from '../../config/tax-2026';
import { buildSeries } from '../../engine/comparison';
import type { ComparisonResult, SimulationInput } from '../../engine/types';
import type { ChartPoint } from '../chart';
import { brl, compact, pct, signedCompact } from '../format/format';
import { FundPicker } from './FundPicker';
import { NetResultChart } from './NetResultChart';
import { YearTable } from './YearTable';

interface HeroCardProps {
  comparison: ComparisonResult;
  input: SimulationInput;
  ipcaAdjust: boolean;
  ipcaPct: number;
  reinvestir: boolean;
  deflate: (value: number) => number;
  deflateAt: (value: number, year: number) => number;
  onSelectFund: (id: string) => void;
}

export function HeroCard({
  comparison,
  input,
  ipcaAdjust,
  ipcaPct,
  reinvestir,
  deflate,
  deflateAt,
  onSelectFund,
}: HeroCardProps) {
  const selected = comparison.selected;
  const cdbId = REINVEST_DESTINATION_ID;
  const contribution = comparison.benefit.contribution;
  const gapCdb = deflate(selected.advantageVs[cdbId] ?? 0);
  const netResult = deflate(selected.totalNet) - contribution;
  const resultTone = netResult > 0.005 ? ' positive' : netResult < -0.005 ? ' neg' : '';
  const realSuffix = ipcaAdjust ? ' em R$ de hoje' : '';
  const years = PGBL_HOLD_YEARS;

  const series: ChartPoint[] = buildSeries(input, selected.fund, ALTERNATIVES, years).map((point) => {
    const displayYear = point.year === PGBL_HOLD_YEARS ? PGBL_REDEMPTION_YEARS : point.year;
    return {
      year: point.year,
      pgbl: deflateAt(point.pgbl, displayYear) - contribution,
      pgblGross: deflateAt(point.pgblGross, displayYear),
      pgblTax: deflateAt(point.pgblTax, displayYear),
      pgblTaxRate: point.pgblTaxRate,
      total: deflateAt(point.total, displayYear) - contribution,
      cdb: deflateAt(point.alternatives[cdbId] ?? contribution, displayYear) - contribution,
    };
  });

  return (
    <div className="card hero">
      <div className="hero-head">
        <div>
          <span className="kicker">Resultado líquido em {PGBL_HORIZON_LABEL} · após IR</span>
        </div>
        <div className={`hero-pill${gapCdb < 0 ? ' neg' : ''}`}>
          {signedCompact(gapCdb)} vs CDB{realSuffix}
        </div>
      </div>
      <div className={`hero-value${resultTone}`}>{signedCompact(netResult)}</div>
      <p className="hero-result-note">
        {netResult < 0 ? 'perda líquida' : 'ganho líquido'} sobre o aporte de {brl(contribution)}
      </p>
      <p className="hero-sub">
        {reinvestir ? (
          <>
            <span>
              Total líquido no resgate <b>{compact(deflate(selected.totalNet))}</b>
            </span>
            <span>
              Saldo líquido do PGBL <b>{compact(deflate(selected.pgblNet))}</b>
            </span>
            <span>
              Restituição reinvestida em CDB 100% CDI <b>{compact(deflate(selected.sideNet))}</b>
            </span>
          </>
        ) : (
          <span>
            Saldo líquido do PGBL <b>{compact(deflate(selected.pgblNet))}</b>
          </span>
        )}
        <span>
          Fundo <b>{pct(selected.rates.netYieldPct, 2)} a.a.</b> líquido
        </span>
      </p>
      <FundPicker comparison={comparison} deflate={deflate} onSelectFund={onSelectFund} />
      <NetResultChart
        series={series}
        contribution={contribution}
        reinvestir={reinvestir}
        ipcaAdjust={ipcaAdjust}
        ipcaPct={ipcaPct}
        years={years}
      />
      <YearTable
        series={series}
        reinvestir={reinvestir}
        benefitEconomy={comparison.benefit.economy}
        contribution={contribution}
        ipcaAdjust={ipcaAdjust}
        ipcaPct={ipcaPct}
      />
    </div>
  );
}
