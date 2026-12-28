import { brl, signedBrl, signedCompact } from '../src/ui/format/format';

describe('signedBrl', () => {
  it('formats zero and invalid values without a sign', () => {
    expect(signedBrl(0)).toBe('R$ 0');
    expect(signedBrl(Number.NaN)).toBe('R$ 0');
    expect(signedBrl(-0.001)).toBe('R$ 0');
  });

  it('adds a plus sign for positive values and a minus sign for negatives', () => {
    expect(signedBrl(1234)).toBe('+R$ 1.234');
    expect(signedBrl(-1234)).toBe('−R$ 1.234');
    expect(signedBrl(1234.5, 2)).toBe('+R$ 1.234,50');
  });

  it('keeps existing formatting helpers intact', () => {
    expect(brl(14400)).toBe('R$ 14.400');
    expect(signedCompact(32310)).toBe('+R$ 32,3 mil');
  });
});
