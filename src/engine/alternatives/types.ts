import type { AlternativeEvaluation, AlternativeKind, AlternativeConfig } from '../types';

export interface AlternativeContext {
  readonly amount: number;
  readonly years: number;
  readonly selicPct: number;
  readonly ipcaPct: number;
}

export type AlternativeEvaluator = (
  config: AlternativeConfig,
  context: AlternativeContext,
) => AlternativeEvaluation;

export type AlternativeRegistry = ReadonlyMap<AlternativeKind, AlternativeEvaluator>;
