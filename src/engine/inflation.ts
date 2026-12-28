export function deflator(ipcaPct: number, year: number, enabled: boolean): number {
  if (!enabled || !Number.isFinite(year) || year <= 0) return 1;
  const rate = Number.isFinite(ipcaPct) ? Math.max(0, ipcaPct) / 100 : 0;
  return Math.pow(1 + rate, year);
}

export function deflate(value: number, ipcaPct: number, year: number, enabled: boolean): number {
  return value / deflator(ipcaPct, year, enabled);
}
