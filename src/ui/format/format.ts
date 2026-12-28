function normalizeCurrency(value: string): string {
  return value.replace(/\u00a0/g, ' ');
}

export function brl(value: number, digits = 0): string {
  const safe = Number.isFinite(value) ? value : 0;
  return normalizeCurrency(
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(safe),
  );
}

export function compact(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return normalizeCurrency(
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(safe),
  );
}

export function num(value: number, digits = 0): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(safe);
}

export function pct(value: number, digits = 2): string {
  return `${num(value, digits)}%`;
}

export function signedCompact(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  const sign = safe >= 0 ? '+' : '−';
  return `${sign}${compact(Math.abs(safe))}`;
}

export function signedBrl(value: number, digits = 0): string {
  const safe = Number.isFinite(value) ? value : 0;
  if (Math.abs(safe) < 0.005) return brl(0, digits);
  const sign = safe > 0 ? '+' : '−';
  return `${sign}${brl(Math.abs(safe), digits)}`;
}
