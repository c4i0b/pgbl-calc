import { INFLATION_PRESETS, MARKET_CONFIG } from '../../config/market';
import { num } from '../format/format';
import { rangeStyle } from '../range';

interface InflationControlsProps {
  readonly enabled: boolean;
  readonly onEnabledChange: (value: boolean) => void;
  readonly ipcaPct: number;
  readonly onIpcaPctChange: (value: number) => void;
}

export function InflationControls({
  enabled,
  onEnabledChange,
  ipcaPct,
  onIpcaPctChange,
}: InflationControlsProps) {
  return (
    <>
      <div
        className="toggle-row"
        style={{ paddingTop: 12, borderTop: '1px solid var(--line)', marginBottom: 0 }}
      >
        <div>
          <div className="toggle-title">Considerar inflação esperada</div>
          <div className="toggle-sub">Ajustar valores para R$ de hoje</div>
        </div>
        <button
          className={`switch${enabled ? ' on' : ''}`}
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label="Considerar inflação esperada"
          onClick={() => onEnabledChange(!enabled)}
        >
          <span />
        </button>
      </div>
      <div className={`inflation-controls${enabled ? '' : ' is-disabled'}`}>
        <div className="preset-row" role="group" aria-label="Inflação esperada">
          {INFLATION_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              disabled={!enabled}
              className={Math.abs(ipcaPct - preset.value) < 0.001 ? 'active' : ''}
              onClick={() => onIpcaPctChange(preset.value)}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <div className="field">
          <div className="field-top">
            <label htmlFor="ipca">Inflação esperada (IPCA)</label>
            <output id="ipcaOut">{num(ipcaPct, 2)}% a.a.</output>
          </div>
          <input
            id="ipca"
            type="range"
            min={MARKET_CONFIG.ipcaMinPct}
            max={MARKET_CONFIG.ipcaMaxPct}
            step={MARKET_CONFIG.ipcaStepPct}
            value={ipcaPct}
            disabled={!enabled}
            onChange={(event) => onIpcaPctChange(Number(event.target.value))}
            aria-label="Inflação esperada (IPCA)"
            style={rangeStyle(ipcaPct, MARKET_CONFIG.ipcaMinPct, MARKET_CONFIG.ipcaMaxPct)}
          />
          <div className="under">
            <span>{num(MARKET_CONFIG.ipcaMinPct, 0)}%</span>
            <span>Valores em R$ de hoje</span>
            <span>{num(MARKET_CONFIG.ipcaMaxPct, 0)}%</span>
          </div>
        </div>
      </div>
    </>
  );
}
