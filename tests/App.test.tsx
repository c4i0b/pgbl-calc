import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../src/App';

describe('PGBL Calc app', () => {
  it('renders the default scenario', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Simule seu PGBL' })).toBeInTheDocument();
    expect(document.querySelector('.brand-sub')).toHaveTextContent(
      'Calculadora de PGBL no regime regressivo com declaração completa',
    );
    expect(screen.getAllByText('+R$ 27,4 mil').length).toBeGreaterThan(0);
    expect(document.querySelector('.hero-value')).toHaveClass('positive');
    expect(document.querySelector('.hero-value')).not.toHaveClass('neg');
    const metrics = document.querySelectorAll('.metric-grid .metric');
    expect(metrics[0]?.querySelector('strong')).toHaveClass('positive');
    expect(metrics[1]?.querySelector('strong')).toHaveClass('negative');
    expect(metrics[2]?.querySelector('strong')).not.toHaveClass('positive');
    expect(metrics[2]?.querySelector('strong')).not.toHaveClass('negative');
    expect(screen.getAllByText('R$ 41,8 mil').length).toBeGreaterThan(0);
    expect(screen.getAllByText('R$ 3.960').length).toBeGreaterThan(0);
    expect(screen.getAllByText('R$ 10.440').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/\+R\$ 8,2 mil vs CDB/).length).toBeGreaterThan(0);
    expect(screen.getAllByText('BTG Pactual Tesouro Selic Prev').length).toBeGreaterThan(0);
    expect(screen.queryByText('Taxa de administração')).not.toBeInTheDocument();
    expect(document.querySelectorAll('.metric-grid .metric')).toHaveLength(3);
    const summary = document.querySelector('.fund-picker-summary') as HTMLElement;
    expect(summary).toHaveTextContent('Fundo selecionado');
    expect(summary).toHaveTextContent('BTG Pactual Tesouro Selic Prev');
    expect(summary).toHaveTextContent('BTG Pactual Asset');
    expect(within(summary).getByText('adm 0,00%')).toBeInTheDocument();
    expect(within(summary).getByText('perf 0,00%')).toBeInTheDocument();
    expect(summary.querySelector('.cmp-radio')).not.toBeInTheDocument();
    expect(summary.querySelector('.fp-radio')).not.toBeInTheDocument();
    expect(summary).not.toHaveTextContent('opções');
    expect(summary.querySelector('.cmp-figures')).not.toBeInTheDocument();
    expect(summary).not.toHaveTextContent('R$ 41,8 mil');
    expect(within(summary).getByRole('button', { name: 'Trocar fundo' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(within(summary).getByRole('link', { name: /Ver taxas na ANBIMA/ })).toHaveAttribute(
      'href',
      expect.stringContaining('data.anbima.com.br'),
    );
    expect(screen.getByText('Aporte mantido por mais de 10 anos')).toBeInTheDocument();
    expect(screen.getByText(/Resgate projetado em 10\+ anos/)).toBeInTheDocument();
    expect(screen.queryByText('Alíquota marginal')).not.toBeInTheDocument();
    expect(screen.queryByText(/marginal/)).not.toBeInTheDocument();
    expect(screen.queryByText(/\/mês/)).not.toBeInTheDocument();
    expect(screen.getByText(/Aporte de R\$ 14\.400 − benefício fiscal de R\$ 3\.960/)).toBeInTheDocument();
    expect(screen.getAllByText('Economia de IR (benefício fiscal)').length).toBeGreaterThan(0);
    expect(document.querySelector('.metric-grid .metric')?.textContent).toContain(
      'com aporte de R$ 14.400 no ano',
    );
    expect(screen.getByText('Limite de dedução: R$ 14.400')).toBeInTheDocument();
    expect(screen.getByText(/ganho líquido sobre o aporte de R\$ 14\.400/)).toBeInTheDocument();
    expect(document.querySelector('.hero-sub')?.textContent).toContain('Total líquido no resgate');
    expect(document.querySelector('.hero-sub')?.textContent).toContain('Saldo líquido do PGBL');
    expect(document.querySelector('.hero-sub')?.textContent).toContain('Restituição reinvestida');
    expect(
      screen.getByText(/Ganho líquido após IR sobre o aporte de R\$ 14\.400 · 10\+ anos/),
    ).toBeInTheDocument();
    expect(screen.queryByText('Linha em R$ 0 = aporte recuperado')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Resultado líquido de IR frente ao aporte/ })).toBeInTheDocument();
    expect(document.querySelector('.hero-compare-note')).not.toBeInTheDocument();
    expect(document.querySelector('.hero-focus')).not.toBeInTheDocument();
    expect(screen.queryByText(/Fundo:/)).not.toBeInTheDocument();
  });

  it('opens the fund picker, selects another fund and collapses it again', async () => {
    const user = userEvent.setup();
    render(<App />);
    const summary = document.querySelector('.fund-picker-summary') as HTMLElement;
    const toggle = within(summary).getByRole('button', { name: 'Trocar fundo' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(document.querySelector('.fund-picker-panel')).not.toBeInTheDocument();
    await user.click(toggle);
    expect(within(summary).getByRole('button', { name: 'Recolher' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    const panel = document.querySelector('.fund-picker-panel') as HTMLElement;
    expect(
      within(panel).getByText('Escolha outro fundo PGBL para atualizar o resultado'),
    ).toBeInTheDocument();
    expect(within(panel).getAllByText('referência')).toHaveLength(1);
    const row = within(panel).getByText('Trend Pós-Fixado XP Seg Prev').closest('.cmp-row') as HTMLElement;
    expect(row).toHaveAttribute('aria-pressed', 'false');
    await user.click(row);
    expect(within(summary).getByRole('button', { name: 'Trocar fundo' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(document.querySelector('.fund-picker-panel')).not.toBeInTheDocument();
    expect(summary).toHaveTextContent('Trend Pós-Fixado XP Seg Prev');
    expect(within(summary).getByText('adm 0,28%')).toBeInTheDocument();
    expect(within(summary).getByText('perf 0,00%')).toBeInTheDocument();
    expect(summary).not.toHaveTextContent('opções');
    expect(summary.querySelector('.cmp-figures')).not.toBeInTheDocument();
    expect(screen.queryByText(/Fundo:/)).not.toBeInTheDocument();
  });

  it('closes the fund picker with Escape', async () => {
    const user = userEvent.setup();
    render(<App />);
    const summary = document.querySelector('.fund-picker-summary') as HTMLElement;
    const toggle = within(summary).getByRole('button', { name: 'Trocar fundo' });
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(toggle, { key: 'Escape' });
    expect(within(summary).getByRole('button', { name: 'Trocar fundo' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(document.querySelector('.fund-picker-panel')).not.toBeInTheDocument();
  });

  it('shows clear copy for exempt income without monthly amounts', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Renda tributável anual'), { target: { value: '36000' } });
    expect(screen.queryByText(/\/mês/)).not.toBeInTheDocument();
    expect(screen.getAllByText('sem IR a deduzir neste ano').length).toBeGreaterThan(0);
    expect(screen.getByText(/Aporte de R\$ 4\.320 · sem economia de IR no ano/)).toBeInTheDocument();
    expect(document.querySelector('.hero-compare-note')?.textContent).toMatch(
      /O PGBL não compensa neste cenário: não há IR a deduzir e o CDB 100% CDI supera o PGBL em R\$ 92,7 no resgate em 10\+ anos/,
    );
    const metrics = document.querySelectorAll('.metric-grid .metric');
    expect(metrics[2]?.querySelector('strong')).toHaveTextContent('12 anos');
    expect(metrics[2]?.querySelector('strong')).toHaveClass('negative');
    expect(metrics[2]?.textContent).toContain('acima do horizonte de 10+ anos');
    expect(document.querySelector('.benefit-card')?.textContent).toContain('sem IR a deduzir neste ano');
    expect(document.querySelector('.callout')?.textContent).toContain(
      'O PGBL não compensa com BTG Pactual Tesouro Selic Prev',
    );
    expect(document.querySelector('.callout')?.textContent).toContain(
      'o resgate tributa o saldo total e o CDB tributa só o ganho',
    );
    expect(document.querySelector('.callout')?.textContent).not.toContain('IR devido');
    expect(document.querySelector('.callout')?.textContent).not.toContain('Neste cenário');
  });

  it('enables inflation controls only after the toggle is on', async () => {
    const user = userEvent.setup();
    render(<App />);
    const toggle = screen.getByRole('switch', { name: 'Considerar inflação esperada' });
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    const preset = screen.getByRole('button', { name: 'Esperada (4%)' });
    const slider = screen.getByLabelText('Inflação esperada (IPCA)');
    expect(preset).toBeDisabled();
    expect(slider).toBeDisabled();
    expect(document.querySelector('#ipcaOut')).toHaveTextContent('4,00% a.a.');
    expect(screen.getAllByText('+R$ 27,4 mil').length).toBeGreaterThan(0);

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(preset).toBeEnabled();
    expect(slider).toBeEnabled();
    expect(preset).toHaveClass('active');

    fireEvent.change(slider, { target: { value: '10' } });
    expect(document.querySelector('#ipcaOut')).toHaveTextContent('10,00% a.a.');
    expect(preset).not.toHaveClass('active');
    expect(screen.queryAllByText('+R$ 27,4 mil')).toHaveLength(0);
    expect(document.querySelector('.chart-note')?.textContent).toContain('IPCA 10%');

    await user.click(preset);
    expect(document.querySelector('#ipcaOut')).toHaveTextContent('4,00% a.a.');
    expect(preset).toHaveClass('active');
    await user.click(toggle);
    expect(preset).toBeDisabled();
    expect(slider).toBeDisabled();
    expect(screen.getAllByText('+R$ 27,4 mil').length).toBeGreaterThan(0);
  });

  it('toggles custom contribution and respects the deduction cap', async () => {
    const user = userEvent.setup();
    render(<App />);
    const toggle = screen.getByRole('switch', { name: 'Aporte para benefício máximo' });
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByLabelText('Aporte anual')).toBeInTheDocument();
    expect(screen.getByText('100% do teto')).toBeInTheDocument();
  });

  it('toggles the custom fund form', async () => {
    const user = userEvent.setup();
    render(<App />);
    const toggle = screen.getByRole('switch', { name: 'Adicionar fundo personalizado' });
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    const nameInput = screen.getByLabelText('Nome do fundo');
    await user.type(nameInput, 'Meu fundo');
    expect(screen.getAllByText('Meu fundo').length).toBeGreaterThan(0);
    expect(screen.getAllByText('personalizado').length).toBeGreaterThan(0);
    expect(document.querySelector('.fund-picker-summary')).toHaveTextContent('Meu fundo');
    expect(screen.getByRole('button', { name: 'Trocar fundo' })).toBeInTheDocument();
  });

  it('keeps only the Focus preset and allows a custom Selic', async () => {
    const user = userEvent.setup();
    render(<App />);
    const focus = screen.getByRole('button', { name: 'Focus (10%)' });
    expect(focus).toHaveClass('active');
    expect(screen.queryByRole('button', { name: /Hoje/ })).not.toBeInTheDocument();
    const slider = screen.getByLabelText('Selic meta');
    fireEvent.change(slider, { target: { value: '13.75' } });
    expect(screen.getByText('Personalizado', { selector: '.hint' })).toBeInTheDocument();
    expect(screen.queryAllByText('+R$ 27,4 mil')).toHaveLength(0);
    await user.click(focus);
    expect(screen.getByText('Focus (longo prazo)', { selector: '.hint' })).toBeInTheDocument();
    expect(screen.getAllByText('+R$ 27,4 mil').length).toBeGreaterThan(0);
  });

  it('shows the IRPF table with the 2026 brackets', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByText('Tabela do IRPF (mensal)'));
    expect(screen.getAllByText('27,5%').length).toBeGreaterThan(0);
    expect(screen.getByText('R$ 908,73')).toBeInTheDocument();
    expect(document.querySelector('.ref-note')).toHaveTextContent('declaração completa');
    expect(screen.getByRole('link', { name: /Fonte: Receita Federal/ })).toBeInTheDocument();
  });

  it('shows the year table directly with per-year values', () => {
    render(<App />);
    const table = document.querySelector('.year-table') as HTMLElement;
    expect(table).toBeInTheDocument();
    expect(within(table).getByText('Valores por ano')).toBeInTheDocument();
    expect(within(table).getAllByRole('row')).toHaveLength(12);
    expect(within(table).getByRole('columnheader', { name: 'PGBL bruto' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'IR no resgate' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'PGBL líquido' })).toBeInTheDocument();
    expect(within(table).getByRole('columnheader', { name: 'Total com restituição' })).toBeInTheDocument();
    const notes = table.querySelector('.yt-notes') as HTMLElement;
    const firstTable = table.querySelector('table') as HTMLElement;
    expect(firstTable.compareDocumentPosition(notes) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const today = within(table).getByRole('rowheader', { name: 'Hoje' }).closest('tr') as HTMLElement;
    expect(
      within(today)
        .getAllByRole('cell')
        .map((cell) => cell.textContent),
    ).toEqual([
      'R$ 14.400',
      'R$ 5.040 (35%)',
      'R$ 9.360 −R$ 5.040',
      'R$ 9.360 −R$ 5.040',
      'R$ 14.400 R$ 0',
      '−R$ 5.040',
    ]);
    const firstYear = within(table).getByRole('rowheader', { name: '1 ano' }).closest('tr') as HTMLElement;
    expect(
      within(firstYear)
        .getAllByRole('cell')
        .map((cell) => cell.textContent),
    ).toEqual([
      'R$ 15.826',
      'R$ 5.539 (35%)',
      'R$ 10.287 −R$ 4.113',
      'R$ 14.247 −R$ 153',
      'R$ 15.576 +R$ 1.176',
      '−R$ 1.329',
    ]);
    const yearFour = within(table).getByRole('rowheader', { name: '4 anos' }).closest('tr') as HTMLElement;
    expect(
      within(yearFour)
        .getAllByRole('cell')
        .map((cell) => cell.textContent),
    ).toEqual([
      'R$ 21.006',
      'R$ 6.302 (30%)',
      'R$ 14.704 +R$ 305',
      'R$ 19.766 +R$ 5.366',
      'R$ 20.016 +R$ 5.616',
      '−R$ 250',
    ]);
    const lastYear = within(table).getByRole('rowheader', { name: '10+ anos' }).closest('tr') as HTMLElement;
    expect(
      within(lastYear)
        .getAllByRole('cell')
        .map((cell) => cell.textContent),
    ).toEqual([
      'R$ 37.021',
      'R$ 3.702 (10%)',
      'R$ 33.319 +R$ 18.919',
      'R$ 41.787 +R$ 27.387',
      'R$ 33.628 +R$ 19.228',
      '+R$ 8.159',
    ]);
  });

  it('hides the reinvested column in the year table when reinvesting is off', async () => {
    const user = userEvent.setup();
    render(<App />);
    const table = document.querySelector('.year-table') as HTMLElement;
    await user.click(screen.getByRole('switch', { name: 'Reinvestir a restituição' }));
    expect(document.querySelector('.hero-compare-note')?.textContent).toMatch(
      /O PGBL não compensa neste cenário: mesmo com economia de IR de R\$ 3\.960/,
    );
    expect(document.querySelector('.benefit-card')?.textContent).not.toContain('\u2014');
    expect(document.querySelector('.year-table')?.textContent).not.toContain('\u2014');
    expect(
      within(table).queryByRole('columnheader', {
        name: 'Total com restituição',
      }),
    ).not.toBeInTheDocument();
    const firstYear = within(table).getByRole('rowheader', { name: '1 ano' }).closest('tr') as HTMLElement;
    expect(within(firstYear).getAllByRole('cell')).toHaveLength(5);
    expect(
      within(firstYear)
        .getAllByRole('cell')
        .map((cell) => cell.textContent),
    ).toEqual(['R$ 15.826', 'R$ 5.539 (35%)', 'R$ 10.287 −R$ 4.113', 'R$ 15.576 +R$ 1.176', '−R$ 5.289']);
  });

  it('shows the CDB baseline and the ANBIMA fee links in the expanded picker', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getAllByText('CDB 100% CDI').length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /Ver taxas na ANBIMA/ })).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Trocar fundo' }));
    const panel = document.querySelector('.fund-picker-panel') as HTMLElement;
    const links = within(panel).getAllByRole('link', { name: /Ver taxas na ANBIMA/ });
    expect(links).toHaveLength(5);
    expect(links[0]).toHaveAttribute('href', expect.stringContaining('data.anbima.com.br'));
  });
});
