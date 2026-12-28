import { signedBrl, brl, num } from '../format/format';
import type { ChartPoint } from '../chart';
import { PGBL_HORIZON_LABEL } from '../../config/tax-2026';
import { buildYearRows, yearTableColumns } from '../year-table';

interface YearTableProps {
  readonly series: readonly ChartPoint[];
  readonly reinvestir: boolean;
  readonly benefitEconomy: number;
  readonly contribution: number;
  readonly ipcaAdjust: boolean;
  readonly ipcaPct: number;
}

export function YearTable({
  series,
  reinvestir,
  benefitEconomy,
  contribution,
  ipcaAdjust,
  ipcaPct,
}: YearTableProps) {
  const rows = buildYearRows(series);
  const columns = yearTableColumns(reinvestir, benefitEconomy > 0.005);
  const prefix = ipcaAdjust ? `R$ de hoje · IPCA ${num(ipcaPct, 0)}% · ` : '';
  const reinvestNote =
    reinvestir && benefitEconomy > 0.005
      ? ' Restituição creditada no ano seguinte e reinvestida em CDB 100% CDI fora do PGBL.'
      : '';

  return (
    <section className="year-table" aria-label="Valores por ano">
      <div className="yt-head">
        <span className="yt-title">Valores por ano</span>
        <span className="yt-summary-meta">Hoje até {PGBL_HORIZON_LABEL} · resultado líquido vs. aporte</span>
      </div>
      <div className="yt-body">
        <p className="yt-note">
          {prefix}Saldo líquido após IR menos o aporte de {brl(contribution)} · R$ 0 = aporte recuperado.
          {reinvestNote}
        </p>
        <div className="yt-scroll">
          <table>
            <caption className="visually-hidden">Resultado líquido após IR frente ao aporte por ano</caption>
            <thead>
              <tr>
                <th scope="col">Ano</th>
                {columns.map((column) => (
                  <th key={column.key} scope="col" className={column.className}>
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.year}>
                  <th scope="row">{row.label}</th>
                  {columns.map((column) => {
                    const value = row[column.key];
                    const tone =
                      value < -0.005 ? ' neg' : column.key === 'advantage' && value > 0.005 ? ' pos' : '';
                    return (
                      <td key={column.key} className={`${column.className}${tone}`}>
                        {signedBrl(value)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
