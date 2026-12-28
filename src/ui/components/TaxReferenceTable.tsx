import { MONTHLY_BRACKETS_2026, TAX_SOURCES } from '../../config/tax-2026';
import { brl, num } from '../format/format';

function rateLabel(rate: number): string {
  if (rate === 0) return 'Isento (0%)';
  const percent = rate * 100;
  return `${num(percent, Number.isInteger(percent) ? 0 : 1)}%`;
}

function baseRangeLabel(index: number): string {
  const bracket = MONTHLY_BRACKETS_2026[index];
  if (index === 0) return `Até ${brl(bracket.upTo, 2)}`;
  const previous = MONTHLY_BRACKETS_2026[index - 1].upTo;
  if (!Number.isFinite(bracket.upTo)) return `Acima de ${brl(previous, 2)}`;
  return `De ${brl(previous + 0.01, 2)} até ${brl(bracket.upTo, 2)}`;
}

export function TaxReferenceTable() {
  return (
    <details className="tax-ref">
      <summary>Tabela do IRPF (mensal)</summary>
      <div className="table-wrap">
        <table className="irpf">
          <thead>
            <tr>
              <th>Base de cálculo (R$)</th>
              <th>Alíquota</th>
              <th>Parcela a deduzir (R$)</th>
            </tr>
          </thead>
          <tbody>
            {MONTHLY_BRACKETS_2026.map((bracket, index) => (
              <tr key={bracket.upTo}>
                <td>{baseRangeLabel(index)}</td>
                <td>{rateLabel(bracket.rate)}</td>
                <td>{brl(bracket.deduct, 2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="ref-note">
        Tabela mensal do IRRF (Lei 15.191/2025). A base de cálculo é a renda tributável menos INSS e deduções
        legais. O cálculo usa sempre a declaração completa, a tabela anual correspondente (12×) e o redutor.
        No resgate, o PGBL segue o regime regressivo por aporte.{' '}
        <a href={TAX_SOURCES.receitaFederal2026} target="_blank" rel="noopener noreferrer">
          Fonte: Receita Federal ↗
        </a>
      </p>
    </details>
  );
}
