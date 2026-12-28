import { APORTE_CUSTOM_CONFIG, MARKET_CONFIG, SELIC_PRESETS, SIMULATION_DEFAULTS } from '../../config/market';
import { PGBL_HORIZON_LABEL } from '../../config/tax-2026';
import type { CustomFundInput, TaxBenefit } from '../../engine/types';
import { brl, compact, num, pct } from '../format/format';
import { InflationControls } from './InflationControls';
import { rangeStyle } from '../range';
import { TaxReferenceTable } from './TaxReferenceTable';

interface ControlPanelProps {
  rendaAnual: number;
  onRendaChange: (value: number) => void;
  benefit: TaxBenefit;
  aporteMaximo: boolean;
  onAporteMaximoChange: (value: boolean) => void;
  aporteCustom: number;
  onAporteCustomChange: (value: number) => void;
  maxAporteCustom: number;
  selicPct: number;
  onSelicChange: (value: number) => void;
  reinvestir: boolean;
  onReinvestirChange: (value: boolean) => void;
  ipcaAdjust: boolean;
  onIpcaAdjustChange: (value: boolean) => void;
  ipcaPct: number;
  onIpcaPctChange: (value: number) => void;
  customOn: boolean;
  onCustomOnChange: (value: boolean) => void;
  customFund: CustomFundInput;
  onCustomFundChange: (next: CustomFundInput) => void;
}

function selicModeLabel(selicPct: number): string {
  if (Math.abs(selicPct - MARKET_CONFIG.defaultSelicPct) < 0.001) return 'Focus (longo prazo)';
  return 'Personalizado';
}

function costaTooltip(benefit: TaxBenefit): string {
  if (benefit.contribution <= 0) return 'Sem aporte, sem custo líquido';
  return `Custo líquido = aporte − economia de IR; equivale a ${pct(
    benefit.effectiveRateOnContribution * 100,
    1,
  )} de retorno fiscal sobre o aporte`;
}

export function ControlPanel({
  rendaAnual,
  onRendaChange,
  benefit,
  aporteMaximo,
  onAporteMaximoChange,
  aporteCustom,
  onAporteCustomChange,
  maxAporteCustom,
  selicPct,
  onSelicChange,
  reinvestir,
  onReinvestirChange,
  ipcaAdjust,
  onIpcaAdjustChange,
  ipcaPct,
  onIpcaPctChange,
  customOn,
  onCustomOnChange,
  customFund,
  onCustomFundChange,
}: ControlPanelProps) {
  const limit = benefit.limit;
  const contribution = benefit.contribution;
  const netCost = Math.max(0, contribution - benefit.economy);
  const usedPercent = limit > 0 ? (contribution / limit) * 100 : 0;
  const aboveLimit = benefit.amountAboveLimit > 0.5;
  const sliderMax = Math.max(1000, maxAporteCustom);
  const sliderValue = Math.max(0, Math.min(sliderMax, aporteCustom));

  const updateCustom = <K extends keyof CustomFundInput>(field: K, value: CustomFundInput[K]) => {
    onCustomFundChange({ ...customFund, [field]: value });
  };

  return (
    <aside className="panel controls" aria-label="Premissas">
      <div className="panel-head">
        <span className="kicker">Calculadora</span>
        <h1>Simule seu PGBL</h1>
      </div>

      <section className="group">
        <div className="group-head">
          <span className="idx">01</span>
          <h2>Renda</h2>
        </div>
        <div className="field">
          <div className="field-top">
            <label htmlFor="renda">Renda tributável anual</label>
            <output id="rendaOut">{compact(rendaAnual)}</output>
          </div>
          <input
            id="renda"
            type="range"
            min={SIMULATION_DEFAULTS.rendaMin}
            max={SIMULATION_DEFAULTS.rendaMax}
            step={SIMULATION_DEFAULTS.rendaStep}
            value={rendaAnual}
            onChange={(event) => onRendaChange(Number(event.target.value))}
            aria-label="Renda tributável anual"
            style={rangeStyle(rendaAnual, SIMULATION_DEFAULTS.rendaMin, SIMULATION_DEFAULTS.rendaMax)}
          />
          <div className="under">
            <span>Exclui 13º e PLR</span>
            <span>Limite de dedução: {brl(limit)}</span>
          </div>
        </div>

        <div className="tax-strip" aria-live="polite">
          <div className="tax-cell" title={costaTooltip(benefit)}>
            <span>Custo líquido do aporte</span>
            <b>{brl(netCost)}</b>
            <small>
              {contribution <= 0
                ? 'Sem aporte no ano'
                : benefit.economy > 0.005
                  ? `Aporte de ${brl(contribution)} − benefício fiscal de ${brl(benefit.economy)}`
                  : `Aporte de ${brl(contribution)} · sem economia de IR no ano`}
            </small>
          </div>
        </div>

        <TaxReferenceTable />

        <div
          className="toggle-row"
          style={{ marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid var(--line)' }}
        >
          <div>
            <div className="toggle-title">Aporte para benefício máximo</div>
            <div className="toggle-sub">{aporteMaximo ? 'Automático em 12% da renda' : 'Personalizado'}</div>
          </div>
          <button
            className={`switch${aporteMaximo ? ' on' : ''}`}
            type="button"
            role="switch"
            aria-checked={aporteMaximo}
            aria-label="Aporte para benefício máximo"
            onClick={() => onAporteMaximoChange(!aporteMaximo)}
          >
            <span />
          </button>
        </div>

        {aporteMaximo ? (
          <div className="aporte-box" id="aporteAutoBox">
            <div className="aporte-ico" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="5" y="11" width="14" height="9" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
            </div>
            <div className="aporte-text">
              <div className="aporte-label">Aporte anual · 12% da renda</div>
              <div className="aporte-value">
                <span>{brl(contribution)}</span> <small>/ano</small>
              </div>
            </div>
          </div>
        ) : (
          <div className="field" id="aporteCustomField">
            <div className="field-top">
              <label htmlFor="aporte">Aporte anual</label>
              <output id="aporteOut">{brl(contribution)}</output>
            </div>
            <input
              id="aporte"
              type="range"
              min={0}
              max={sliderMax}
              step={APORTE_CUSTOM_CONFIG.step}
              value={sliderValue}
              onChange={(event) => onAporteCustomChange(Number(event.target.value))}
              aria-label="Aporte anual"
              style={rangeStyle(sliderValue, 0, sliderMax)}
            />
            <div className="under">
              <span>R$ 0</span>
              <span className={aboveLimit ? 'warn' : 'accent'}>
                {aboveLimit
                  ? `${pct(usedPercent, 0)} do teto · excedente não deduz`
                  : `${pct(usedPercent, 0)} do teto`}
              </span>
              <span>{brl(sliderMax)}</span>
            </div>
          </div>
        )}

        <div className="tenure-box">
          <div className="tenure-text">
            <b>Aporte mantido por mais de 10 anos</b>
            <span>Resgate projetado em {PGBL_HORIZON_LABEL} · IR de 10% sobre o total</span>
          </div>
        </div>
      </section>

      <section className="group">
        <div className="group-head">
          <span className="idx">02</span>
          <h2>Juros</h2>
          <span className="hint">{selicModeLabel(selicPct)}</span>
        </div>
        <div className="preset-row" role="group" aria-label="Selic">
          {SELIC_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={Math.abs(selicPct - preset.value) < 0.001 ? 'active' : ''}
              onClick={() => onSelicChange(preset.value)}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <div className="field">
          <div className="field-top">
            <label htmlFor="selic">Selic meta</label>
            <output id="selicOut">{num(selicPct, 2)}% a.a.</output>
          </div>
          <input
            id="selic"
            type="range"
            min={MARKET_CONFIG.selicMinPct}
            max={MARKET_CONFIG.selicMaxPct}
            step={MARKET_CONFIG.selicStepPct}
            value={selicPct}
            onChange={(event) => onSelicChange(Number(event.target.value))}
            aria-label="Selic meta"
            style={rangeStyle(selicPct, MARKET_CONFIG.selicMinPct, MARKET_CONFIG.selicMaxPct)}
          />
          <div className="under">
            <span>6%</span>
            <span>CDI = Selic − 0,10 p.p.</span>
            <span>20%</span>
          </div>
        </div>
      </section>

      <section className="group">
        <div className="group-head">
          <span className="idx">03</span>
          <h2>Resgate</h2>
        </div>
        <div className="toggle-row">
          <div>
            <div className="toggle-title">Reinvestir a restituição</div>
            <div className="toggle-sub">Aplicar em CDB 100% CDI, fora do PGBL</div>
          </div>
          <button
            className={`switch${reinvestir ? ' on' : ''}`}
            type="button"
            role="switch"
            aria-checked={reinvestir}
            aria-label="Reinvestir a restituição"
            onClick={() => onReinvestirChange(!reinvestir)}
          >
            <span />
          </button>
        </div>
        <InflationControls
          enabled={ipcaAdjust}
          onEnabledChange={onIpcaAdjustChange}
          ipcaPct={ipcaPct}
          onIpcaPctChange={onIpcaPctChange}
        />
      </section>

      <section className="group">
        <div className="group-head">
          <span className="idx">04</span>
          <h2>Outro fundo</h2>
          <span className="hint">opcional</span>
        </div>
        <div className="custom-box">
          <div className="toggle-row" style={{ marginBottom: 0 }}>
            <div>
              <div className="toggle-title">Adicionar fundo personalizado</div>
              <div className="toggle-sub">Simule outro fundo PGBL com suas próprias taxas</div>
            </div>
            <button
              className={`switch${customOn ? ' on' : ''}`}
              type="button"
              role="switch"
              aria-checked={customOn}
              aria-label="Adicionar fundo personalizado"
              onClick={() => onCustomOnChange(!customOn)}
            >
              <span />
            </button>
          </div>

          {customOn && (
            <div className="custom-fields">
              <div className="cf-field full">
                <label htmlFor="customName">Nome do fundo</label>
                <input
                  type="text"
                  id="customName"
                  placeholder="Ex.: Fundo Selic do meu banco"
                  maxLength={60}
                  value={customFund.name}
                  onChange={(event) => updateCustom('name', event.target.value)}
                />
              </div>
              <div className="cf-field">
                <label htmlFor="customAdmin">Taxa de administração (% a.a.)</label>
                <input
                  type="number"
                  id="customAdmin"
                  min={0}
                  max={5}
                  step={0.05}
                  value={customFund.adminFeePct}
                  onChange={(event) => updateCustom('adminFeePct', Number(event.target.value))}
                />
                <span className="unit">taxa all-in</span>
              </div>
              <div className="cf-field">
                <label htmlFor="customPerf">Taxa de performance (%)</label>
                <input
                  type="number"
                  id="customPerf"
                  min={0}
                  max={50}
                  step={1}
                  value={customFund.performanceFeePct}
                  onChange={(event) => updateCustom('performanceFeePct', Number(event.target.value))}
                />
                <span className="unit">sobre o excesso do benchmark</span>
              </div>
              <div className="cf-field">
                <label htmlFor="customBenchmark">Benchmark</label>
                <select
                  id="customBenchmark"
                  value={customFund.benchmark}
                  onChange={(event) =>
                    updateCustom('benchmark', event.target.value === 'SELIC' ? 'SELIC' : 'CDI')
                  }
                >
                  <option value="CDI">CDI</option>
                  <option value="SELIC">Selic</option>
                </select>
                <span className="unit">CDI ou Selic</span>
              </div>
              <div className="cf-field">
                <label htmlFor="customGross">Rentabilidade bruta (% do benchmark)</label>
                <input
                  type="number"
                  id="customGross"
                  min={0}
                  max={150}
                  step={1}
                  value={customFund.grossYieldPct}
                  onChange={(event) => updateCustom('grossYieldPct', Number(event.target.value))}
                />
                <span className="unit">100 = acompanha o benchmark</span>
              </div>
              <div className="cf-field">
                <label htmlFor="customLoad">Carregamento de entrada (%)</label>
                <input
                  type="number"
                  id="customLoad"
                  min={0}
                  max={20}
                  step={0.5}
                  value={customFund.loadPct}
                  onChange={(event) => updateCustom('loadPct', Number(event.target.value))}
                />
                <span className="unit">na entrada</span>
              </div>
            </div>
          )}
        </div>
      </section>
    </aside>
  );
}
