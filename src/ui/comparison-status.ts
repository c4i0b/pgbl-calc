const TIE_TOLERANCE = 0.005;

export type CdbStatus = 'pgbl' | 'tie' | 'cdb';

export function cdbStatus(advantage: number, contribution: number): CdbStatus {
  if (!Number.isFinite(contribution) || contribution <= TIE_TOLERANCE) return 'pgbl';
  if (!Number.isFinite(advantage)) return 'pgbl';
  if (Math.abs(advantage) <= TIE_TOLERANCE) return 'tie';
  return advantage < 0 ? 'cdb' : 'pgbl';
}
