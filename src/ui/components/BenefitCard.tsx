import { REINVEST_DESTINATION_ID } from '../../config/alternatives';
import { PGBL_HORIZON_LABEL } from '../../config/tax-2026';
import type { ComparisonResult } from '../../engine/types';
import { brl, compact, pct, signedCompact } from '../format/format';

interface BenefitCardProps {
  comparison: ComparisonResult;
  reinvestir: boolean;
  deflate: (value: number) => number;
}

export function BenefitCard({ comparison, reinvestir, deflate }: BenefitCardProps) {
  const selected = comparison.selected;
  const benefit = comparison.benefit;
  const cdb = comparison.alternatives.find((row) => row.id === REINVEST_DESTINATION_ID);
  const netCost = Math.max(0, benefit.contribution - benefit.economy);
  const gapCdb = deflate(selected.advantageVs[REINVEST_DESTINATION_ID] ?? 0);
  const resultNet = deflate(selected.totalNet) - benefit.contribution;

  return (
    <div className="card benefit-card">
      <div className="card-head">
        <div>
          <span className="kicker">Benefício fiscal</span>
          <h3>Do aporte ao resgate</h3>
        </div>
        <span className="pill-soft">líquido de IR</span>
      </div>
      <div className="benefit-grid">
        <div className="benefit-col">
          <div className="benefit-title">No ano</div>
          <div className="ledger-row">
            <span>Aporte anual</span>
            <b>{brl(benefit.contribution)}</b>
          </div>
          <div className="ledger-row positive">
            <span>
              Economia de IR (benefício fiscal)
              <small>
                {benefit.contribution <= 0.005
                  ? 'sem aporte no ano'
                  : benefit.economy > 0.005
                    ? 'aumenta a restituição ou reduz o imposto a pagar'
                    : 'sem IR a deduzir neste ano'}
              </small>
            </span>
            <b>{benefit.economy > 0.005 ? `− ${brl(benefit.economy)}` : brl(0)}</b>
          </div>
          <div className="ledger-row total">
            <span>Custo líquido do aporte</span>
            <b>{brl(netCost)}</b>
          </div>
        </div>
        <div className="benefit-col">
          <div className="benefit-title">No resgate · {PGBL_HORIZON_LABEL}</div>
          <div className="ledger-row">
            <span>Saldo bruto do PGBL</span>
            <b>{compact(deflate(selected.pgblGross))}</b>
          </div>
          <div className="ledger-row negative">
            <span>
              IR no resgate <small>{pct(selected.effectiveRedemptionRate * 100, 2)}</small>
            </span>
            <b>{selected.pgblTax > 0.5 ? `− ${compact(deflate(selected.pgblTax))}` : brl(0)}</b>
          </div>
          <div className="ledger-row">
            <span>Saldo líquido do PGBL</span>
            <b>{compact(deflate(selected.pgblNet))}</b>
          </div>
          <div className="ledger-row">
            <span>Restituição reinvestida em CDB 100% CDI</span>
            <b>{reinvestir ? `+ ${compact(deflate(selected.sideNet))}` : brl(0)}</b>
          </div>
          <div className="ledger-row">
            <span>Total PGBL + restituição</span>
            <b>{compact(deflate(selected.totalNet))}</b>
          </div>
          <div className="ledger-row">
            <span>CDB 100% CDI</span>
            <b>{cdb ? compact(deflate(cdb.totalNet)) : brl(0)}</b>
          </div>
          <div className={`ledger-row${resultNet < 0 ? ' negative' : ' positive'}`}>
            <span>Ganho líquido sobre o aporte</span>
            <b>{signedCompact(resultNet)}</b>
          </div>
          <div className="ledger-row total">
            <span>Vantagem do PGBL</span>
            <b className={gapCdb < 0 ? 'neg' : 'positive'}>{signedCompact(gapCdb)}</b>
          </div>
        </div>
      </div>
    </div>
  );
}
