import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../src/App';
import { chartRect, chartXForYear } from './fixtures';
import { cleanupMedia, installMatchMedia } from './media';

afterEach(cleanupMedia);

describe('PGBL Calc chart interaction', () => {
  it('orders the legend with the reinvested series first and the net series second', () => {
    render(<App />);
    const legend = document.querySelector('.chart-legend') as HTMLElement;
    const dots = Array.from(legend.querySelectorAll('.dot'));
    expect(dots.map((dot) => dot.className)).toEqual([
      'dot series-total',
      'dot series-pgbl',
      'dot series-cdb',
    ]);
    expect(dots.map((dot) => dot.nextElementSibling?.textContent)).toEqual([
      'PGBL reinvestindo restituição em CDB 100% CDI',
      'PGBL líquido',
      'CDB 100% CDI',
    ]);
  });

  it('shows a pointer tooltip with friendly year and values', () => {
    render(<App />);
    const chart = screen.getByRole('img', { name: /Resultado líquido de IR frente ao aporte/ });
    chart.getBoundingClientRect = () => chartRect();
    const yearFiveX = chartXForYear(5);
    fireEvent.pointerMove(chart, { clientX: yearFiveX });
    const tooltip = document.querySelector('.chart-tooltip') as HTMLElement;
    expect(tooltip).toBeInTheDocument();
    expect(tooltip).toHaveAttribute('aria-hidden', 'true');
    expect(tooltip).toHaveClass('is-start');
    expect(tooltip).toHaveStyle({ '--tip-x': `${((yearFiveX / 760) * 100).toFixed(2)}%` });
    expect(within(tooltip).getByText('5 anos')).toBeInTheDocument();
    expect(within(tooltip).getByText('PGBL reinvestindo restituição em CDB 100% CDI')).toBeInTheDocument();
    expect(within(tooltip).getByText('PGBL líquido')).toBeInTheDocument();
    expect(within(tooltip).getByText('CDB 100% CDI')).toBeInTheDocument();
    expect(within(tooltip).getAllByText(/Saldo líquido R\$/).length).toBe(3);
    expect(tooltip.querySelectorAll('.chart-tooltip-value.pos')).toHaveLength(3);
    expect(tooltip.querySelectorAll('.chart-tooltip-value.neg')).toHaveLength(0);
    expect(within(tooltip).getByText('Aporte R$ 14.400')).toBeInTheDocument();
    expect(tooltip.textContent).not.toContain('aporte recuperado');
    expect(document.querySelector('.chart-status')).toHaveTextContent('');
  });

  it('shows negative tooltip values in the loss color at year one', () => {
    render(<App />);
    const chart = screen.getByRole('img', { name: /Resultado líquido de IR frente ao aporte/ });
    chart.getBoundingClientRect = () => chartRect();
    fireEvent.pointerMove(chart, { clientX: chartXForYear(1), pointerType: 'mouse' });
    const tooltip = document.querySelector('.chart-tooltip') as HTMLElement;
    expect(within(tooltip).getByText('1 ano')).toBeInTheDocument();
    expect(tooltip.querySelectorAll('.chart-tooltip-value.neg')).toHaveLength(2);
    expect(tooltip.querySelectorAll('.chart-tooltip-value.pos')).toHaveLength(1);
    expect(within(tooltip).getByText('−R$ 4.113')).toHaveClass('neg');
    expect(within(tooltip).getByText('+R$ 1.176')).toHaveClass('pos');
  });

  it('shows the immediate redemption tax at year zero', () => {
    render(<App />);
    const chart = screen.getByRole('img', { name: /Resultado líquido de IR frente ao aporte/ });
    chart.getBoundingClientRect = () => chartRect();
    fireEvent.pointerMove(chart, { clientX: chartXForYear(0), pointerType: 'mouse' });
    const tooltip = document.querySelector('.chart-tooltip') as HTMLElement;
    expect(within(tooltip).getByText('Hoje')).toBeInTheDocument();
    expect(within(tooltip).getAllByText('−R$ 5.040')).toHaveLength(2);
    expect(within(tooltip).getAllByText('Saldo líquido R$ 9.360')).toHaveLength(2);
    expect(within(tooltip).getByText('Saldo líquido R$ 14.400')).toBeInTheDocument();
  });

  it('supports keyboard navigation and live status for the chart', () => {
    render(<App />);
    const chart = screen.getByRole('img', { name: /Resultado líquido de IR frente ao aporte/ });
    fireEvent.focus(chart);
    const status = document.querySelector('.chart-status') as HTMLElement;
    expect(status).toHaveTextContent(/Ano 10\./);
    expect(document.querySelector('.chart-tooltip')?.textContent).toContain('10+ anos');
    fireEvent.keyDown(chart, { key: 'Home' });
    expect(status).toHaveTextContent(/Ano 0\./);
    expect(document.querySelector('.chart-tooltip')?.textContent).toContain('Hoje');
    fireEvent.keyDown(chart, { key: 'ArrowRight' });
    expect(status).toHaveTextContent(/Ano 1\./);
    fireEvent.keyDown(chart, { key: 'End' });
    expect(status).toHaveTextContent(/Ano 10\./);
    fireEvent.keyDown(chart, { key: 'Escape' });
    expect(document.querySelector('.chart-tooltip')).not.toBeInTheDocument();
    expect(status).toHaveTextContent('');
  });

  it('hides the reinvested series and tooltip row when reinvesting is off', async () => {
    const user = userEvent.setup();
    render(<App />);
    const chart = screen.getByRole('img', { name: /Resultado líquido de IR frente ao aporte/ });
    chart.getBoundingClientRect = () => chartRect();
    await user.click(screen.getByRole('switch', { name: 'Reinvestir a restituição' }));
    fireEvent.pointerMove(chart, { clientX: chartXForYear(10) });
    const tooltip = document.querySelector('.chart-tooltip') as HTMLElement;
    expect(
      within(tooltip).queryByText('PGBL reinvestindo restituição em CDB 100% CDI'),
    ).not.toBeInTheDocument();
    expect(within(tooltip).getByText('PGBL líquido')).toBeInTheDocument();
    expect(within(tooltip).getByText('CDB 100% CDI')).toBeInTheDocument();
    expect(document.querySelectorAll('#chart .line')).toHaveLength(2);
    expect(document.querySelector('.chart-end-dot')).toHaveClass('series-pgbl');
    const legend = document.querySelector('.chart-legend') as HTMLElement;
    expect(Array.from(legend.querySelectorAll('.dot')).map((dot) => dot.className)).toEqual([
      'dot series-pgbl',
      'dot series-cdb',
    ]);
  });

  it('disables chart interaction on narrow viewports', () => {
    const media = installMatchMedia({ '(max-width: 640px)': true });
    render(<App />);
    expect(media.queries()).toEqual(expect.arrayContaining(['(max-width: 640px)', '(pointer: coarse)']));
    const chart = screen.getByRole('img', { name: /Resultado líquido de IR frente ao aporte/ });
    expect(chart).not.toHaveAttribute('tabindex');
    chart.getBoundingClientRect = () => chartRect();
    fireEvent.pointerMove(chart, { clientX: chartXForYear(5), pointerType: 'mouse' });
    fireEvent.pointerDown(chart, { clientX: chartXForYear(5), pointerType: 'mouse' });
    fireEvent.focus(chart);
    fireEvent.keyDown(chart, { key: 'ArrowLeft' });
    expect(document.querySelector('.chart-tooltip')).not.toBeInTheDocument();
    expect(document.querySelector('.chart-guide')).not.toBeInTheDocument();
    expect(document.querySelector('.chart-active-dot')).not.toBeInTheDocument();
    expect(document.querySelector('.chart-status')).not.toBeInTheDocument();
  });

  it('disables chart interaction on coarse pointer devices', () => {
    installMatchMedia({ '(pointer: coarse)': true });
    render(<App />);
    const chart = screen.getByRole('img', { name: /Resultado líquido de IR frente ao aporte/ });
    expect(chart).not.toHaveAttribute('tabindex');
    chart.getBoundingClientRect = () => chartRect();
    fireEvent.pointerMove(chart, { clientX: chartXForYear(5), pointerType: 'mouse' });
    fireEvent.focus(chart);
    fireEvent.keyDown(chart, { key: 'End' });
    expect(document.querySelector('.chart-tooltip')).not.toBeInTheDocument();
    expect(document.querySelector('.chart-guide')).not.toBeInTheDocument();
  });

  it('keeps desktop chart interaction and clears it when media turns mobile', () => {
    const media = installMatchMedia();
    render(<App />);
    const chart = screen.getByRole('img', { name: /Resultado líquido de IR frente ao aporte/ });
    expect(chart).toHaveAttribute('tabindex', '0');
    chart.getBoundingClientRect = () => chartRect();
    fireEvent.pointerMove(chart, { clientX: chartXForYear(5), pointerType: 'mouse' });
    expect(document.querySelector('.chart-tooltip')).toBeInTheDocument();
    expect(document.querySelector('.chart-guide')).toBeInTheDocument();
    act(() => media.update('(max-width: 640px)', true));
    expect(document.querySelector('.chart-tooltip')).not.toBeInTheDocument();
    expect(document.querySelector('.chart-guide')).not.toBeInTheDocument();
    const staticChart = screen.getByRole('img', { name: /Resultado líquido de IR frente ao aporte/ });
    expect(staticChart).not.toHaveAttribute('tabindex');
    fireEvent.pointerMove(staticChart, { clientX: chartXForYear(5), pointerType: 'mouse' });
    expect(document.querySelector('.chart-tooltip')).not.toBeInTheDocument();
  });

  it('splits the year table into readable tables on mobile', () => {
    installMatchMedia({ '(max-width: 640px)': true });
    render(<App />);
    const table = document.querySelector('.year-table') as HTMLElement;
    expect(within(table).getByText('PGBL por ano')).toBeInTheDocument();
    expect(within(table).getByText('Comparação por ano')).toBeInTheDocument();
    expect(within(table).getAllByRole('table')).toHaveLength(2);
    const pgblTable = within(table).getAllByRole('table')[0];
    expect(within(pgblTable).getAllByRole('columnheader')).toHaveLength(4);
    expect(within(pgblTable).getByRole('columnheader', { name: 'PGBL bruto' })).toBeInTheDocument();
    expect(within(pgblTable).getByRole('columnheader', { name: 'IR no resgate' })).toBeInTheDocument();
    expect(within(pgblTable).getByRole('columnheader', { name: 'PGBL líquido' })).toBeInTheDocument();
    const comparisonTable = within(table).getAllByRole('table')[1];
    expect(within(comparisonTable).getAllByRole('columnheader')).toHaveLength(4);
    expect(
      within(comparisonTable).getByRole('columnheader', { name: 'Total com restituição' }),
    ).toBeInTheDocument();
    expect(
      within(comparisonTable).getByRole('columnheader', { name: 'Vantagem vs. CDB' }),
    ).toBeInTheDocument();
  });

  it('ignores touch pointer events while keeping desktop mouse hover', () => {
    render(<App />);
    const chart = screen.getByRole('img', { name: /Resultado líquido de IR frente ao aporte/ });
    chart.getBoundingClientRect = () => chartRect();
    fireEvent.pointerMove(chart, { clientX: chartXForYear(5), pointerType: 'touch', buttons: 0 });
    fireEvent.pointerDown(chart, { clientX: chartXForYear(5), pointerType: 'touch' });
    expect(document.querySelector('.chart-tooltip')).not.toBeInTheDocument();
    expect(document.querySelector('.chart-guide')).not.toBeInTheDocument();
    fireEvent.pointerMove(chart, { clientX: chartXForYear(5), pointerType: 'mouse' });
    expect(document.querySelector('.chart-tooltip')).toBeInTheDocument();
  });
});
