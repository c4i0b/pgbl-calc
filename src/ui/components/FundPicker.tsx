import { useState } from 'react';
import type { MouseEvent } from 'react';
import type { KeyboardEvent } from 'react';
import { PGBL_HORIZON_LABEL } from '../../config/tax-2026';
import type { ComparisonResult, FundSimulation } from '../../engine/types';
import { FundFigures, FundFeesLink, FundInfo } from './FundOptionParts';

interface FundPickerProps {
  comparison: ComparisonResult;
  deflate: (value: number) => number;
  onSelectFund: (id: string) => void;
}

export function FundPicker({ comparison, deflate, onSelectFund }: FundPickerProps) {
  const [open, setOpen] = useState(false);
  const selected = comparison.selected;
  const maxNet = Math.max(...comparison.rows.map((row) => row.totalNet), 1);
  const selectedRow =
    comparison.rows.find((row): row is FundSimulation => row.kind === 'fund' && row.id === selected.id) ??
    comparison.funds[0];
  const summaryClick = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('a, button')) return;
    setOpen((current) => !current);
  };

  const select = (id: string) => {
    onSelectFund(id);
    setOpen(false);
  };

  return (
    <div
      className="fund-picker"
      data-open={open}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false);
      }}
    >
      <div className="fund-picker-summary" onClick={summaryClick}>
        <div className="fp-summary-head">
          <span className="fp-kicker">Fundo selecionado</span>
          <button
            type="button"
            className="fp-action"
            aria-expanded={open}
            aria-controls="fund-picker-list"
            onClick={() => setOpen((current) => !current)}
          >
            {open ? 'Recolher' : 'Trocar fundo'}
            <span aria-hidden="true">{open ? '▴' : '▾'}</span>
          </button>
        </div>
        <div className="cmp-main">
          <FundInfo row={selectedRow} />
        </div>
        <FundFeesLink row={selectedRow} />
      </div>

      {open && (
        <div id="fund-picker-list" className="fund-picker-panel">
          <div className="fund-picker-head">
            <span className="kicker">Comparação</span>
            <span className="fund-picker-hint">Escolha outro fundo PGBL para atualizar o resultado</span>
          </div>
          <div className="cmp-head">
            <span>Fundo</span>
            <span>Valor líquido em {PGBL_HORIZON_LABEL}</span>
          </div>
          <div className="cmp-list">
            {comparison.rows.map((row) => {
              const isFund = row.kind === 'fund';
              const isFocus = isFund && row.id === selected.id;
              const isCustom = isFund && row.isCustom;
              const classes = `${isFund ? 'is-fund' : 'is-alt'}${isCustom ? ' is-custom' : ''}${isFocus ? ' is-focus' : ''}`;
              const handleRowKey = (event: KeyboardEvent<HTMLDivElement>) => {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                event.preventDefault();
                select(row.id);
              };

              return (
                <div className={`cmp-item ${classes}`} key={row.id}>
                  <div
                    className={`cmp-row ${classes}`}
                    {...(isFund
                      ? {
                          role: 'button',
                          tabIndex: 0,
                          'aria-pressed': isFocus,
                          onClick: () => select(row.id),
                          onKeyDown: handleRowKey,
                        }
                      : {})}
                  >
                    <div className="cmp-main">
                      <span className="cmp-radio" aria-hidden="true" />
                      <FundInfo row={row} />
                    </div>
                    <FundFigures row={row} maxNet={maxNet} deflate={deflate} />
                  </div>
                  <FundFeesLink row={row} />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
