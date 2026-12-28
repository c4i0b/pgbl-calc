import { useMemo, useState } from 'react';
import { ALTERNATIVES } from './config/alternatives';
import { CUSTOM_FUND_DEFAULTS, DEFAULT_FUND_ID, CURATED_FUNDS } from './config/funds';
import { APORTE_CUSTOM_CONFIG, SIMULATION_DEFAULTS } from './config/market';
import { PGBL_REDEMPTION_YEARS } from './config/tax-2026';
import { compareAll } from './engine/comparison';
import { makeCustomFund } from './engine/custom-fund';
import { deflate } from './engine/inflation';
import type { CustomFundInput, SimulationInput } from './engine/types';
import { BenefitCard } from './ui/components/BenefitCard';
import { CompositionCard } from './ui/components/CompositionCard';
import { ControlPanel } from './ui/components/ControlPanel';
import { HeroCard } from './ui/components/HeroCard';
import { MetricsGrid } from './ui/components/MetricsGrid';

function maxCustomContribution(limit: number): number {
  const doubled = limit * APORTE_CUSTOM_CONFIG.maxMultiplierOfLimit;
  return Math.max(1000, Math.ceil(doubled / 100) * 100);
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function App() {
  const [rendaAnual, setRendaAnual] = useState<number>(SIMULATION_DEFAULTS.rendaAnual);
  const [selicPct, setSelicPct] = useState<number>(SIMULATION_DEFAULTS.selicPct);
  const [reinvestir, setReinvestir] = useState<boolean>(SIMULATION_DEFAULTS.reinvestir);
  const [ipcaAdjust, setIpcaAdjust] = useState<boolean>(SIMULATION_DEFAULTS.ipcaAdjust);
  const [ipcaPct, setIpcaPct] = useState<number>(SIMULATION_DEFAULTS.ipcaPct);
  const [aporteMaximo, setAporteMaximo] = useState<boolean>(SIMULATION_DEFAULTS.aporteMaximo);
  const [aporteCustom, setAporteCustom] = useState<number>(SIMULATION_DEFAULTS.rendaAnual * 0.12);
  const [customOn, setCustomOn] = useState(false);
  const [selectedFundId, setSelectedFundId] = useState<string>(DEFAULT_FUND_ID);
  const [customFundInput, setCustomFundInput] = useState<CustomFundInput>(CUSTOM_FUND_DEFAULTS);

  const limit = rendaAnual * 0.12;
  const maxAporteCustom = maxCustomContribution(limit);
  const effectiveCustom = clamp(aporteCustom, 0, maxAporteCustom);
  const aporteAnual = aporteMaximo ? null : effectiveCustom;

  const customFund = useMemo(
    () => (customOn ? makeCustomFund(customFundInput) : null),
    [customOn, customFundInput],
  );

  const input: SimulationInput = useMemo(
    () => ({
      rendaAnual,
      aporteAnual,
      selicPct,
      reinvestir,
      ipcaAdjust,
      ipcaPct,
      selectedFundId: customOn && selectedFundId === 'custom' ? 'custom' : selectedFundId,
      customFund,
    }),
    [
      rendaAnual,
      aporteAnual,
      selicPct,
      reinvestir,
      ipcaAdjust,
      ipcaPct,
      selectedFundId,
      customOn,
      customFund,
    ],
  );

  const comparison = useMemo(
    () => compareAll(input, { funds: CURATED_FUNDS, alternatives: ALTERNATIVES }),
    [input],
  );

  const deflateValue = (value: number) => deflate(value, ipcaPct, PGBL_REDEMPTION_YEARS, ipcaAdjust);
  const deflateAt = (value: number, year: number) => deflate(value, ipcaPct, year, ipcaAdjust);

  const handleAporteMaximoChange = (next: boolean) => {
    setAporteMaximo(next);
    if (!next) setAporteCustom(limit);
  };

  const handleCustomToggle = (next: boolean) => {
    setCustomOn(next);
    if (next) {
      setSelectedFundId('custom');
    } else if (selectedFundId === 'custom') {
      setSelectedFundId(DEFAULT_FUND_ID);
    }
  };

  const handleSelectFund = (id: string) => {
    if (id === 'custom' && !customOn) return;
    setSelectedFundId(id);
  };

  return (
    <>
      <header className="topbar">
        <a className="brand" href="./" aria-label="PGBL Calc">
          <div className="brand-mark" aria-hidden="true">
            P
          </div>
          <div>
            <div className="brand-name">
              PGBL <span>Calc</span>
            </div>
            <div className="brand-sub">Calculadora de PGBL no regime regressivo com declaração completa</div>
          </div>
        </a>
        <div className="top-right">
          <a
            className="chip repo"
            href="https://github.com/c4i0b/pgbl-calc"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub ↗
          </a>
        </div>
      </header>

      <main className="shell">
        <ControlPanel
          rendaAnual={rendaAnual}
          onRendaChange={setRendaAnual}
          benefit={comparison.benefit}
          aporteMaximo={aporteMaximo}
          onAporteMaximoChange={handleAporteMaximoChange}
          aporteCustom={effectiveCustom}
          onAporteCustomChange={setAporteCustom}
          maxAporteCustom={maxAporteCustom}
          selicPct={selicPct}
          onSelicChange={setSelicPct}
          reinvestir={reinvestir}
          onReinvestirChange={setReinvestir}
          ipcaAdjust={ipcaAdjust}
          onIpcaAdjustChange={setIpcaAdjust}
          ipcaPct={ipcaPct}
          onIpcaPctChange={setIpcaPct}
          customOn={customOn}
          onCustomOnChange={handleCustomToggle}
          customFund={customFundInput}
          onCustomFundChange={setCustomFundInput}
        />

        <section className="board" aria-live="polite">
          <HeroCard
            comparison={comparison}
            input={input}
            ipcaAdjust={ipcaAdjust}
            ipcaPct={ipcaPct}
            reinvestir={reinvestir}
            deflate={deflateValue}
            deflateAt={deflateAt}
            onSelectFund={handleSelectFund}
          />
          <MetricsGrid
            comparison={comparison}
            ipcaAdjust={ipcaAdjust}
            reinvestir={reinvestir}
            deflate={deflateValue}
          />
          <BenefitCard comparison={comparison} reinvestir={reinvestir} deflate={deflateValue} />
          <CompositionCard
            comparison={comparison}
            reinvestir={reinvestir}
            ipcaAdjust={ipcaAdjust}
            deflate={deflateValue}
          />
        </section>
      </main>
    </>
  );
}
