import type { AlternativeConfig, AlternativeEvaluation, AlternativeKind } from '../types';
import { evaluateCdb } from './cdb';
import type { AlternativeContext, AlternativeEvaluator } from './types';

const evaluators = new Map<AlternativeKind, AlternativeEvaluator>([['cdb', evaluateCdb]]);

export function registerAlternativeEvaluator(kind: AlternativeKind, evaluator: AlternativeEvaluator): void {
  evaluators.set(kind, evaluator);
}

export function evaluateAlternative(
  config: AlternativeConfig,
  context: AlternativeContext,
): AlternativeEvaluation {
  const evaluator = evaluators.get(config.kind);
  if (!evaluator) throw new Error(`Unsupported alternative kind: ${config.kind}`);
  return evaluator(config, context);
}
