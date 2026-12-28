import { marketRates, investFixedIncomeSingle } from '../returns';
import type { AlternativeConfig, AlternativeEvaluation } from '../types';
import type { AlternativeContext } from './types';

export function evaluateCdb(config: AlternativeConfig, context: AlternativeContext): AlternativeEvaluation {
  const market = marketRates(context.selicPct);
  const ratePct = (market.cdiPct * config.yieldPct) / 100;
  return investFixedIncomeSingle(context.amount, ratePct, context.years);
}
