import { signedBrl, brl, num } from '../format/format';
import type { ChartPoint } from '../chart';
import { PGBL_HORIZON_LABEL } from '../../config/tax-2026';
import { MOBILE_VIEWPORT_QUERY } from '../media';
import { useMediaQuery } from '../useMedia';
import { buildYearRows, yearTableColumns, type YearTableColumn } from '../year-table';

interface YearTableProps {
  readonly series: readonly ChartPoint[];
  readonly reinvestir: boolean;
  readonly benefitEconomy: number;
  readonly contribution: number;
  readonly ipcaAdjust: boolean;
  readonly ipcaPct: number;
}

const PGBL_KEYS = new Set(['pgblGross', 'tax', 'pgblNet']);

export function YearTable({
  series,
  reinvestir,
  benefitEconomy,
  contribution,
  ipcaAdjust,
  ipcaPct,
}: YearTableProps) {
  const compact = useMediaQuery(MOBILE_VIEWPORT_QUERY);
  const rows = buildYearRows(series, contribution);
  const hasTotal = reinvestir && benefitEconomy > 0.005;
  const columns = yearTableColumns(reinvestir, benefitEconomy > 0.005);
  const prefix = ipcaAdjust ? `R$ de hoje · IPCA ${num(ipcaPct, 0)}% · ` : '';
  const totalNote = hasTotal
    ? ' Total com restituição = PGBL líquido + restituição reinvestida em CDB 100% CDI. Vantagem vs. CDB = Total com restituição − CDB 100% CDI.'
    : ' Vantagem vs. CDB = PGBL líquido − CDB 100% CDI.';
  const reinvestNote = hasTotal
    ? ' Restituição creditada no ano seguinte e reinvestida em CDB 100% CDI fora do PGBL.'
    : '';

  const renderTable = (tableColumns: readonly YearTableColumn[], caption: string) => (
    <div className="yt-scroll">
      <table>
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Ano</th>
            {tableColumns.map((column) => (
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
              {tableColumns.map((column) => {
                if (column.key === 'tax') {
                  return (
                    <td key={column.key} className={column.className}>
                      <span className="yt-tax">
                        <span>{brl(row.pgblTax)}</span>{' '}
                        <span className="yt-tax-rate">({num(row.pgblTaxRate * 100, 0)}%)</span>
                      </span>
                    </td>
                  );
                }
                if (column.key === 'advantage') {
                  const value = row.advantage;
                  const tone = value < -0.005 ? ' neg' : value > 0.005 ? ' pos' : '';
                  return (
                    <td key={column.key} className={`${column.className}${tone}`}>
                      {signedBrl(value)}
                    </td>
                  );
                }
                if (column.key === 'pgblNet' || column.key === 'total' || column.key === 'cdb') {
                  const result =
                    column.key === 'pgblNet'
                      ? row.pgblResult
                      : column.key === 'total'
                        ? row.totalResult
                        : row.cdbResult;
                  const tone = result > 0.005 ? ' pos' : result < -0.005 ? ' neg' : '';
                  return (
                    <td key={column.key} className={column.className}>
                      <span className="yt-balance">{brl(row[column.key])}</span>{' '}
                      <span className={`yt-result${tone}`}>{signedBrl(result)}</span>
                    </td>
                  );
                }
                return (
                  <td key={column.key} className={column.className}>
                    {brl(row.pgblGross)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const pgblColumns = columns.filter((column) => PGBL_KEYS.has(column.key));
  const comparisonColumns = columns.filter((column) => !PGBL_KEYS.has(column.key));

  return (
    <section className="year-table" aria-label="Valores por ano">
      <div className="yt-head">
        <span className="yt-title">Valores por ano</span>
        <span className="yt-summary-meta">
          Hoje até {PGBL_HORIZON_LABEL} · saldos após IR e resultado vs. aporte
        </span>
      </div>
      <div className="yt-body">
        <p className="yt-note">
          {prefix}Valor principal = saldo após IR. Linha inferior = resultado líquido vs. aporte, como no
          gráfico. PGBL líquido = PGBL bruto − IR no resgate. IR no resgate = imposto que seria devido se o
          PGBL fosse resgatado no ano, calculado sobre o saldo bruto. No CDB, o IR incide apenas sobre o
          ganho.
          {totalNote}
          {reinvestNote}
        </p>
        {compact ? (
          <>
            <p className="yt-subtitle">PGBL por ano</p>
            {renderTable(pgblColumns, 'Saldos do PGBL após IR por ano')}
            <p className="yt-subtitle">Comparação por ano</p>
            {renderTable(comparisonColumns, 'Total e CDB após IR por ano')}
          </>
        ) : (
          renderTable(columns, 'Saldos após IR e comparação com CDB por ano')
        )}
      </div>
    </section>
  );
}
