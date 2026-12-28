import type { CSSProperties } from 'react';

export function rangeStyle(value: number, min: number, max: number): CSSProperties {
  const pctValue = max > min ? ((value - min) / (max - min)) * 100 : 0;
  return { '--pct': `${Math.max(0, Math.min(100, pctValue))}%` } as CSSProperties;
}
